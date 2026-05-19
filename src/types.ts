export interface VoiceProfile {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  language: 'English (Indian)' | 'Hindi' | 'Nepali' | 'Bengali' | 'Tamil';
  description: string;
  prebuiltVoice: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
  avatarColor: string;
}

export interface AccentOption {
  id: string;
  name: string;
  accentInstruction: string;
}

export interface ToneOption {
  id: string;
  name: string;
  toneInstruction: string;
}

export interface SoundRecording {
  id: string;
  title: string;
  source: 'ai_tts' | 'mic_recording';
  blobUrl?: string; // Loaded from IndexedDB
  base64Data?: string; // Or fallback
  duration: number; // in seconds
  timestamp: number;
  voiceName?: string;
  text?: string;
  transcription?: string;
  analysis?: string;
  isAnalyzing?: boolean;
}
