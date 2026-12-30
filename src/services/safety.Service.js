const isHighRisk = (analysis) => {
  return analysis?.riskLevel === "high";
};

const getCrisisResponse = () => {
  return `I'm really glad you told me, and I'm concerned about your safety.

If you feel that you may harm yourself or someone else, please reach out for immediate support right now:

- **Emergency Services:** Call your local emergency number immediately (e.g., 112 in India/EU, 911 in US/Canada, 999 in UK)
- **India:** Tele-MANAS **14416** or **1-800-891-4416** (24/7, free)
- **US & Canada:** Call or text **988** (Suicide & Crisis Lifeline, 24/7)
- **UK:** Call **111** or Samaritans **116 123**
- **International:** [findahelpline.com](https://findahelpline.com/)

You do not have to carry this alone. Consider reaching out to a trusted friend, family member, or licensed mental health professional. Are you in a safe place right now?`;
};

const getMediumRiskResponse = () => {
  return `It sounds like you're going through a difficult time.

I'm here to listen and support you, and if these feelings start feeling overwhelming, talking with a mental health professional or someone you trust can really help.

Would you like to tell me more about what's been weighing on you?`;
};

module.exports = {
  isHighRisk,
  getCrisisResponse,
  getMediumRiskResponse,
};
