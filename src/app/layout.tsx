import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
 subsets: ["latin"],
 variable: "--font-jakarta",
 weight: ["400", "500", "600", "700"],
});

const outfit = Outfit({
 subsets: ["latin"],
 variable: "--font-outfit",
 weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  icons: { icon: "/logo-pestana-negro.png?v=6", shortcut: "/logo-pestana-negro.png?v=6", apple: "/logo-pestana-negro.png?v=6" },
 title: "Orvia Dental | Odontología y Atención sin Dolor",
 description:
 "Cuidado dental personalizado con escaneo 3D, protocolos sin dolor, precios transparentes y agendamiento instantáneo.",
};

export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
 <html lang="es" className="scroll-smooth">
 <body
 className={`${jakarta.variable} ${outfit.variable} font-sans antialiased bg-[#F4F6FA] text-slate-900`}
 >
 {children}
 </body>
 </html>
 );
}