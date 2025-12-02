export interface TexCountResult {
  rawOutput: string;
  total: number;
  headers: number;
  captions: number;
  mathInline: number;
  mathDisplay: number;
  breakdown: { name: string; value: number }[];
}

export enum AppStatus {
  READY = 'READY',
  RUNNING = 'RUNNING',
  ERROR = 'ERROR',
}
