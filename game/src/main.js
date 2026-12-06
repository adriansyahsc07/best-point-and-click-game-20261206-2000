// The Last Light of Marrow Bay — game entry point.
//
// Wires the canvas to the scene painter and the interaction layer, runs the
// frame loop, and stages deterministic screenshot shots from the query
// string. The game is one painted 1280x800 stage scaled to the window; the
// mouse and keyboard both drive it, and the whole quest — oil, matches,
// crank, light — lives in state.js.

import { VIEW_W, VIEW_H, paintScene } from './paint.js';
import { freshState, questSummary } from './state.js';
import {
  paintHotspots, paintDialogue, paintInventory, paintTitleCard, paintWinBanner,
  handleClick, handleKey, hotspotAt, inventorySlotAt, statusLine,
} from './interact.js';
import { applyShot, shotFromQuery } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

canvas.width = VIEW_W;
canvas.height = VIEW_H;

const state = freshState();
const shot = shotFromQuery(window.location.search);
if (shot) applyShot(state, shot);

let hoverId = null;
let hoverSlot = null;
let lastFrame = performance.now();

// Map a pointer event on the scaled canvas back to stage coordinates.
function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toStage(event);
  const spot = hotspotAt(state, x, y);
  hoverId = spot ? spot.id : null;
  hoverSlot = inventorySlotAt(x, y);
  canvas.style.cursor = spot || (hoverSlot && state.inventory.includes(hoverSlot)) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toStage(event);
  handleClick(state, x, y);
  statusEl.textContent = statusLine(state);
});

window.addEventListener('keydown', (event) => {
  if (['Tab', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
  }
  if (handleKey(state, event.key)) statusEl.textContent = statusLine(state);
});

function render() {
  paintScene(ctx, state);
  paintHotspots(ctx, state, hoverId);
  paintDialogue(ctx, state);
  paintInventory(ctx, state, hoverSlot);
  paintTitleCard(ctx, state);
  paintWinBanner(ctx, state);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.shotMode) {
    state.time += dt;
    // The mail ship creeps toward the rocks while the lamp stays dark.
    if (state.phase === 'play' && !state.lampLit) {
      state.shipX = Math.max(860, state.shipX - dt * 6);
    }
  }
  render();
  requestAnimationFrame(frame);
}

statusEl.textContent = questSummary();
requestAnimationFrame(frame);
