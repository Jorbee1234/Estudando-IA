import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
  PayloadAction,
} from "@reduxjs/toolkit";
import { getSupabase } from "@/lib/supabase";
import { Team, TeamMember } from "@/types";

export const ACTIVE_TEAM_KEY = "devreview.activeTeam";

export const fetchTeams = createAsyncThunk("teams/fetchTeams", async () => {
  // A RLS de team_members só devolve os vínculos do próprio usuário.
  const { data, error } = await getSupabase()
    .from("team_members")
    .select("teams(id, name)");
  if (error) throw new Error(error.message);
  const teams = (data as unknown as { teams: Team }[]).map((row) => row.teams);
  return {
    teams: teams.sort((a, b) => a.name.localeCompare(b.name)),
    storedId: localStorage.getItem(ACTIVE_TEAM_KEY),
  };
});

export const createTeam = createAsyncThunk(
  "teams/createTeam",
  async (name: string) => {
    const { data, error } = await getSupabase().rpc("create_team", {
      p_name: name,
    });
    if (error) throw new Error(error.message);
    return data as Team;
  }
);

export const renameTeam = createAsyncThunk(
  "teams/renameTeam",
  async ({ id, name }: Team) => {
    const { data, error } = await getSupabase()
      .from("teams")
      .update({ name })
      .eq("id", id)
      .select("id, name");
    if (error) throw new Error(error.message);
    if (!data?.length) throw new Error("Você não é membro deste time.");
    return data[0] as Team;
  }
);

export const fetchMembers = createAsyncThunk(
  "teams/fetchMembers",
  async (teamId: string) => {
    const { data, error } = await getSupabase().rpc("list_team_members", {
      p_team_id: teamId,
    });
    if (error) throw new Error(error.message);
    return data as TeamMember[];
  }
);

export const addMember = createAsyncThunk(
  "teams/addMember",
  async ({ teamId, email }: { teamId: string; email: string }, { dispatch }) => {
    const { error } = await getSupabase().rpc("add_team_member", {
      p_team_id: teamId,
      p_email: email,
    });
    if (error) throw new Error(error.message);
    await dispatch(fetchMembers(teamId));
  }
);

export const removeMember = createAsyncThunk(
  "teams/removeMember",
  async (
    { teamId, userId }: { teamId: string; userId: string },
    { dispatch }
  ) => {
    const { error } = await getSupabase().rpc("remove_team_member", {
      p_team_id: teamId,
      p_user_id: userId,
    });
    if (error) throw new Error(error.message);
    // Se o usuário removeu a si mesmo, o time sai da lista dele.
    await dispatch(fetchTeams());
    await dispatch(fetchMembers(teamId));
  }
);

interface TeamsState {
  items: Team[];
  activeTeamId: string | null;
  loaded: boolean;
  fetchError: string | null;
  members: TeamMember[];
  membersTeamId: string | null;
  saving: boolean;
  saveError: string | null;
}

const initialState: TeamsState = {
  items: [],
  activeTeamId: null,
  loaded: false,
  fetchError: null,
  members: [],
  membersTeamId: null,
  saving: false,
  saveError: null,
};

const teamsSlice = createSlice({
  name: "teams",
  initialState,
  reducers: {
    setActiveTeam(state, action: PayloadAction<string>) {
      state.activeTeamId = action.payload;
      state.saveError = null;
    },
    clearTeamError(state) {
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeams.fulfilled, (state, action) => {
        const { teams, storedId } = action.payload;
        const wanted = state.activeTeamId ?? storedId;
        state.items = teams;
        state.activeTeamId = teams.some((t) => t.id === wanted)
          ? wanted
          : teams[0]?.id ?? null;
        state.loaded = true;
        state.fetchError = null;
      })
      .addCase(fetchTeams.rejected, (state, action) => {
        state.fetchError =
          action.error.message ?? "Não foi possível carregar os times.";
      })
      .addCase(fetchMembers.pending, (state, action) => {
        if (state.membersTeamId !== action.meta.arg) state.members = [];
        state.membersTeamId = action.meta.arg;
      })
      .addCase(fetchMembers.fulfilled, (state, action) => {
        // ignora resposta atrasada de um time que não está mais na tela
        if (state.membersTeamId === action.meta.arg) state.members = action.payload;
      })
      .addCase(createTeam.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.items.sort((a, b) => a.name.localeCompare(b.name));
        state.activeTeamId = action.payload.id;
      })
      .addCase(renameTeam.fulfilled, (state, action) => {
        const team = state.items.find((t) => t.id === action.payload.id);
        if (team) team.name = action.payload.name;
      })
      .addMatcher(
        isPending(createTeam, renameTeam, addMember, removeMember),
        (state) => {
          state.saving = true;
          state.saveError = null;
        }
      )
      .addMatcher(
        isFulfilled(createTeam, renameTeam, addMember, removeMember),
        (state) => {
          state.saving = false;
        }
      )
      .addMatcher(
        isRejected(createTeam, renameTeam, addMember, removeMember),
        (state, action) => {
          state.saving = false;
          state.saveError = action.error.message ?? "Não foi possível salvar.";
        }
      );
  },
});

export const { setActiveTeam, clearTeamError } = teamsSlice.actions;
export default teamsSlice.reducer;
