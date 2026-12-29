export const ELEMENT_ORDER = ['fire', 'water', 'wind'];

export const ELEMENTS = {
  fire: {
    id: 'fire',
    name: 'Fire',
    keyHint: '1',
    color: '#ff5e3a',
    glow: '#ff9b54',
    dark: '#7a1c10',
    beats: 'wind',
    weakTo: 'water',
    projectileSpeed: 540,
    cooldown: 0.24,
    radius: 10,
  },
  water: {
    id: 'water',
    name: 'Water',
    keyHint: '2',
    color: '#38bdf8',
    glow: '#7dd3fc',
    dark: '#0c4a6e',
    beats: 'fire',
    weakTo: 'wind',
    projectileSpeed: 480,
    cooldown: 0.26,
    radius: 12,
  },
  wind: {
    id: 'wind',
    name: 'Wind',
    keyHint: '3',
    color: '#4ade80',
    glow: '#86efac',
    dark: '#14532d',
    beats: 'water',
    weakTo: 'fire',
    projectileSpeed: 640,
    cooldown: 0.2,
    radius: 9,
  },
};

export function cycleElement(currentId, direction = 1) {
  const idx = ELEMENT_ORDER.indexOf(currentId);
  const nextIdx = (idx + direction + ELEMENT_ORDER.length) % ELEMENT_ORDER.length;
  return ELEMENT_ORDER[nextIdx];
}

export function getElementMatchup(attackId, targetId) {
  const attack = ELEMENTS[attackId];
  if (!attack || !ELEMENTS[targetId]) {
    return { multiplier: 1, label: 'NORMAL', isCounter: false, isResisted: false };
  }
  if (attack.beats === targetId) {
    return { multiplier: 2, label: 'SUPER!', isCounter: true, isResisted: false };
  }
  if (attack.weakTo === targetId) {
    return { multiplier: 0.4, label: 'RESIST', isCounter: false, isResisted: true };
  }
  return { multiplier: 1, label: 'HIT', isCounter: false, isResisted: false };
}
