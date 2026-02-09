import type { Metadata } from "next";
import Script from "next/script";
import { Space_Grotesk, Noto_Sans } from "next/font/google";
import { AuthHydrationProvider } from "@/components/providers/AuthHydrationProvider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const notoSans = Noto_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Home Radar - Find Your Perfect Home",
  description:
    "Analyze properties based on nearby amenities with smart scoring and priority-based weighting.",
  keywords: ["real estate", "property analysis", "amenities", "home search"],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Material Symbols Icons */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${notoSans.variable} font-display antialiased bg-[#101922] text-white min-h-dvh overflow-x-hidden`}
        suppressHydrationWarning
      >
        {/* Google Identity Services */}
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
        <AuthHydrationProvider>{children}</AuthHydrationProvider>
      </body>
    </html>
  );
}
