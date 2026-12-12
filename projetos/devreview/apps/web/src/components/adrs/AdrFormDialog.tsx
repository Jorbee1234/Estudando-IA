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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeModal, createAdr, updateAdr } from "@/store/slices/adrsSlice";
import { AdrStatus } from "@/types";

const fieldClass = "border-gray-700 bg-gray-800 text-white";

/** Monte este componente só com o modal aberto: o estado do formulário nasce da ADR em edição. */
export function AdrFormDialog() {
  const dispatch = useAppDispatch();
  const { items, editingAdrId, saving, saveError } = useAppSelector((s) => s.adrs);
  const teamId = useAppSelector((s) => s.teams.activeTeamId);
  const editing = items.find((a) => a.id === editingAdrId);

  const [title, setTitle] = useState(editing?.title ?? "");
  const [context, setContext] = useState(editing?.context ?? "");
  const [decision, setDecision] = useState(editing?.decision ?? "");
  const [status, setStatus] = useState<AdrStatus>(editing?.status ?? "proposed");

  const input = {
    title: title.trim(),
    context: context.trim(),
    decision: decision.trim(),
    status,
  };
  const incomplete = !input.title || !input.context || !input.decision;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (incomplete || saving) return;
    if (editingAdrId) {
      dispatch(updateAdr({ id: editingAdrId, input }));
    } else if (teamId) {
      dispatch(createAdr({ teamId, input }));
    }
  }

  return (
    <Dialog
      open
      onOpenChange={() => {
        if (!saving) dispatch(closeModal());
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto border-gray-800 bg-gray-900 text-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editingAdrId ? "Editar ADR" : "Nova ADR"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="adr-title" className="text-gray-300">
              Título
            </Label>
            <Input
              id="adr-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adr-context" className="text-gray-300">
              Contexto
            </Label>
            <Textarea
              id="adr-context"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adr-decision" className="text-gray-300">
              Decisão
            </Label>
            <Textarea
              id="adr-decision"
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-gray-300">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as AdrStatus)}>
              <SelectTrigger className={fieldClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-gray-700 bg-gray-900">
                <SelectItem value="proposed">Proposta</SelectItem>
                <SelectItem value="accepted">Aceita</SelectItem>
                <SelectItem value="deprecated">Depreciada</SelectItem>
              </SelectContent>
            </Select>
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
              onClick={() => dispatch(closeModal())}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500"
              disabled={saving || incomplete}
            >
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
