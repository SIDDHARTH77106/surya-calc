import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Yahan icons add kar diya hai jisse Browser Tab par logo dikhe
export const metadata: Metadata = {
  title: "SuryaCalc | Solar Subsidy & ROI India",
  description: "Calculate your solar subsidy, ROI, payback period, and 25-year cash flow for residential and commercial solar installations in India.",
  icons: {
    icon: "/sangam logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
        {children}
      </body>
    </html>
  );
}