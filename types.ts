export enum EnhancementMode {
  GENERAL = 'general',
  CREATIVE = 'creative',
  CODING = 'coding',
  IMAGE = 'image',
  ACADEMIC = 'academic'
}

export interface EnhancedResult {
  original: string;
  enhanced: string;
  explanation: string;
  suggestions: string[];
  mode: EnhancementMode;
  timestamp: number;
  id: string;
}

export interface PromptRequest {
  prompt: string;
  mode: EnhancementMode;
}

export interface GeminiResponseSchema {
  enhanced_prompt: string;
  explanation: string;
  suggestions: string[];
}
