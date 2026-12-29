export const GAME_STATES = {
  TITLE: 'TITLE',
  LEVEL_1: 'LEVEL_1',
  LEVEL_1_CLEAR: 'LEVEL_1_CLEAR',
  LEVEL_2: 'LEVEL_2',
  WIN: 'WIN',
  LOSE: 'LOSE',
  PAUSED: 'PAUSED',
};

export function createGameState() {
  return {
    screen: GAME_STATES.TITLE,
    previousScreen: null,
    level: 1,
    score: 0,
    combo: 0,
    maxCombo: 0,
    hits: 0,
    misses: 0,
    timer: 60,
    elapsed: 0,
    transitionTimer: 0,
    tutorialStep: 0,
    tutorialProgress: { fire: 0, water: 0, wind: 0 },
    levelTargetsCleared: 0,
    levelTargetsRequired: 9,
    loseReason: '',
  };
}

export function transitionTo(state, nextScreen) {
  state.previousScreen = state.screen;
  state.screen = nextScreen;
  state.transitionTimer = 0;
}

export function resetRunState(state, startLevel = 1) {
  state.level = startLevel;
  state.score = 0;
  state.combo = 0;
  state.maxCombo = 0;
  state.hits = 0;
  state.misses = 0;
  state.timer = startLevel === 1 ? 75 : 70;
  state.transitionTimer = 0;
  state.tutorialStep = 0;
  state.tutorialProgress = { fire: 0, water: 0, wind: 0 };
  state.levelTargetsCleared = 0;
  state.levelTargetsRequired = startLevel === 1 ? 9 : 14;
  state.loseReason = '';
  transitionTo(state, startLevel === 1 ? GAME_STATES.LEVEL_1 : GAME_STATES.LEVEL_2);
}
