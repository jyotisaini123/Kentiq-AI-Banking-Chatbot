import { GoogleGenAI } from "@google/genai";
import { CHEQUE_VALIDATION_PROMPT, INTENT_PROMPT } from "../constants";
import { ValidationResponse } from "../types";


const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || ""
});


export const detectIntent = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: text,
      config: {
        systemInstruction: INTENT_PROMPT
      }
    });

    return response.text?.trim() || "UNKNOWN";
  } catch (err) {
    console.error("Intent error:", err);
    return "UNKNOWN";
  }
};


export const validateChequeImage = async (
  base64Image: string,
  fileName?: string
): Promise<ValidationResponse & { details_present: boolean }> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image
          }
        },
        { text: CHEQUE_VALIDATION_PROMPT }
      ]
    },
    config: {
      responseMimeType: "application/json"
    }
  });

  const result: ValidationResponse = JSON.parse(
    response.text || "{}"
  );


  const d = result.data || {};

  const details_present =
    !!d.cheque_number &&
    !!d.account_number &&
    !!d.ifsc_code &&
    !!d.amount &&
    d.signature_present === true;

  return {
    ...result,
    details_present
  };
};
