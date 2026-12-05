import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoviDatos Medellín — Prototipo Interno (Octubre 2023)",
  description:
    "Dashboard interno de movilidad y monitoreo vial en Medellín durante octubre de 2023.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
