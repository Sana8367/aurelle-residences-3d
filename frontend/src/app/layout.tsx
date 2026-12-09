import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AURELLE — Architectural Waterfront Residences",
  description:
    "Explore Aurelle in interactive 3D: inspect individual floor plates, detailed residence plans, 360° interior tours, and schedule a private gallery viewing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#0c0b0a] text-[#f5f1ea] selection:bg-[#c8a46b]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
