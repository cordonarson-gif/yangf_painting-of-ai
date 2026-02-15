
export enum AppModel {
  FLASH_IMAGE = 'gemini-2.5-flash-image',
  PRO_IMAGE = 'gemini-3-pro-image-preview',
  FLASH_TEXT = 'gemini-3-flash-preview'
}

export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
  timestamp: number;
}

export interface AppState {
  isGenerating: boolean;
  error: string | null;
  history: GeneratedImage[];
  selectedImage: string | null;
  apiKeySet: boolean;
}
