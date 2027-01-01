"use client";

import { useEffect, useState } from "react";

import { AUTH_CHANGE_EVENT, getStoredUser } from "@/helpers/authHelper";
import type { SessionUser } from "@/lib/account";

export function useAuthSession() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    function sync() {
      setUser(getStoredUser());
      setIsReady(true);
    }

    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { user, isReady };
}
