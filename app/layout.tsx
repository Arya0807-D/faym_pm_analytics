import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Faym PM Analytics Dashboard",
  description: "Product Management Assignment Submission - Live Interactive Analytics",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
