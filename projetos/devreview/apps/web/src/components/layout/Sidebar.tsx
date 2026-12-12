import { NavLink } from "react-router-dom";
import { LayoutDashboard, ListChecks, History, BookOpen, GitPullRequest, LogOut, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setActiveTeam } from "@/store/slices/teamsSlice";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

const navItems = [
  { to: "/", label: "Início", icon: LayoutDashboard, end: true },
  { to: "/regras", label: "Regras de Review", icon: ListChecks, end: false },
  { to: "/historico", label: "Histórico", icon: History, end: false },
  { to: "/adrs", label: "ADRs", icon: BookOpen, end: false },
  { to: "/times", label: "Times", icon: Users, end: false },
];

export function Sidebar() {
  const dispatch = useAppDispatch();
  const { items: teams, activeTeamId } = useAppSelector((s) => s.teams);

  return (
    <aside className="flex w-60 flex-shrink-0 flex-col border-r border-gray-800 bg-gray-900">
      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b border-gray-800 px-4 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
          <GitPullRequest className="h-4 w-4 text-white" />
        </div>
        <span className="text-base font-semibold tracking-tight text-white">
          DevReview
        </span>
      </div>

      {teams.length > 0 && (
        <div className="px-3 pt-4">
          <Select
            value={activeTeamId ?? ""}
            onValueChange={(id) => dispatch(setActiveTeam(id))}
          >
            <SelectTrigger
              aria-label="Time ativo"
              className="border-gray-700 bg-gray-800 text-sm text-white"
            >
              <SelectValue placeholder="Selecione um time" />
            </SelectTrigger>
            <SelectContent className="border-gray-700 bg-gray-900">
              {teams.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-gray-800 text-white"
                  : "text-gray-400 hover:bg-gray-800/60 hover:text-white"
              )
            }
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {isSupabaseConfigured && (
        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => getSupabase().auth.signOut()}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-800/60 hover:text-white"
          >
            <LogOut className="h-4 w-4 flex-shrink-0" />
            Sair
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-gray-800 px-4 py-3">
        <p className="text-xs text-gray-600">v0.1.0 — Alura MCP Course</p>
      </div>
    </aside>
  );
}
