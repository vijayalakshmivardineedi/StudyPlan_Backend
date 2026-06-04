const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getModel = () => {
  return genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
};

/**
 * Retry logic for API calls with exponential backoff
 * @param {Function} fn - The async function to retry
 * @param {number} maxRetries - Maximum number of retries (default: 3)
 * @param {number} delay - Initial delay in ms (default: 1000)
 */
async function retryWithBackoff(fn, maxRetries = 3, delay = 1000) {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Check if it's a retryable error (503, 429, or network errors)
      const isRetryable =
        error.message?.includes("503") ||
        error.message?.includes("429") ||
        error.message?.includes("high demand") ||
        error.message?.includes("temporarily unavailable");

      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }

      // Calculate backoff delay: 1s, 2s, 4s, 8s...
      const backoffDelay = delay * Math.pow(2, attempt);
      console.log(
        `Retry attempt ${attempt + 1}/${maxRetries} after ${backoffDelay}ms...`,
      );

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, backoffDelay));
    }
  }

  throw lastError;
}

async function listModels() {
  try {
    const result = await fetch(
      `https://generativelanguage.googleapis.com/v1/models?key=${process.env.GEMINI_API_KEY}`,
    );

    const data = await result.json();

    return data.models?.map((m) => ({
      name: m.name,
      methods: m.supportedGenerationMethods,
    }));
  } catch (err) {
    console.error(err);
    throw err;
  }
}

module.exports = { getModel, listModels, retryWithBackoff };
