import type { ComponentType } from 'react';
import { SET1 } from './set1';
import { SET2 } from './set2';
import { SET3 } from './set3';
import { BOOK } from './book';

/** id → trace-driven visualizer component. Visualizers only read frame state. */
export const VISUALIZERS: Record<number, ComponentType<{ state: any; frame?: any }>> = {
  ...SET1,
  ...SET2,
  ...SET3,
  ...BOOK,
};
