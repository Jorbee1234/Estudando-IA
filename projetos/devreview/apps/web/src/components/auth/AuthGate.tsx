import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { LoginPage } from "@/pages/LoginPage";

export function AuthGate({ children }: { children: React.ReactNode }) {
  // undefined = sessão ainda sendo carregada
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    // onAuthStateChange já emite a sessão atual (INITIAL_SESSION) ao assinar.
    const { data } = getSupabase().auth.onAuthStateChange((_event, next) =>
      setSession(next)
    );
    return () => data.subscription.unsubscribe();
  }, []);

  // Sem .env, deixa o app abrir para o DataSourceBanner explicar o problema.
  if (!isSupabaseConfigured) return <>{children}</>;
  if (session === undefined) return <div className="h-screen bg-gray-950" />;
  if (!session) return <LoginPage />;
  return <>{children}</>;
}
