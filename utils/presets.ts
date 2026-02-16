import { Preset } from '../types';

export const PRESETS: Preset[] = [
  {
    name: "Clifford Classic",
    type: 'clifford',
    params: { a: -1.7, b: 1.8, c: -0.9, d: -0.4 }
  },
  {
    name: "Lorenz Butterfly",
    type: 'lorenz',
    params: { a: -0.4, b: 0.2, c: 0.1, d: 0.01 }
  },
  {
    name: "Rossler Ribbon",
    type: 'rossler',
    params: { a: 0.2, b: 0.2, c: 1.5, d: 0.05 }
  },
  {
    name: "De Jong Grid",
    type: 'dejong',
    params: { a: 1.4, b: -2.3, c: 2.4, d: -2.1 }
  },
  {
    name: "Svensson Ribs",
    type: 'svensson',
    params: { a: 1.6, b: 1.6, c: 0.7, d: 1.4 }
  },
  {
    name: "Dragon Spine",
    type: 'svensson',
    params: { a: 2.0, b: -2.3, c: 1.1, d: -0.5 }
  }
];