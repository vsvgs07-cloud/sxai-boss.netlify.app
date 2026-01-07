
export enum Role {
  USER = 'user',
  ASSISTANT = 'assistant'
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  audioUrl?: string;
  timestamp: Date;
}

export type ViewMode = 'chat' | 'call';

export interface AudioBufferData {
  buffer: AudioBuffer;
  duration: number;
}
