// The small helpers (base.js) and one that needs the 3D engine.
import * as T from 'three';
export * from './base.js';
export const V = (x, y, z) => new T.Vector3(x, y, z);
