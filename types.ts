export interface Member {
  id: string;
  name: string;
  photoData: string; // Base64 string
  enrolledAt: number;
}

export enum AppView {
  VERIFY = 'VERIFY',
  MANAGE = 'MANAGE',
}

export interface VerificationResult {
  isMatch: boolean;
  memberName?: string;
  confidence: string;
  reasoning: string;
}

export interface GeminiAnalysisResponse {
  match: boolean;
  memberName: string | null;
  confidence: string;
  reasoning: string;
}
