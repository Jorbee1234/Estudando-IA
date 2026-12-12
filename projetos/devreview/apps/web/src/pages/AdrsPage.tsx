import { useEffect } from "react";
import { Ban, FileText, Pencil, Plus, RotateCcw } from "lucide-react";
import { AdrFormDialog } from "@/components/adrs/AdrFormDialog";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchAdrs,
  openModal,
  setStatusFilter,
  updateAdr,
} from "@/store/slices/adrsSlice";
import { AdrStatus } from "@/types";
import { cn } from "@/lib/utils";

const statusConfig: Record<
  AdrStatus,
  { label: string; className: string }
> = {
  proposed: {
    label: "Proposta",
    className:
      "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
  },
  accepted: {
    label: "Aceita",
    className:
      "bg-green-500/20 text-green-400 border border-green-500/30",
  },
  deprecated: {
    label: "Depreciada",
    className:
      "bg-gray-500/20 text-gray-400 border border-gray-500/30",
  },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const tabItems: { value: AdrStatus | "all"; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "proposed", label: "Propostas" },
  { value: "accepted", label: "Aceitas" },
  { value: "deprecated", label: "Depreciadas" },
];

export function AdrsPage() {
  const dispatch = useAppDispatch();
  const teamId = useAppSelector((s) => s.teams.activeTeamId);
  const {
    items: adrs,
    statusFilter,
    isModalOpen,
    saving,
    saveError,
  } = useAppSelector((s) => s.adrs);

  useEffect(() => {
    if (teamId) dispatch(fetchAdrs(teamId));
  }, [dispatch, teamId]);

  const filtered =
    statusFilter === "all"
      ? adrs
      : adrs.filter((a) => a.status === statusFilter);

  const countByStatus = (status: AdrStatus) =>
    adrs.filter((a) => a.status === status).length;

  return (
    <div className="flex flex-col overflow-y-auto">
      <Header
        title="ADRs — Decisões de Arquitetura"
        action={
          <Button
            size="sm"
            className="gap-2 bg-indigo-600 hover:bg-indigo-500"
            onClick={() => dispatch(openModal(null))}
            disabled={!teamId}
          >
            <Plus className="h-4 w-4" />
            Nova ADR
          </Button>
        }
      />

      <div className="flex-1 space-y-5 p-6">
        {/* Erros fora do modal (depreciar/reativar) */}
        {saveError && !isModalOpen && (
          <p role="alert" className="text-sm text-red-400">
            {saveError}
          </p>
        )}

        {/* Tabs filter */}
        <Tabs
          value={statusFilter}
          onValueChange={(v) => dispatch(setStatusFilter(v as AdrStatus | "all"))}
        >
          <TabsList className="bg-gray-900 border border-gray-800">
            {tabItems.map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="data-[state=active]:bg-gray-800 data-[state=active]:text-white text-gray-400"
              >
                {label}
                {value !== "all" && (
                  <span className="ml-1.5 text-xs text-gray-600">
                    ({countByStatus(value as AdrStatus)})
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Cards grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((adr) => {
            const { label, className: statusClass } = statusConfig[adr.status];
            const isDeprecated = adr.status === "deprecated";
            const toggleLabel = isDeprecated ? "Reativar" : "Depreciar";
            return (
              <div
                key={adr.id}
                className="flex flex-col rounded-lg border border-gray-800 bg-gray-900 p-5 transition-colors hover:border-gray-700"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold leading-snug text-white">
                    {adr.title}
                  </h3>
                  <span
                    className={cn(
                      "flex-shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
                      statusClass
                    )}
                  >
                    {label}
                  </span>
                </div>

                {/* Date */}
                <p className="mt-1 text-xs text-gray-600">
                  {formatDate(adr.created_at)}
                </p>

                {/* Context */}
                <div className="mt-3 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Contexto
                  </p>
                  <p className="mt-1 text-sm text-gray-400 line-clamp-2">
                    {adr.context}
                  </p>
                </div>

                {/* Decision */}
                <div className="mt-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Decisão
                  </p>
                  <p className="mt-1 text-sm italic text-gray-400 line-clamp-2">
                    {adr.decision}
                  </p>
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center gap-1.5 text-gray-600">
                  <FileText className="h-3 w-3" />
                  <span className="text-xs">ADR-{adr.id.slice(0, 3).toUpperCase()}</span>

                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Editar ADR"
                    title="Editar"
                    className="ml-auto h-8 w-8 text-gray-500 hover:text-white"
                    onClick={() => dispatch(openModal(adr.id))}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${toggleLabel} ADR`}
                    title={toggleLabel}
                    className={cn(
                      "h-8 w-8 text-gray-500",
                      isDeprecated ? "hover:text-green-400" : "hover:text-amber-400"
                    )}
                    disabled={saving}
                    onClick={() =>
                      dispatch(
                        updateAdr({
                          id: adr.id,
                          input: { status: isDeprecated ? "accepted" : "deprecated" },
                        })
                      )
                    }
                  >
                    {isDeprecated ? (
                      <RotateCcw className="h-3.5 w-3.5" />
                    ) : (
                      <Ban className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="col-span-full py-16 text-center text-sm text-gray-500">
              Nenhuma ADR encontrada para este filtro.
            </div>
          )}
        </div>
      </div>

      {isModalOpen && <AdrFormDialog />}
    </div>
  );
}
