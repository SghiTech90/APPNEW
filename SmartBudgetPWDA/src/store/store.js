import { configureStore } from '@reduxjs/toolkit';
import aiAgentReducer from './slices/aiAgentSlice';

export const store = configureStore({
  reducer: {
    aiAgent: aiAgentReducer,
  },
});
