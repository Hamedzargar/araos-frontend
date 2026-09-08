import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { QueryProvider } from "@/components/providers/query-provider"
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ==========================================
// 1. IRANSansX Fonts
// ==========================================
const fontIrSansX = localFont({
  src: [
    { path: "../fonts/iransansx/IRANSansX-UltraLight.woff2", weight: "100", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-Thin.woff2", weight: "200", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-DemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-Black.woff2", weight: "900", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-ExtraBlack.woff2", weight: "950", style: "normal" },
    { path: "../fonts/iransansx/IRANSansX-Heavy.woff2", weight: "1000", style: "normal" },
  ],
  variable: "--font-sans",
});

const fontIrSansXFN = localFont({
  src: [
    { path: "../fonts/iransansx/IRANSansXFaNum-UltraLight.woff2", weight: "100", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-Thin.woff2", weight: "200", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-DemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "../fonts/iransansx/IRANSansXFaNum-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-sans",
});

// ==========================================
// 2. YekanBakh Fonts
// ==========================================
const fontYekanBakh = localFont({
  src: [
    { path: "../fonts/yekanbakh/YekanBakh-Thin.woff2", weight: "100", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakh-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakh-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakh-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakh-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakh-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakh-Black.woff2", weight: "900", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakh-ExtraBlack.woff2", weight: "950", style: "normal" },
  ],
  variable: "--font-yekanbakh",
});

const fontYekanBakhFN = localFont({
  src: [
    { path: "../fonts/yekanbakh/YekanBakhFaNum-Thin.woff2", weight: "100", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakhFaNum-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakhFaNum-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakhFaNum-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakhFaNum-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakhFaNum-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakhFaNum-Black.woff2", weight: "900", style: "normal" },
    { path: "../fonts/yekanbakh/YekanBakhFaNum-ExtraBlack.woff2", weight: "950", style: "normal" },
  ],
  variable: "--font-yekanbakh-farsi",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "آرا او اس",
  description: "بخش مدیریت سامانه آرا او اس",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={cn(
        "h-full antialiased",
        fontIrSansXFN.variable,
        fontYekanBakhFN.variable
      )}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
          <QueryProvider>
            {children}
            <ToastContainer 
              position="top-left"
              autoClose={4000}
              hideProgressBar={false}
              closeOnClick
              pauseOnHover
              theme="colored"
            />
          </QueryProvider>
      </body>
    </html>
  );
}
