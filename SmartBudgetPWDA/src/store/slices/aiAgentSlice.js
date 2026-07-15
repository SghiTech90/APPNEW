import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { queryAiAgent } from '../../Api/aiAgentApi';

const MAX_HISTORY = 20;

export const askAiQuery = createAsyncThunk(
  'aiAgent/askAiQuery',
  async ({ question, category, office, language = 'en' }, { rejectWithValue }) => {
    const result = await queryAiAgent({ question, category, office, language });
    if (!result.success) {
      return rejectWithValue(result.error || 'AI agent query failed.');
    }
    return result;
  },
);

const aiAgentSlice = createSlice({
  name: 'aiAgent',
  initialState: {
    loading: false,
    answer: null,
    error: null,
    lastQuery: null,
    history: [],
  },
  reducers: {
    clearAiAgentState: (state) => {
      state.loading = false;
      state.answer = null;
      state.error = null;
      state.lastQuery = null;
    },
    resetAiAgentHistory: (state) => {
      state.history = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(askAiQuery.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.answer = null;
      })
      .addCase(askAiQuery.fulfilled, (state, action) => {
        state.loading = false;
        state.answer = action.payload.answer;
        state.lastQuery = action.payload.query || null;
        state.error = null;
        state.history.unshift({
          id: Date.now(),
          question: action.meta.arg.question,
          category: action.meta.arg.category,
          answer: action.payload.answer,
          query: action.payload.query,
        });
        if (state.history.length > MAX_HISTORY) {
          state.history = state.history.slice(0, MAX_HISTORY);
        }
      })
      .addCase(askAiQuery.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Unknown error';
        state.answer = null;
      });
  },
});

export const { clearAiAgentState, resetAiAgentHistory } = aiAgentSlice.actions;
export default aiAgentSlice.reducer;
