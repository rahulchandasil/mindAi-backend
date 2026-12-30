const OpenAI = require("openai");
const { z } = require("zod");
const config = require("../config/config");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: config.OPENROUTER_API_KEY || "dummy-key-to-prevent-crash",
  timeout: 15000,
});

const analysisSchema = z.object({
  moodScore: z.coerce.number().min(1).max(10).transform((v) => Math.round(v)),
  riskLevel: z.enum(["low", "medium", "high"]),
  summary: z.string().trim().min(1).max(300).default("Message analyzed."),
});

const extractJsonObject = (raw = "") => {
  const cleaned = String(raw)
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in model output");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
};

const analyzeMentalHealth = async (message) => {
  if (!config.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const response = await client.chat.completions.create({
    model: config.OPENROUTER_MODEL,
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `Analyze the user's emotional state and self-harm risk.
Return ONLY a valid JSON object with no markdown or extra text:
{
  "moodScore": number (integer 1 to 10, where 1 = severe distress and 10 = very positive),
  "riskLevel": "low" | "medium" | "high",
  "summary": "brief objective clinical-style summary under 25 words"
}
Flag "high" ONLY if there is explicit or strongly implied risk of self-harm, suicide, or harming others.`,
      },
      {
        role: "user",
        content: message,
      },
    ],
  });

  const content = response.choices?.[0]?.message?.content;
  const parsed = extractJsonObject(content);
  const validated = analysisSchema.safeParse(parsed);

  if (!validated.success) {
    throw new Error("Model analysis failed schema validation");
  }

  return validated.data;
};

module.exports = {
  analyzeMentalHealth,
};
