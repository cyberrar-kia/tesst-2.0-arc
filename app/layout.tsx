import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JOSHUA-AI",
  description: "Premium learning platform — master new skills with JOSHUA-AI",
  openGraph: {
    title: "JOSHUA-AI",
    description: "Premium learning platform — master new skills with JOSHUA-AI",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="noise-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
