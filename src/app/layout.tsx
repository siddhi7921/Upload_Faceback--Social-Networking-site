import type { Metadata } from "next";
import "./globals.css";
import { FacebackProviders } from "@/components/providers/FacebackProviders";

export const metadata: Metadata = {
  title: "Faceback — Connect, Share & Build Communities",
  description:
    "Full-stack Next.js App Router social platform with real-time Messenger, Stories, Reels, Groups, Pages, Marketplace, Events, and granular privacy controls.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <FacebackProviders>{children}</FacebackProviders>
      </body>
    </html>
  );
}
