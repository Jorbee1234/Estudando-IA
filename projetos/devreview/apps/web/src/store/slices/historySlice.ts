import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getSupabase } from "@/lib/supabase";
import { teamChanged } from "@/store/teamChanged";
import { ReviewHistory } from "@/types";

export const fetchHistory = createAsyncThunk(
  "history/fetchHistory",
  async (teamId: string) => {
    const { data, error } = await getSupabase()
      .from("review_history")
      .select("*")
      .eq("team_id", teamId)
      .order("reviewed_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data as ReviewHistory[];
  }
);

interface HistoryState {
  teamId: string | null;
  items: ReviewHistory[];
  fetchError: string | null;
  loading: boolean;
  repoFilter: string;
}

const initialState: HistoryState = {
  teamId: null,
  items: [],
  fetchError: null,
  loading: false,
  repoFilter: "",
};

const historySlice = createSlice({
  name: "history",
  initialState,
  reducers: {
    setRepoFilter(state, action: PayloadAction<string>) {
      state.repoFilter = action.payload;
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
      .addCase(fetchHistory.pending, (state, action) => {
        if (state.teamId !== action.meta.arg) state.items = [];
        state.teamId = action.meta.arg;
        state.loading = true;
        state.fetchError = null;
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        if (state.teamId !== action.meta.arg) return;
        state.items = action.payload;
        state.loading = false;
        state.fetchError = null;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        if (state.teamId !== action.meta.arg) return;
        state.loading = false;
        state.fetchError =
          action.error.message ?? "Não foi possível carregar o histórico.";
      });
  },
});

export const { setRepoFilter } = historySlice.actions;
export default historySlice.reducer;
