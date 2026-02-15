import { Request } from 'express';

export interface UserPayload {
  id: string;
  email: string;
  username: string;
}

export interface AuthRequest extends Request {
  user?: UserPayload;
}

export interface VideoQuality {
  quality: string;
  url: string;
  resolution: string;
}

export interface VideoProcessingJob {
  videoId: string;
  filePath: string;
  userId: string;
}
