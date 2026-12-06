// The Last Light of Marrow Bay — staged screenshot shots.
//
// The game reads ?shot=start|play|end (with seed=1) and freezes into one
// deterministic frame per shot, so the screenshots are real renders of the
// game's own code at a fixed moment: the opening scene, the middle of the
// quest with both objects in Wren's pockets, and the lamp lit in triumph.
// Rain and the ship's drift are seeded, and the clock is frozen, so the same
// query always paints the same frame.

import { SHIP_START_X } from './state.js';
import { takeItem, pourOil } from './state.js';

// Freeze the scene clock at a fixed second for the shot, and place the ship
// where the story needs it. Returns the state, staged.
export function applyShot(state, name) {
  state.shotMode = true;
  state.dialogue = null;
  if (name === 'start') {
    state.phase = 'title';
    state.time = 1.2;
    state.shipX = SHIP_START_X;
    state.dialogue = {
      speaker: 'Wren',
      text: 'Storm’s up, lamp’s out, and the mail ship is due before dawn. Oil, fire — and be quick about it.',
    };
    return state;
  }
  if (name === 'play') {
    state.phase = 'play';
    state.time = 2.0;
    state.shipX = SHIP_START_X - 350;
    takeItem(state, 'oil');
    takeItem(state, 'matches');
    state.selectedItem = 'oil';
    state.logRead = true;
    state.dialogue = {
      speaker: 'Wren',
      text: 'Oil in one pocket, matches in the other. The log said it plain: oil first, then fire. To the crank!',
    };
    return state;
  }
  if (name === 'end') {
    state.phase = 'won';
    state.time = 3.0;
    state.shipX = SHIP_START_X - 390;
    takeItem(state, 'oil');
    takeItem(state, 'matches');
    pourOil(state);
    state.lampLit = true;
    state.inventory = ['oil', 'matches'];
    state.dialogue = {
      speaker: 'Wren',
      text: 'The wick catches — oh, look at her burn! The Last Light of Marrow Bay is lit again!',
    };
    return state;
  }
  // An unknown shot name stages the plain opening scene.
  state.phase = 'play';
  state.time = 1.0;
  return state;
}

export function shotFromQuery(query) {
  const params = new URLSearchParams(query);
  return params.get('shot');
}
