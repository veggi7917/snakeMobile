import type { PowerType } from './types';

export type PowerVisual = {
  label: string;
  icon: string;
  color: string;
};

export const POWER_VISUALS: Record<PowerType, PowerVisual> = {
  MAGNET: {
    label: 'Magnet',
    icon: 'magnet',
    color: '#7f5cff'
  },
  SPEED_BOOST: {
    label: 'Speed',
    icon: 'lightning-bolt',
    color: '#00c2ff'
  },
  SHIELD: {
    label: 'Shield',
    icon: 'shield-check',
    color: '#46d379'
  },
  DOUBLE_SCORE: {
    label: '2x Score',
    icon: 'star-circle',
    color: '#ff6a6a'
  },
  SHRINK: {
    label: 'Shrink',
    icon: 'arrow-collapse',
    color: '#ffb703'
  }
};
