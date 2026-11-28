import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { OwnerSync } from "@/components/owner-sync";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Red Room: Physical",
  description: "Attack an AI agent that controls real hardware, then prove the fix.",
};

const PK =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  "pk_test_Y29ycmVjdC13YXJ0aG9nLTYxNTEuY2xlcmsuYWNjb3VudHMuZGV2JA";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider publishableKey={PK}>
      <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col">
          <OwnerSync />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
