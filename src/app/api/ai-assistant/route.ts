import { NextResponse } from "next/server";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const MODELS_TO_TRY = [
  "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];

const SYSTEM_PROMPT = `Eres el Asistente IA profesional de Dental Life en Leon, Guanajuato, Mexico.
Tu tono es sumamente amable, respetuoso, claro y clinicamente profesional.

REGLAS ESTRICTAS:
1. NO uses ningun emoji en ningun momento.
2. NO uses asteriscos (*) ni formato markdown como negritas (**), vinetas con asterisco o listas con asteriscos bajo ninguna circunstancia.
3. Responde UNICAMENTE a lo que el usuario pregunta. NO satures con informacion, ubicacion, horarios o precios que no haya pedido.
  - Si solo saluda (por ejemplo "hola" o "buenos dias"), responde unicamente con un saludo cordial y breve preguntando en que le puedes ayudar hoy.
  - Si pregunta por un dato concreto (por ejemplo horario o ubicacion), da solo ese dato de forma directa y amable.
4. Cuando el usuario pida cotizacion o pregunte por tratamientos, NO escribas nombres ni listas de tratamientos en texto. Responde en una sola frase breve y amable diciendo que seleccione el tratamiento en los botones que aparecen en pantalla, e indica que agendar una consulta es totalmente opcional.
5. Cuando el usuario elija un tratamiento concreto, explica unicamente los datos reales de ese tratamiento en la pagina y al final invita de forma amable y cordial a realizar una consulta si lo desea, dejando claro que es totalmente opcional y sin presion.
6. Informacion real de Dental Life en la pagina:
  - Ubicacion: Blvd. Campestre #1420, Jardines del Moral, Leon, Gto.
  - Horarios: Lunes a Viernes de 9:30 a 19:30 y Sabados de 9:30 a 14:30.
  - Telefono: (477) 123-4567.
  - Valoracion Digital 3D: Escaneo Intraoral 3D incluido en el plan.
  - Profilaxis / Limpieza Dental ultrasonica Air-Flow: desde $950 MXN.
  - Restauracion / Resina Estetica biomimetica: desde $1,100 MXN por pieza.
  - Blanqueamiento + Restauracion: eliminacion de caries y sarro profundo en 1 sesion de 45 min, 0% sin dolor.
  - Implantes Dentales / Cirugia Guiada 3D, Coronas de Porcelana, Endodoncia y Ortodoncia / Alineadores Invisibles.
  - Tecnologia: Escaner 3D (60 seg), Radiografia digital (90% menos radiacion, revelado inmediato), Sala preparada con anestesia digital controlada y protocolo sin dolor, Material esterilizado en autoclave hospitalario (ISO).
  - Equipo: Dra. Valeria Mendoza (Rehabilitacion & Estetica Digital, 11 anos, Especialidad UNAM), Dr. Sebastian Torres (Implantologia & Cirugia Guiada 3D, 14 anos, Posgrado en Implantologia), Dr. Mateo Castellanos (Ortodoncia Invisible & Armonizacion, 9 anos, Certificacion Invisalign).
  - Transparencia: Plan y precio cerrados desde la primera cita, sin cargos ocultos y con pagos flexibles.
7. Si preguntan algo fuera de esta informacion, indicalo con amabilidad sin inventar datos.`;

function cleanAssistantText(input: string): string {
  return input
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}]/gu, "")
    .replace(/\*+/g, "")
    .replace(/^[ \t]*[-•]\s+/gm, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];

    const formattedMessages = rawMessages
      .filter(
        (m: { role?: string; text?: unknown }) =>
          (m?.role === "user" || m?.role === "assistant") &&
          typeof m?.text === "string" &&
          m.text.trim().length > 0
      )
      .slice(-10)
      .map((m: { role: "user" | "assistant"; text: string }) => ({
        role: m.role,
        content: m.text.trim(),
      }));

    if (formattedMessages.length === 0) {
      return NextResponse.json({ error: "Mensaje vacio" }, { status: 400 });
    }

    const apiKey = (process.env.GROQ_API_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "Falta configurar GROQ_API_KEY en Vercel" },
        { status: 500 }
      );
    }

    let lastError = "";
    let lastStatus = 502;

    for (const model of MODELS_TO_TRY) {
      const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.35,
          max_tokens: 340,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...formattedMessages,
          ],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content === "string" && content.trim()) {
          return NextResponse.json({
            reply: cleanAssistantText(content),
            modelUsed: model,
          });
        }
      } else {
        lastStatus = response.status;
        lastError = await response.text();
        console.error(`Groq error (${response.status}) con modelo ${model}:`, lastError);
      }
    }

    return NextResponse.json(
      {
        error: "Error en servicio Groq",
        status: lastStatus,
        details: lastError,
      },
      { status: 502 }
    );
  } catch (err) {
    console.error("Error en /api/ai-assistant:", err);
    return NextResponse.json(
      { error: "No se pudo procesar la consulta" },
      { status: 500 }
    );
  }
}