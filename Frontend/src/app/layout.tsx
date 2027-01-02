import type { Metadata } from "next";
import "./globals.css";
import PublicLayout from "@/app/PublicLayout/Layout";
import Navbar from "@/components/Navbar";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";


export const metadata: Metadata = {
  title: {
    default: "Opportunity | One Platform, Endless Possibilities",
    template: "%s | Opportunity",
  },
  description:
    "Discover jobs, freelance projects, and professional opportunities on one platform.",
  applicationName: "Opportunity",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <PublicLayout>
          <Suspense fallback={<div className="h-[72px] bg-nav-green lg:h-24" />}>
            <Navbar />
          </Suspense>
          {children}
          <Suspense fallback={<div className="h-[72px] bg-nav-green lg:h-24" />}>
            <SiteFooter />
          </Suspense>
        </PublicLayout>
      </body>
    </html>
  );
}
