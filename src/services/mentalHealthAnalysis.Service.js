const OpenAI = require("openai");
const config = require("../config/config");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: config.OPENROUTER_API_KEY || "dummy-key-to-prevent-crash",
});

const analyzeMentalHealth = async (message) => {

  const response =
    await client.chat.completions.create({
      model: "meta-llama/llama-3.1-8b-instruct",

      messages: [
        {
          role: "system",
          content: `
Analyze the user's mental state.

Return ONLY JSON:

{
  "moodScore": number,
  "riskLevel": "low|medium|high",
  "summary": "short summary"
}

moodScore:
1 = very distressed
10 = very positive
`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

  return JSON.parse(
    response.choices[0].message.content
  );
};

module.exports = {
  analyzeMentalHealth,
};