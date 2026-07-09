import ai from "../config/gemini.js";

import {
  buildCustomerInsightPrompt,
  buildManagerSummaryPrompt,
  buildOfficerPerformancePrompt,
} from "../utils/promptBuilder.js";

class GeminiService {
  async generateCustomerInsight(customerData) {
    try {
      const prompt = buildCustomerInsightPrompt(customerData);

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text;

      const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Gemini Customer Insight Error:", error);

      throw new Error("Unable to generate customer insight.");
    }
  }

  async generateManagerSummary(summaryData) {
    try {
      const prompt = buildManagerSummaryPrompt(summaryData);

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text;

      const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Gemini Manager Summary Error:", error);

      throw new Error("Unable to generate AI summary.");
    }
  }

  async generateOfficerPerformance(officerData) {
    try {
      const prompt = buildOfficerPerformancePrompt(officerData);

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text;

      const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Gemini Officer Performance Error:", error);

      throw new Error("Unable to generate officer performance.");
    }
  }
}

export default new GeminiService();
