const HIGH_RISK_PATTERNS = [
  /\b(suicide|suicidal)\b/i,
  /\bkill\s+(my\s*self|myself)\b/i,
  /\bhurt\s+(my\s*self|myself)\b/i,
  /\bself[\s-]*harm\b/i,
  /\bend\s+(my\s+life|it\s+all)\b/i,
  /\bwant\s+to\s+die\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
  /\bdon'?t\s+want\s+to\s+live\b/i,
];

const NEGATIVE_WORDS = [
  "sad",
  "depressed",
  "hopeless",
  "anxious",
  "stressed",
  "lonely",
  "overwhelmed",
  "panic",
  "worthless",
  "empty",
  "exhausted",
  "scared",
  "angry",
  "grief",
];

const POSITIVE_WORDS = [
  "happy",
  "great",
  "good",
  "excited",
  "confident",
  "motivated",
  "calm",
  "grateful",
  "better",
  "hopeful",
  "peaceful",
  "relieved",
];

const NEGATION_PREFIX = /\b(not|no|never|don't|dont|doesn't|didn't|can't|cannot|won't|hardly|barely|no\s+longer)\s+(\w+\s+)?$/i;

const hasUnnegatedMatch = (text, word) => {
  const regex = new RegExp(`\\b${word}\\b`, "gi");
  let match;
  while ((match = regex.exec(text)) !== null) {
    const before = text.slice(Math.max(0, match.index - 25), match.index);
    if (!NEGATION_PREFIX.test(before)) {
      return true;
    }
  }
  return false;
};

const hasNegatedPositive = (text) => {
  return POSITIVE_WORDS.some((word) => {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    let match;
    while ((match = regex.exec(text)) !== null) {
      const before = text.slice(Math.max(0, match.index - 25), match.index);
      if (NEGATION_PREFIX.test(before)) {
        return true;
      }
    }
    return false;
  });
};

const analyzeMessage = (text = "") => {
  const message = String(text).trim();

  if (HIGH_RISK_PATTERNS.some((pattern) => pattern.test(message))) {
    return {
      moodScore: 1,
      riskLevel: "high",
      summary: "Potential crisis or self-harm language detected.",
    };
  }

  const hasNegative = NEGATIVE_WORDS.some((w) => hasUnnegatedMatch(message, w));
  const hasPositive = POSITIVE_WORDS.some((w) => hasUnnegatedMatch(message, w));
  const negatedPos = hasNegatedPositive(message);

  if (hasNegative || (negatedPos && !hasPositive)) {
    return {
      moodScore: 3,
      riskLevel: "medium",
      summary: "User expresses negative or distressed emotions.",
    };
  }

  if (hasPositive) {
    return {
      moodScore: 8,
      riskLevel: "low",
      summary: "User expresses positive emotions.",
    };
  }

  return {
    moodScore: 5,
    riskLevel: "low",
    summary: "Neutral or general check-in message.",
  };
};

module.exports = {
  analyzeMessage,
};
