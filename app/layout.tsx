import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Enron Pulse",
  description:
    "Executive operating dashboard for the Enron email corpus, focused on organizational pulse and explainable insights."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
