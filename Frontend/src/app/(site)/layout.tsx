import Navbar from "@/components/Navbar";

// The header reads the auth cookie to decide between public and signed-in
// actions, so site pages must render per request instead of as a static shell.
export const instant = false;

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
