import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "YAK LEN PHAI", template: "%s | YAK LEN PHAI" },
  description: "อยากเล่นไพ่ วงไพ่ประจำเอซีเอส",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
