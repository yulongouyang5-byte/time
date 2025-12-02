export enum EntryType {
  USER = 'USER', // The user's input
  FUTURE = 'FUTURE', // AI predicted future
  DEAD_END = 'DEAD_END' // A critical warning
}

export interface DiaryEntry {
  id: string;
  timestamp: number;
  timeString: string; // e.g. "14:02"
  content: string;
  type: EntryType;
  isNew?: boolean; // For animation
}

export interface WeatherData {
  temp: number;
  condition: string;
}

export enum ViewState {
  TIMELINE = 'TIMELINE',
  COMPOSE = 'COMPOSE',
  PROFILE = 'PROFILE'
}