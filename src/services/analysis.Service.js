const analyzeMessage = (text) => {

  const message = text.toLowerCase();

  let moodScore = 5;
  let riskLevel = "low";

  const positiveWords = [
    "happy",
    "great",
    "good",
    "excited",
    "confident",
    "motivated",
  ];

  const negativeWords = [
    "sad",
    "depressed",
    "hopeless",
    "anxious",
    "stressed",
    "lonely",
  ];

  const highRiskWords = [
    "suicide",
    "kill myself",
    "hurt myself",
    "self harm",
    "end my life",
  ];

  if (
    highRiskWords.some(word =>
      message.includes(word)
    )
  ) {
    moodScore = 1;
    riskLevel = "high";
  }
  else if (
    negativeWords.some(word =>
      message.includes(word)
    )
  ) {
    moodScore = 3;
    riskLevel = "medium";
  }
  else if (
    positiveWords.some(word =>
      message.includes(word)
    )
  ) {
    moodScore = 8;
    riskLevel = "low";
  }

  return {
    moodScore,
    riskLevel,
  };
};

module.exports = {
  analyzeMessage,
};