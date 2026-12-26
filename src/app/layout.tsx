import type { Metadata } from "next";
import { Gabarito, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LAYU",
  description:
    "Bunga matahari di atas meja yang menunduk saat lampu menyala di kamar kosong.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${gabarito.variable} ${hanken.variable}`}>
      <body>{children}</body>
    </html>
  );
}
