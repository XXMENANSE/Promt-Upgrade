import { GoogleGenAI, Type, Schema } from "@google/genai";
import { EnhancementMode, GeminiResponseSchema } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const getSystemInstruction = (mode: EnhancementMode): string => {
  const baseInstruction = `You are a world-class expert in Prompt Engineering. Your goal is to take a user's raw, often vague prompt and transform it into a highly effective, structured, and precise prompt suitable for state-of-the-art LLMs (like Gemini, GPT-4, Claude).
  
  CRITICAL LANGUAGE RULE: 
  - Detect the language of the USER INPUT. 
  - If the user writes in Russian, your ENTIRE JSON response (enhanced prompt, explanation, suggestions) MUST be in Russian.
  - If the user writes in English, use English.
  - Match the output language to the input language strictly.
  
  Output Format:
  Return strictly JSON with the following keys:
  - enhanced_prompt: The rewritten, improved prompt.
  - explanation: A brief explanation of what techniques you used (e.g., persona adoption, chain-of-thought, constraints).
  - suggestions: A list of 1-3 short follow-up questions or variables the user might want to add for even better results.
  `;

  switch (mode) {
    case EnhancementMode.CREATIVE:
      return `${baseInstruction}\nFocus on descriptive language, tone, atmosphere, and stylistic nuances. Useful for story writing, poems, or creative brainstorming.`;
    case EnhancementMode.CODING:
      return `${baseInstruction}\nFocus on technical precision, edge cases, preferred libraries, clean code requirements, and algorithmic efficiency. Use "Act as a Senior Software Engineer" personas.`;
    case EnhancementMode.IMAGE:
      return `${baseInstruction}\nFocus on visual descriptors, lighting, composition, artistic style, camera angles, and rendering engines (e.g., Unreal Engine 5, Octane Render). Format for image generation models.`;
    case EnhancementMode.ACADEMIC:
      return `${baseInstruction}\nFocus on rigor, citations, critical analysis, neutral tone, and structured argumentation.`;
    default:
      return `${baseInstruction}\nFocus on clarity, structure, context, and defining specific deliverables.`;
  }
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    enhanced_prompt: {
      type: Type.STRING,
      description: "The improved version of the prompt.",
    },
    explanation: {
      type: Type.STRING,
      description: "Why this version is better.",
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Optional suggestions for further improvement.",
    },
  },
  required: ["enhanced_prompt", "explanation", "suggestions"],
};

export const enhancePrompt = async (
  originalPrompt: string,
  mode: EnhancementMode
): Promise<GeminiResponseSchema> => {
  try {
    const modelId = "gemini-2.5-flash"; // Best for fast, high-quality text manipulation
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: originalPrompt,
      config: {
        systemInstruction: getSystemInstruction(mode),
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as GeminiResponseSchema;
  } catch (error) {
    console.error("Error enhancing prompt:", error);
    throw error;
  }
};
