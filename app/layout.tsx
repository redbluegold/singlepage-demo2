import type { Metadata } from "next";
import {
  Playfair_Display,
  Cormorant_Garamond,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";
import DeviceCapabilityProvider from "@/components/DeviceCapabilityProvider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dr. Arvind Kulkarni — The Executive Editorial",
  description:
    "Office of the Principal, Deccan Institute of Engineering & Technology, Pune. Institutional vision, accreditation milestones, and academic tenure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${playfair.variable} ${cormorant.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-obsidian text-ivory font-sans antialiased">
        <DeviceCapabilityProvider>
          <LenisProvider>{children}</LenisProvider>
        </DeviceCapabilityProvider>
      </body>
    </html>
  );
}
