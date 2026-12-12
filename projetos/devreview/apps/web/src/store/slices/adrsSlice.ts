import {
  createSlice,
  createAsyncThunk,
  isFulfilled,
  isPending,
  isRejected,
  PayloadAction,
} from "@reduxjs/toolkit";
import { getSupabase } from "@/lib/supabase";
import { teamChanged } from "@/store/teamChanged";
import { Adr, AdrStatus } from "@/types";

export const fetchAdrs = createAsyncThunk(
  "adrs/fetchAdrs",
  async (teamId: string) => {
    const { data, error } = await getSupabase()
      .from("adrs")
      .select("*")
      .eq("team_id", teamId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data as Adr[];
  }
);

export type AdrInput = Pick<Adr, "title" | "context" | "decision" | "status">;

const NOT_ALLOWED =
  "Operação não permitida: seu usuário não é membro deste time ou a ADR não existe mais.";

export const createAdr = createAsyncThunk(
  "adrs/createAdr",
  async ({ teamId, input }: { teamId: string; input: AdrInput }) => {
    const { data, error } = await getSupabase()
      .from("adrs")
      .insert({ ...input, team_id: teamId })
      .select()
      .single();
    if (error) {
      // 42501 = bloqueado pela RLS
      throw new Error(error.code === "42501" ? NOT_ALLOWED : error.message);
    }
    return data as Adr;
  }
);

export const updateAdr = createAsyncThunk(
  "adrs/updateAdr",
  async ({ id, input }: { id: string; input: Partial<AdrInput> }) => {
    // A RLS não gera erro no update: só devolve zero linhas.
    const { data, error } = await getSupabase()
      .from("adrs")
      .update(input)
      .eq("id", id)
      .select();
    if (error) throw new Error(error.message);
    if (!data?.length) throw new Error(NOT_ALLOWED);
    return data[0] as Adr;
  }
);

interface AdrsState {
  teamId: string | null;
  items: Adr[];
  fetchError: string | null;
  loading: boolean;
  statusFilter: AdrStatus | "all";
  isModalOpen: boolean;
  editingAdrId: string | null;
  saving: boolean;
  saveError: string | null;
}

const initialState: AdrsState = {
  teamId: null,
  items: [],
  fetchError: null,
  loading: false,
  statusFilter: "all",
  isModalOpen: false,
  editingAdrId: null,
  saving: false,
  saveError: null,
};

const adrsSlice = createSlice({
  name: "adrs",
  initialState,
  reducers: {
    setStatusFilter(state, action: PayloadAction<AdrStatus | "all">) {
      state.statusFilter = action.payload;
    },
    openModal(state, action: PayloadAction<string | null>) {
      state.isModalOpen = true;
      state.editingAdrId = action.payload;
      state.saveError = null;
    },
    closeModal(state) {
      state.isModalOpen = false;
      state.editingAdrId = null;
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(teamChanged, (state, action) => {
        if (state.teamId === action.payload) return;
        state.teamId = action.payload;
        state.items = [];
        state.fetchError = null;
      })
      .addCase(fetchAdrs.pending, (state, action) => {
        if (state.teamId !== action.meta.arg) state.items = [];
        state.teamId = action.meta.arg;
        state.loading = true;
        state.fetchError = null;
      })
      .addCase(fetchAdrs.fulfilled, (state, action) => {
        if (state.teamId !== action.meta.arg) return;
        state.items = action.payload;
        state.loading = false;
        state.fetchError = null;
      })
      .addCase(fetchAdrs.rejected, (state, action) => {
        if (state.teamId !== action.meta.arg) return;
        state.loading = false;
        state.fetchError =
          action.error.message ?? "Não foi possível carregar as ADRs.";
      })
      .addCase(createAdr.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.statusFilter = "all";
      })
      .addCase(updateAdr.fulfilled, (state, action) => {
        const index = state.items.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addMatcher(isPending(createAdr, updateAdr), (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addMatcher(isFulfilled(createAdr, updateAdr), (state) => {
        state.saving = false;
        state.isModalOpen = false;
        state.editingAdrId = null;
      })
      .addMatcher(isRejected(createAdr, updateAdr), (state, action) => {
        state.saving = false;
        state.saveError =
          action.error.message ?? "Não foi possível salvar a ADR.";
      });
  },
});

export const { setStatusFilter, openModal, closeModal } = adrsSlice.actions;
export default adrsSlice.reducer;
