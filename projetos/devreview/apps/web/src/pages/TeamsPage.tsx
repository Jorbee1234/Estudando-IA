import { useEffect, useState } from "react";
import { Copy, Pencil, Plus, UserMinus } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { TeamNameDialog } from "@/components/teams/TeamNameDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  addMember,
  clearTeamError,
  fetchMembers,
  removeMember,
  setActiveTeam,
} from "@/store/slices/teamsSlice";
import { cn } from "@/lib/utils";
import { TeamMember } from "@/types";

export function TeamsPage() {
  const dispatch = useAppDispatch();
  const { items: teams, activeTeamId, members, saving, saveError } =
    useAppSelector((s) => s.teams);
  const team = teams.find((t) => t.id === activeTeamId);

  const [nameDialog, setNameDialog] = useState<"new" | "rename" | null>(null);
  const [email, setEmail] = useState("");
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setEmail("");
    setCopied(false);
    if (activeTeamId) dispatch(fetchMembers(activeTeamId));
  }, [dispatch, activeTeamId]);

  function openNameDialog(mode: "new" | "rename") {
    dispatch(clearTeamError());
    setNameDialog(mode);
  }

  async function handleAddMember(event: React.FormEvent) {
    event.preventDefault();
    if (!activeTeamId || !email.trim() || saving) return;
    const result = await dispatch(
      addMember({ teamId: activeTeamId, email: email.trim() })
    );
    if (addMember.fulfilled.match(result)) setEmail("");
  }

  async function handleRemove() {
    if (!activeTeamId || !removing) return;
    const result = await dispatch(
      removeMember({ teamId: activeTeamId, userId: removing.user_id })
    );
    if (removeMember.fulfilled.match(result)) setRemoving(null);
  }

  return (
    <div className="flex flex-col overflow-y-auto">
      <Header
        title="Times"
        action={
          <Button
            size="sm"
            className="gap-2 bg-indigo-600 hover:bg-indigo-500"
            onClick={() => openNameDialog("new")}
          >
            <Plus className="h-4 w-4" />
            Novo time
          </Button>
        }
      />

      <div className="grid gap-6 p-6 lg:grid-cols-[18rem_1fr]">
        <ul className="space-y-2">
          {teams.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => dispatch(setActiveTeam(t.id))}
                aria-current={t.id === activeTeamId}
                className={cn(
                  "w-full rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors",
                  t.id === activeTeamId
                    ? "border-indigo-500 bg-gray-800 text-white"
                    : "border-gray-800 bg-gray-900 text-gray-400 hover:text-white"
                )}
              >
                {t.name}
              </button>
            </li>
          ))}
        </ul>

        {team && (
          <section className="space-y-4 rounded-lg border border-gray-800 bg-gray-900 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-white">{team.name}</h2>
                <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                  <span className="truncate font-mono">ID: {team.id}</span>
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard.writeText(team.id).then(() => setCopied(true))
                    }
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    <Copy className="h-3 w-3" />
                    {copied ? "Copiado" : "Copiar"}
                  </button>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-gray-400 hover:text-white"
                onClick={() => openNameDialog("rename")}
              >
                <Pencil className="h-3.5 w-3.5" />
                Renomear
              </Button>
            </div>

            <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Membros
            </h3>

            <form onSubmit={handleAddMember} className="flex gap-2">
              <Input
                type="email"
                aria-label="Email do novo membro"
                placeholder="email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-gray-700 bg-gray-800 text-white placeholder:text-gray-600"
              />
              <Button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500"
                disabled={saving || !email.trim()}
              >
                Adicionar
              </Button>
            </form>

            {saveError && !nameDialog && !removing && (
              <p role="alert" className="text-sm text-red-400">
                {saveError}
              </p>
            )}

            <ul className="divide-y divide-gray-800">
              {members.map((member) => (
                <li
                  key={member.user_id}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <span className="truncate text-sm text-gray-300">{member.email}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remover ${member.email}`}
                    title="Remover do time"
                    className="h-8 w-8 text-gray-500 hover:text-red-400"
                    disabled={saving || members.length <= 1}
                    onClick={() => {
                      dispatch(clearTeamError());
                      setRemoving(member);
                    }}
                  >
                    <UserMinus className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {nameDialog && (
        <TeamNameDialog
          team={nameDialog === "rename" ? team : undefined}
          onClose={() => setNameDialog(null)}
        />
      )}

      <Dialog
        open={removing !== null}
        onOpenChange={() => {
          if (!saving) setRemoving(null);
        }}
      >
        <DialogContent className="border-gray-800 bg-gray-900 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remover do time?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-300">
            {removing?.email} deixará de poder editar os dados de {team?.name}. Se for o
            seu próprio usuário, o time sai da sua lista.
          </p>
          {saveError && (
            <p role="alert" className="text-sm text-red-400">
              {saveError}
            </p>
          )}
          <DialogFooter>
            <Button
              variant="ghost"
              className="text-gray-400 hover:text-white"
              disabled={saving}
              onClick={() => setRemoving(null)}
            >
              Cancelar
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-500"
              disabled={saving}
              onClick={handleRemove}
            >
              {saving ? "Removendo..." : "Remover"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
