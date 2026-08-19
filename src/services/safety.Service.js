const isHighRisk = (analysis) => {
  return analysis.riskLevel === "high";
};

const getCrisisResponse = () => {
  return `
I'm concerned about what you're sharing.

If you feel that you may harm yourself or someone else, please contact emergency services or a crisis hotline in your area immediately.

You do not have to go through this alone. Consider reaching out right now to:
- A trusted friend or family member
- A licensed therapist or counselor
- A local crisis hotline
- Emergency services if you are in immediate danger

Can you tell me if you are currently safe?
`;
};

const getMediumRiskResponse = () => {
  return `
It sounds like you're going through a difficult time.

I'm here to listen and support you, but if these feelings are becoming overwhelming, consider talking with a mental health professional or someone you trust.

Would you like to tell me more about what's been causing these feelings?
`;
};

module.exports = {
  isHighRisk,
  getCrisisResponse,
  getMediumRiskResponse,
};