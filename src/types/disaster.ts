export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type ReportCategory = 'jalan_rusak' | 'banjir' | 'longsor' | 'fasum';

export interface InfrastructureReport {
  id: string;
  title: string;
  description: string;
  location: Coordinates;
  category: ReportCategory;
  timestamp: number;
}