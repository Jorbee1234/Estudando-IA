import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { ACTIVE_TEAM_KEY, fetchTeams } from "@/store/slices/teamsSlice";
import { teamChanged } from "@/store/teamChanged";
import { isSupabaseConfigured } from "@/lib/supabase";
import { Sidebar } from "./Sidebar";
import { DataSourceBanner } from "./DataSourceBanner";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const { items, loaded, activeTeamId } = useAppSelector((s) => s.teams);

  useEffect(() => {
    if (isSupabaseConfigured) dispatch(fetchTeams());
  }, [dispatch]);

  useEffect(() => {
    if (!loaded) return;
    dispatch(teamChanged(activeTeamId));
    if (activeTeamId) localStorage.setItem(ACTIVE_TEAM_KEY, activeTeamId);
  }, [dispatch, loaded, activeTeamId]);

  return (
    <div className="flex h-screen bg-gray-950 text-white overflow-hidden">
      <Sidebar />
      <main className="flex flex-1 flex-col overflow-hidden">
        <DataSourceBanner />
        {loaded && items.length === 0 && pathname !== "/times" && (
          <p className="border-b border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-100">
            Você ainda não faz parte de nenhum time.{" "}
            <Link to="/times" className="font-medium underline">
              Crie um time
            </Link>{" "}
            para começar.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
