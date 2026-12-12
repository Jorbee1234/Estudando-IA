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
import { ReviewRule, RuleCategory, RuleSeverity } from "@/types";

export const fetchRules = createAsyncThunk(
  "rules/fetchRules",
  async (teamId: string) => {
    const { data, error } = await getSupabase()
      .from("review_rules")
      .select("*")
      .eq("team_id", teamId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data as ReviewRule[];
  }
);

export type RuleInput = Pick<
  ReviewRule,
  "rule" | "category" | "severity" | "active"
>;

const NOT_ALLOWED =
  "Operação não permitida: seu usuário não é membro deste time ou a regra não existe mais.";

export const createRule = createAsyncThunk(
  "rules/createRule",
  async ({ teamId, input }: { teamId: string; input: RuleInput }) => {
    const { data, error } = await getSupabase()
      .from("review_rules")
      .insert({ ...input, team_id: teamId })
      .select()
      .single();
    if (error) {
      // 42501 = bloqueado pela RLS
      throw new Error(error.code === "42501" ? NOT_ALLOWED : error.message);
    }
    return data as ReviewRule;
  }
);

export const updateRule = createAsyncThunk(
  "rules/updateRule",
  async ({ id, input }: { id: string; input: Partial<RuleInput> }) => {
    // A RLS não gera erro no update: só devolve zero linhas.
    const { data, error } = await getSupabase()
      .from("review_rules")
      .update(input)
      .eq("id", id)
      .select();
    if (error) throw new Error(error.message);
    if (!data?.length) throw new Error(NOT_ALLOWED);
    return data[0] as ReviewRule;
  }
);

interface RulesState {
  teamId: string | null;
  items: ReviewRule[];
  fetchError: string | null;
  loading: boolean;
  categoryFilter: RuleCategory | "all";
  severityFilter: RuleSeverity | "all";
  isModalOpen: boolean;
  editingRuleId: string | null;
  saving: boolean;
  saveError: string | null;
}

const initialState: RulesState = {
  teamId: null,
  items: [],
  fetchError: null,
  loading: false,
  categoryFilter: "all",
  severityFilter: "all",
  isModalOpen: false,
  editingRuleId: null,
  saving: false,
  saveError: null,
};

const rulesSlice = createSlice({
  name: "rules",
  initialState,
  reducers: {
    setCategoryFilter(state, action: PayloadAction<RuleCategory | "all">) {
      state.categoryFilter = action.payload;
    },
    setSeverityFilter(state, action: PayloadAction<RuleSeverity | "all">) {
      state.severityFilter = action.payload;
    },
    openModal(state, action: PayloadAction<string | null>) {
      state.isModalOpen = true;
      state.editingRuleId = action.payload;
      state.saveError = null;
    },
    closeModal(state) {
      state.isModalOpen = false;
      state.editingRuleId = null;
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
      .addCase(fetchRules.pending, (state, action) => {
        if (state.teamId !== action.meta.arg) state.items = [];
        state.teamId = action.meta.arg;
        state.loading = true;
        state.fetchError = null;
      })
      .addCase(fetchRules.fulfilled, (state, action) => {
        if (state.teamId !== action.meta.arg) return;
        state.items = action.payload;
        state.loading = false;
        state.fetchError = null;
      })
      .addCase(fetchRules.rejected, (state, action) => {
        if (state.teamId !== action.meta.arg) return;
        state.loading = false;
        state.fetchError =
          action.error.message ?? "Não foi possível carregar as regras.";
      })
      .addCase(createRule.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.categoryFilter = "all";
        state.severityFilter = "all";
      })
      .addCase(updateRule.fulfilled, (state, action) => {
        const index = state.items.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addMatcher(
        isPending(createRule, updateRule),
        (state) => {
          state.saving = true;
          state.saveError = null;
        }
      )
      .addMatcher(isFulfilled(createRule, updateRule), (state) => {
        state.saving = false;
        state.isModalOpen = false;
        state.editingRuleId = null;
      })
      .addMatcher(
        isRejected(createRule, updateRule),
        (state, action) => {
          state.saving = false;
          state.saveError =
            action.error.message ?? "Não foi possível salvar a regra.";
        }
      );
  },
});

export const {
  setCategoryFilter,
  setSeverityFilter,
  openModal,
  closeModal,
} = rulesSlice.actions;
export default rulesSlice.reducer;
