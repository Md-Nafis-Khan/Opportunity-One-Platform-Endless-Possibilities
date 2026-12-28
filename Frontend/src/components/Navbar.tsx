import { headers } from "next/headers";
import { NavbarShell } from "@/components/layout/navbar-shell";
import { normalizeRole, type SessionUser } from "@/lib/account";
import { auth } from "@/lib/auth";

async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session) return null;

    return {
      id: session.user.id,
      email: session.user.email,
      role: normalizeRole(session.user.role),
    };
  } catch {
    return null;
  }
}

export default async function Navbar() {
  const user = await getSessionUser();
  return <NavbarShell user={user} />;
}
