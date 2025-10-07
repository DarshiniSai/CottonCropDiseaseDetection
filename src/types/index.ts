export interface DiseaseInfo {
  name: string;
  severity: string;
  symptoms: string[];
  causes: string[];
  treatment: string[];
  prevention: string[];
}

export interface Prediction {
  label: string;
  confidence: number;
  allPredictions?: {
    label: string;
    confidence: number;
  }[];
}

export interface PredictionResult {
  prediction: Prediction;
  diseaseInfo: DiseaseInfo;
  timestamp: string;
  needsChatbot: boolean;
}

export interface ChatMessage {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}