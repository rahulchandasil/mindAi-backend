const OpenAI = require("openai");
const config = require("../config/config.js");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: config.OPENROUTER_API_KEY || "dummy-key-to-prevent-crash",
  timeout: 30000,
});

const getCandidateModels = () =>
  [...new Set([config.OPENROUTER_MODEL, config.OPENROUTER_FALLBACK_MODEL].filter(Boolean))];

const generateAIResponse = async (messages) => {
  if (!config.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  let lastError;

  for (const model of getCandidateModels()) {
    try {
      const response = await client.chat.completions.create({
        model,
        messages,
        temperature: 0.7,
      });

      const content = response.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error(`Empty response from model ${model}`);
      }
      return content;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

const streamAIResponse = async (messages, onChunk) => {
  if (!config.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  let lastError;

  for (const model of getCandidateModels()) {
    try {
      const stream = await client.chat.completions.create({
        model,
        messages,
        temperature: 0.7,
        stream: true,
      });

      let fullText = "";

      for await (const part of stream) {
        const delta = part.choices?.[0]?.delta?.content || "";
        if (delta) {
          fullText += delta;
          onChunk(delta);
        }
      }

      if (!fullText) {
        throw new Error(`Empty stream from model ${model}`);
      }

      return fullText;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

module.exports = {
  generateAIResponse,
  streamAIResponse,
};
