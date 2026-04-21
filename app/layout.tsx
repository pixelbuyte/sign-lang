import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/components/providers/SettingsProvider";
import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { AppHeader } from "@/components/layout/AppHeader";
import { ModeNav } from "@/components/layout/ModeNav";
import { SiteFooter } from "@/components/layout/SiteFooter";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SignSketch — ASL learning with live hand overlay",
  description:
    "Learn American Sign Language with lessons, practice modes, and live camera feedback.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] antialiased">
        <SettingsProvider>
          <ProgressProvider>
            <AppHeader />
            <ModeNav />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
              {children}
            </main>
            <SiteFooter />
          </ProgressProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
