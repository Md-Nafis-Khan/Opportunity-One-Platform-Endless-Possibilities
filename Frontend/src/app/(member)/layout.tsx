import { RequireAuth } from "@/components/auth/require-auth";

export const instant = false;

export default function MemberLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <RequireAuth>{children}</RequireAuth>;
}
