export type AttractorType = 'clifford' | 'dejong' | 'svensson' | 'lorenz' | 'rossler';

export interface AttractorParams {
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface Preset {
  name: string;
  type: AttractorType;
  params: AttractorParams;
}

export type Quality = 'low' | 'medium' | 'high';
export type Theme = 'dark' | 'light';

export interface CanvasState {
  isDragging: boolean;
  drift: boolean;
  colorShift: number;
}