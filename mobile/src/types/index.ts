export interface PredictionItem {
  class_name?: string;
  plant_name: string;
  disease_name: string;
  confidence: number;
  is_healthy: boolean;
}

export interface DiseaseInfo {
  description: string;
  prevention: string[];
  chemical_remedies?: string[];
  organic_remedies?: string[];
}

export interface DiagnosisResult {
  success: boolean;
  predictions: PredictionItem[];
  disease_info: DiseaseInfo;
  image_url?: string;
  is_reliable?: boolean;
  engine?: string;
  warning?: string;
  error?: string;
}

export interface ScanHistoryItem {
  id: string;
  timestamp: number;
  imageUri: string;
  plantName: string;
  diseaseName: string;
  isHealthy: boolean;
  confidence: number;
  engine: string;
  result: DiagnosisResult;
}

export type InferenceMode = 'hybrid' | 'backend' | 'gemini';
export type LanguageCode = 'en' | 'hi';

export interface AppSettings {
  backendUrl: string;
  geminiApiKey: string;
  inferenceMode: InferenceMode;
  language: LanguageCode;
}

export interface SampleCropItem {
  id: string;
  label: string;
  emoji: string;
  subtitle: string;
  filename: string;
  asset: number;
}

export interface CropDiseaseDetail {
  name: string;
  pathogen: string;
  severity: 'High' | 'Moderate' | 'Low';
  symptoms: string;
  prevention: string[];
  treatment: string;
}

export interface CropGuideEntry {
  id: string;
  cropName: string;
  hindiName: string;
  emoji: string;
  category: string;
  summary: string;
  diseases: CropDiseaseDetail[];
}
