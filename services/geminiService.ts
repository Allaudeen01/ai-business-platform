import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIInsight, InsightType } from "../types";

// Schema definition for the AI response to ensure strict JSON structure
const insightSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      type: {
        type: Type.STRING,
        enum: [InsightType.TREND, InsightType.ANOMALY, InsightType.STRATEGY, InsightType.FORECAST],
        description: "The category of the business insight."
      },
      title: {
        type: Type.STRING,
        description: "A short, catchy headline for the insight."
      },
      description: {
        type: Type.STRING,
        description: "A plain language explanation of the finding (2 sentences max)."
      },
      actionableStep: {
        type: Type.STRING,
        description: "A concrete recommendation for the business owner."
      },
      impactScore: {
        type: Type.INTEGER,
        description: "Importance score from 1 to 10."
      }
    },
    required: ["type", "title", "description", "actionableStep", "impactScore"]
  }
};

export const fetchBusinessInsights = async (
  summaryData: any,
  userQuestion?: string
): Promise<AIInsight[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key missing");
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are an expert Retail Business Analyst. 
    Analyze the provided JSON summary of sales data.
    
    ${userQuestion ? `Focus specifically on this question: "${userQuestion}"` : 'Identify the most critical trends, anomalies, or opportunities.'}

    Data Summary:
    ${JSON.stringify(summaryData, null, 2)}

    Generate 3 to 4 distinct insights.
    Focus on Profit Margin, recent sales trends, and store performance.
    If revenue is trending down, suggest marketing. If margin is low, suggest pricing or cost changes.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Efficient model for text tasks
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: insightSchema,
        temperature: 0.4, // Keep it analytical
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(responseText) as AIInsight[];
  } catch (error) {
    console.error("Error fetching AI insights:", error);
    // Fallback insight in case of error to keep UI stable
    return [{
      type: InsightType.ANOMALY,
      title: "Analysis Failed",
      description: "Could not connect to the AI analyst at this moment.",
      actionableStep: "Please check your network or API key and try again.",
      impactScore: 10
    }];
  }
};