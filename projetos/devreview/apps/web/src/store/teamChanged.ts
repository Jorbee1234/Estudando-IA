import { createAction } from "@reduxjs/toolkit";

/** Disparada quando o time ativo muda; as listas descartam os dados do anterior. */
export const teamChanged = createAction<string | null>("teams/teamChanged");
