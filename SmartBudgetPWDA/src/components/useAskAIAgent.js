import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { askAiQuery, clearAiAgentState } from '../store/slices/aiAgentSlice';

/** User-facing message when Ask AI cannot return a usable answer. */
export const AI_UNAVAILABLE_MESSAGE =
  'AI is not able to provide an answer right now. Please try again in a moment, or use the Status tab for updates.';

/**
 * Hook for Ask AI mode — calls the same Railway /api/query as the web agent UI.
 * On success returns the agent `answer`. On any failure shows a clear unavailable message.
 */
export default function useAskAIAgent() {
  const dispatch = useDispatch();
  const { loading, answer, error, lastQuery } = useSelector(state => state.aiAgent);

  const queryAskAI = useCallback(async ({
    question,
    category,
    office,
    language = 'en',
  }) => {
    try {
      const result = await dispatch(
        askAiQuery({ question, category, office, language }),
      ).unwrap();

      const text = typeof result.answer === 'string' ? result.answer.trim() : '';
      if (!text) {
        return {
          success: false,
          answer: AI_UNAVAILABLE_MESSAGE,
          error: 'Empty answer from AI agent.',
          usedFallback: true,
        };
      }

      return {
        success: true,
        answer: text,
        query: result.query,
        columns: result.columns,
        results: result.results,
      };
    } catch (err) {
      const message = typeof err === 'string' ? err : err?.message;
      console.log('[AskAI] query failed:', message);
      return {
        success: false,
        answer: AI_UNAVAILABLE_MESSAGE,
        error: message,
        usedFallback: true,
      };
    }
  }, [dispatch]);

  const clearAskAI = useCallback(() => {
    dispatch(clearAiAgentState());
  }, [dispatch]);

  return {
    loading,
    answer,
    error,
    lastQuery,
    queryAskAI,
    clearAskAI,
    unavailableMessage: AI_UNAVAILABLE_MESSAGE,
  };
}
