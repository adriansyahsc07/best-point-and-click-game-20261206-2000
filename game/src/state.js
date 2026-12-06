// The Last Light of Marrow Bay — game state.
//
// One small state object owns the whole adventure: what Wren carries, what the
// lamp still needs, which line of dialogue is on screen, and which hotspot the
// keyboard is resting on. Everything else (painting, hotspots, dialogue, sound)
// reads this object and never keeps its own copy of the quest.

export const SHIP_START_X = 1180;
export const SHIP_SAFE_X = 980;

export function freshState() {
  return {
    // 'title' | 'play' | 'won'
    phase: 'title',
    // Quest flags, in the order the story needs them.
    hasOil: false,
    hasMatches: false,
    oilPoured: false,
    lampLit: false,
    logRead: false,
    shipWarned: false,
    // Inventory holds item ids: 'oil' and/or 'matches'.
    inventory: [],
    // The item the player picked up from the strip, or null.
    selectedItem: null,
    // { speaker, text } while a dialogue box is open, else null.
    dialogue: null,
    // Index into the hotspot list for Tab / arrow-key focus.
    focusIndex: 0,
    // The mail ship drifts toward the rocks as the night goes on.
    shipX: SHIP_START_X,
    // Seconds since the scene opened; frozen while a screenshot shot is staged.
    time: 0,
    // True while a ?shot= query stages a fixed frame for screenshots.
    shotMode: false,
    // Counts of witty failures, so Wren's lines can escalate a little.
    wrongUses: 0,
  };
}

// Wren picks an item up off the scene. Returns true when it was new.
export function takeItem(state, id) {
  if (state.inventory.includes(id)) return false;
  state.inventory.push(id);
  if (id === 'oil') state.hasOil = true;
  if (id === 'matches') state.hasMatches = true;
  return true;
}

// Pouring oil is the first real step of the lighting ritual.
export function pourOil(state) {
  state.oilPoured = true;
  state.inventory = state.inventory.filter((id) => id !== 'oil');
  state.selectedItem = null;
}

// Striking the match is the last step: the lamp catches and the night is won.
export function lightLamp(state) {
  state.lampLit = true;
  state.phase = 'won';
  state.inventory = state.inventory.filter((id) => id !== 'matches');
  state.selectedItem = null;
}

// The quest, as a short human line for the dossier and the title card.
export function questSummary() {
  return 'Relight the great lamp of Marrow Bay before the mail ship reaches the rocks.';
}
