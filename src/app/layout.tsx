import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LAYU",
  description:
    "Bunga matahari di atas meja yang menunduk saat lampu menyala di kamar kosong.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
