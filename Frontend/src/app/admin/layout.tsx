import { RequireAuth } from "@/components/auth/require-auth";

export const instant = false;

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <RequireAuth roles={["ADMIN"]}>{children}</RequireAuth>;
}
