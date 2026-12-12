import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createTeam, renameTeam } from "@/store/slices/teamsSlice";
import { Team } from "@/types";

/** Cria um time novo, ou renomeia quando recebe `team`. */
export function TeamNameDialog({ team, onClose }: { team?: Team; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { saving, saveError } = useAppSelector((s) => s.teams);
  const [name, setName] = useState(team?.name ?? "");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || saving) return;
    const result = team
      ? await dispatch(renameTeam({ id: team.id, name: trimmed }))
      : await dispatch(createTeam(trimmed));
    if (!("error" in result)) onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={() => {
        if (!saving) onClose();
      }}
    >
      <DialogContent className="border-gray-800 bg-gray-900 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{team ? "Renomear time" : "Novo time"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="team-name" className="text-gray-300">
              Nome do time
            </Label>
            <Input
              id="team-name"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              className="border-gray-700 bg-gray-800 text-white"
            />
          </div>
          {saveError && (
            <p role="alert" className="text-sm text-red-400">
              {saveError}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              className="text-gray-400 hover:text-white"
              disabled={saving}
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500"
              disabled={saving || !name.trim()}
            >
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
