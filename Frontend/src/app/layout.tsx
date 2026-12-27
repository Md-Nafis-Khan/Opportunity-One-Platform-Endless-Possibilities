
import type { Metadata } from "next";
import "./globals.css";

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
        {children}
      </body>
    </html>
  );
}
