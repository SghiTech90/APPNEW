import { aiAgentBaseURL, aiAgentApiToken } from './apiUtility';

/**
 * Query the AI SQL Agent backend (AIAGENT Flask service).
 * Office and category are sent separately; the server scopes the question.
 */
export async function queryAiAgent({
  question,
  category,
  office,
  language = 'en',
}) {
  const headers = { 'Content-Type': 'application/json' };
  if (aiAgentApiToken) {
    headers['X-API-Token'] = aiAgentApiToken;
  }

  try {
    const response = await fetch(`${aiAgentBaseURL}/api/query`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        question,
        category,
        office,
        language,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result?.error || `Request failed (${response.status})`,
      };
    }

    return result;
  } catch (err) {
    return {
      success: false,
      error: err?.message || 'Unable to reach AI agent service.',
    };
  }
}
