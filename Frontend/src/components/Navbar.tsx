"use client";

import { NavbarShell } from "@/components/layout/navbar-shell";
import { useAuthSession } from "@/hooks/use-auth-session";

export default function Navbar() {
  const { user } = useAuthSession();
  return <NavbarShell user={user} />;
}
