import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";

export const instant = false;

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <RedirectIfAuthenticated>{children}</RedirectIfAuthenticated>;
}
