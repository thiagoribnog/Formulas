
export type ProcessingStatus = 'pending' | 'processing' | 'success' | 'error';

export interface ProcessedImage {
  id: string;
  file: File;
  previewUrl: string;
  latex: string;
  status: ProcessingStatus;
  error?: string;
}
