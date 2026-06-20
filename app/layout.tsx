import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Should I Buy This?",
  description: "A quick, honest check before you spend.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
