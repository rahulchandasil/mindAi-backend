const OpenAI = require("openai");
const config = require("../config/config.js");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: config.OPENROUTER_API_KEY || "dummy-key-to-prevent-crash",
});

const generateAIResponse = async (messages) => {
  const response =
    await client.chat.completions.create({
      model: "meta-llama/llama-3.1-8b-instruct",

      messages,

      temperature: 0.7,
    });

  return response.choices[0].message.content;
};

module.exports = {
  generateAIResponse,
};