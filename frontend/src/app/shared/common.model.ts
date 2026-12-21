export interface ImageKitAuthResponse {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
}

export interface UploadedImage {
  fileId: string | undefined;
  url: string | undefined;
  filePath?: string | undefined;
  size?: number;
  name: string | undefined;
  isPrimary: boolean;
  displayOrder?: number;
}

type UploadStatus = 'selected' | 'uploading' | 'uploaded' | 'failed';

export interface ProductImage {
  id: string;
  file?: File;
  fileName?: string;
  previewUrl: string;
  progress: number;
  status: UploadStatus;
  result?: UploadedImage;
  error?: string;
  isPrimary: boolean;
  displayOrder?: number;
  isExisting?: boolean;
}

export interface LookupItem {
  lookupId: number;
  lookupCode: string;
  lookupName: string;
}

export type LookupMap = Record<number, string>;
