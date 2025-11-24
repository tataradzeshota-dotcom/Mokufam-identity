import { GoogleGenAI, Type } from "@google/genai";
import { Member, GeminiAnalysisResponse } from "../types";

const processEnvApiKey = process.env.API_KEY;

if (!processEnvApiKey) {
  console.error("API_KEY is missing from the environment.");
}

const ai = new GoogleGenAI({ apiKey: processEnvApiKey });

/**
 * Verifies if the person in the queryImage exists in the provided members list.
 */
export const verifyMembership = async (
  queryImageBase64: string,
  members: Member[]
): Promise<GeminiAnalysisResponse> => {
  if (members.length === 0) {
    return {
      match: false,
      memberName: null,
      confidence: "High",
      reasoning: "No members enrolled in MokuFam yet.",
    };
  }

  // Clean the base64 string if it contains the header
  const cleanQueryImage = queryImageBase64.replace(/^data:image\/(png|jpeg|webp);base64,/, "");

  const parts = [];

  // Add the Query Image first
  parts.push({
    text: "QUERY IMAGE (The person to identify):",
  });
  parts.push({
    inlineData: {
      mimeType: "image/jpeg",
      data: cleanQueryImage,
    },
  });

  // Add Reference Images
  parts.push({
    text: "REFERENCE MEMBERS (Known MokuFam members):",
  });

  members.forEach((member) => {
    const cleanMemberImage = member.photoData.replace(/^data:image\/(png|jpeg|webp);base64,/, "");
    parts.push({
      text: `Member Name: ${member.name}`,
    });
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: cleanMemberImage,
      },
    });
  });

  // Instruction
  parts.push({
    text: `
      You are a security officer for the "MokuFam" group.
      Compare the person(s) in the QUERY IMAGE against the REFERENCE MEMBERS provided above.
      
      Strictly analyze facial features: eye shape, nose structure, jawline, and overall facial geometry.
      Ignore clothing, lighting, background, or image quality differences.
      
      1. Is the person (or ANY person) in the QUERY IMAGE one of the REFERENCE MEMBERS?
      2. If yes, which member is it?
      3. Provide a confidence level (Low, Medium, High).
      4. Provide a very brief reasoning (1 sentence).

      Return the result in JSON format.
    `,
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: parts,
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            match: { type: Type.BOOLEAN },
            memberName: { type: Type.STRING, nullable: true },
            confidence: { type: Type.STRING },
            reasoning: { type: Type.STRING },
          },
          required: ["match", "confidence", "reasoning"],
        },
      },
    });

    if (response.text) {
        return JSON.parse(response.text) as GeminiAnalysisResponse;
    }
    throw new Error("Empty response from Gemini");

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      match: false,
      memberName: null,
      confidence: "Low",
      reasoning: "An error occurred during processing. Please try again.",
    };
  }
};