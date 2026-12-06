// The Last Light of Marrow Bay — hotspots, dialogue, inventory, input.
//
// A hotspot is a circle on the scene with a label, a pulse that says "click
// me", and a story job. Clicking one talks; clicking one with the right object
// in hand works the puzzle. The keyboard can do everything the mouse can:
// Tab and the arrow keys move between hotspots, Enter or Space uses the
// focused one, I jumps to the inventory strip, Esc closes a dialogue box.

import { VIEW_W, VIEW_H, drawOilCan, drawMatchbox } from './paint.js';
import { takeItem, pourOil, lightLamp } from './state.js';
import { blip, pickupSound, winSound, thudSound } from './audio.js';

// ---------------------------------------------------------------- hotspots

export function hotspotList(state) {
  const spots = [
    {
      id: 'oil', label: 'Brass oil can', x: 168, y: 556, r: 44,
      visible: !state.hasOil,
      hint: 'A brass oil can, still half full. The lamp will drink it gladly.',
    },
    {
      id: 'matches', label: 'Box of matches', x: 470, y: 568, r: 40,
      visible: !state.hasMatches, labelSide: 'right',
      hint: 'A box of matches, kept dry in waxed paper. Strike one and the dark gives way.',
    },
    {
      id: 'log', label: "Keeper's logbook", x: 428, y: 572, r: 42,
      visible: true, labelSide: 'left',
      hint: "The keeper's log, open at tonight's page.",
    },
    {
      id: 'crank', label: 'Lamp crank', x: 954, y: 500, r: 48,
      visible: true,
      hint: 'The crank that winds the lamp up to its housing.',
    },
    {
      id: 'ship', label: 'Mail ship', x: 0, y: 448, r: 56,
      visible: true,
      hint: 'The mail ship, beating toward the rocks in the dark.',
    },
  ];
  // The ship drifts, so its hotspot drifts with it.
  spots[4].x = state.shipX;
  return spots.filter((s) => s.visible);
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function closeDialogue(state) {
  state.dialogue = null;
}

// What happens when Wren uses a hotspot, with or without an object in hand.
export function useHotspot(state, id) {
  if (state.phase === 'won' && id !== 'ship') {
    say(state, 'Wren', 'The lamp burns bright and the bay is safe. Tonight, we did it.');
    return;
  }
  if (id === 'oil') {
    takeItem(state, 'oil');
    pickupSound();
    say(state, 'Wren', 'Oil can, full and heavy. One half of the light, safe in my pocket.');
    return;
  }
  if (id === 'matches') {
    takeItem(state, 'matches');
    pickupSound();
    say(state, 'Wren', 'Matches, dry as tinder. Careful now — the wind wants every one of them.');
    return;
  }
  if (id === 'log') {
    state.logRead = true;
    blip();
    say(state, 'Keeper’s log', '“If the lamp dies, oil first, then fire. A dry wick drinks no flame — and a lit wick with no oil is only a sigh.”');
    return;
  }
  if (id === 'ship') {
    state.shipWarned = true;
    thudSound();
    if (state.phase === 'won') {
      say(state, 'Wren', 'Look — she’s turning! The mail ship saw the light and steered for open water.');
    } else {
      say(state, 'Wren', 'The mail ship, running blind in this storm. If the lamp stays dark, she’ll find the rocks, not the harbour.');
    }
    return;
  }
  if (id === 'crank') {
    const held = state.selectedItem;
    if (held === 'oil' && !state.oilPoured) {
      pourOil(state);
      pickupSound();
      say(state, 'Wren', 'Oil glugs into the lamp’s belly, dark and rich. Now it only wants a spark.');
      return;
    }
    if (held === 'matches' && state.oilPoured && !state.lampLit) {
      lightLamp(state);
      winSound();
      say(state, 'Wren', 'The wick catches — oh, look at her burn! The Last Light of Marrow Bay is lit again!');
      return;
    }
    if (held === 'matches' && !state.oilPoured) {
      state.wrongUses++;
      thudSound();
      say(state, 'Wren', 'The match flares… and dies. Nothing to catch. The keeper’s log was right: oil first, then fire.');
      state.selectedItem = null;
      return;
    }
    if (held === 'oil' && state.oilPoured) {
      say(state, 'Wren', 'The lamp already drank its fill. What it needs now is a spark.');
      state.selectedItem = null;
      return;
    }
    if (!state.oilPoured) {
      say(state, 'Wren', 'The crank grinds, dry as bone. The lamp needs oil before it will ever turn.');
    } else {
      say(state, 'Wren', 'The lamp is oiled and waiting. One struck match, and the whole bay will see us.');
    }
  }
}

// ---------------------------------------------------------------- painting UI

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function paintHotspots(ctx, state, hoverId) {
  const t = state.time;
  for (const spot of hotspotList(state)) {
    const pulse = 1 + Math.sin(t * 2.4 + spot.x * 0.01) * 0.12;
    const focused = hotspotList(state)[state.focusIndex] === spot;
    const hovered = hoverId === spot.id;
    const r = spot.r * pulse;
    // A golden ring that breathes, so the hotspot reads as usable at a glance.
    ctx.save();
    ctx.strokeStyle = hovered || focused ? '#ffe9a8' : 'rgba(255, 220, 130, 0.85)';
    ctx.lineWidth = hovered || focused ? 4 : 2.5;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -t * 24;
    ctx.beginPath(); ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 220, 130, 0.16)';
    ctx.beginPath(); ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2); ctx.fill();
    // A small sparkle at the ring's top so the eye lands on it.
    const sx = spot.x + Math.cos(t * 1.8) * r * 0.7;
    const sy = spot.y + Math.sin(t * 1.8) * r * 0.7;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
    // The label pill rides ABOVE the ring, clear of the dialogue box below.
    // Two neighbours (logbook, matches) flank their labels left and right so
    // the pills never stack on each other.
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(spot.label).width + 24;
    let lx;
    if (spot.labelSide === 'left') lx = spot.x - w;
    else if (spot.labelSide === 'right') lx = spot.x;
    else lx = spot.x - w / 2;
    lx = Math.max(8, Math.min(VIEW_W - w - 8, lx));
    const ly = spot.y - r - 34;
    ctx.fillStyle = 'rgba(10, 14, 28, 0.82)';
    roundRect(ctx, lx, ly, w, 26, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 130, 0.6)'; ctx.lineWidth = 1;
    roundRect(ctx, lx, ly, w, 26, 13); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, lx + w / 2, ly + 14);
    ctx.restore();
  }
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function paintDialogue(ctx, state) {
  if (!state.dialogue) return;
  const boxW = 760, boxH = 108;
  const x = (VIEW_W - boxW) / 2, y = VIEW_H - 196;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 32, 0.92)';
  roundRect(ctx, x, y, boxW, boxH, 12); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, boxW, boxH, 12); ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.speaker, x + 22, y + 28);
  ctx.fillStyle = '#f2ead2';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, boxW - 44);
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, x + 22, y + 56 + i * 22));
  ctx.fillStyle = 'rgba(242, 234, 210, 0.6)';
  ctx.font = '12px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('click / Enter to continue', x + boxW - 16, y + boxH - 12);
  ctx.restore();
}

export function paintInventory(ctx, state, hoverSlot) {
  const stripW = 460, stripH = 64;
  const x = (VIEW_W - stripW) / 2, y = VIEW_H - 76;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 10, 0.9)';
  roundRect(ctx, x, y, stripW, stripH, 10); ctx.fill();
  ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, stripW, stripH, 10); ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('POCKETS', x + 16, y + stripH / 2);
  const slots = [
    { id: 'oil', label: 'Oil can', draw: (cx, cy) => drawOilCan(ctx, cx, cy, 0.85) },
    { id: 'matches', label: 'Matches', draw: (cx, cy) => drawMatchbox(ctx, cx, cy, 0.9) },
  ];
  slots.forEach((slot, i) => {
    const sx = x + 108 + i * 150;
    const owned = state.inventory.includes(slot.id);
    const selected = state.selectedItem === slot.id;
    ctx.fillStyle = selected ? 'rgba(255, 220, 130, 0.25)' : 'rgba(255, 255, 255, 0.05)';
    roundRect(ctx, sx, y + 8, 140, stripH - 16, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : 'rgba(201, 168, 106, 0.6)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, sx, y + 8, 140, stripH - 16, 8); ctx.stroke();
    if (owned) {
      slot.draw(sx + 30, y + stripH / 2 + 2);
      ctx.fillStyle = '#f2ead2'; ctx.font = '14px Georgia, serif'; ctx.textAlign = 'left';
      ctx.fillText(slot.label, sx + 58, y + stripH / 2);
    } else {
      ctx.fillStyle = 'rgba(242, 234, 210, 0.35)'; ctx.font = 'italic 13px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('— empty —', sx + 70, y + stripH / 2);
    }
    if (hoverSlot === slot.id) {
      ctx.fillStyle = 'rgba(255, 233, 168, 0.12)';
      roundRect(ctx, sx, y + 8, 140, stripH - 16, 8); ctx.fill();
    }
  });
  ctx.restore();
}

export function paintTitleCard(ctx, state) {
  if (state.phase !== 'title') return;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 8, 18, 0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 18;
  ctx.fillText('The Last Light', VIEW_W / 2, 210);
  ctx.fillText('of Marrow Bay', VIEW_W / 2, 272);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A storm-night point and click adventure', VIEW_W / 2, 316);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The mail ship is coming. The lamp is dark. Click a glowing ring to look closer —', VIEW_W / 2, 358);
  ctx.fillText('and bring the light back before the rocks find her.', VIEW_W / 2, 382);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('— click anywhere to begin —', VIEW_W / 2, 436);
  ctx.restore();
}

export function paintWinBanner(ctx, state) {
  if (state.phase !== 'won') return;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 8, 18, 0.35)';
  ctx.fillRect(0, 0, VIEW_W, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 16;
  ctx.fillText('THE LIGHT IS LIT!', VIEW_W / 2, 78);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The mail ship turns for open water — Marrow Bay is safe tonight.', VIEW_W / 2, 116);
  ctx.restore();
}

// ---------------------------------------------------------------- input

export function pointInHotspot(px, py, spot) {
  const dx = px - spot.x, dy = py - spot.y;
  return dx * dx + dy * dy <= (spot.r + 12) * (spot.r + 12);
}

export function hotspotAt(state, px, py) {
  for (const spot of hotspotList(state)) {
    if (pointInHotspot(px, py, spot)) return spot;
  }
  return null;
}

export function inventorySlotAt(px, py) {
  const stripW = 460, stripH = 64;
  const x = (VIEW_W - stripW) / 2, y = VIEW_H - 76;
  if (py < y + 8 || py > y + stripH - 8) return null;
  if (px >= x + 108 && px < x + 248) return 'oil';
  if (px >= x + 258 && px < x + 398) return 'matches';
  return null;
}

export function handleClick(state, px, py) {
  // A click anywhere first dismisses an open dialogue line.
  if (state.dialogue) { closeDialogue(state); return; }
  if (state.phase === 'title') {
    state.phase = 'play';
    say(state, 'Wren', 'Storm’s up, lamp’s out, and the mail ship is due before dawn. Oil, fire — and be quick about it.');
    blip();
    return;
  }
  const slot = inventorySlotAt(px, py);
  if (slot && state.inventory.includes(slot)) {
    state.selectedItem = state.selectedItem === slot ? null : slot;
    blip();
    return;
  }
  const spot = hotspotAt(state, px, py);
  if (spot) { useHotspot(state, spot.id); return; }
}

export function handleKey(state, key) {
  const spots = hotspotList(state);
  if (state.dialogue) {
    if (key === 'Escape' || key === 'Enter' || key === ' ') { closeDialogue(state); return true; }
    return true;
  }
  if (state.phase === 'title') {
    if (key === 'Enter' || key === ' ') { handleClick(state, VIEW_W / 2, VIEW_H / 2); return true; }
    return false;
  }
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') {
    state.focusIndex = (state.focusIndex + 1) % Math.max(1, spots.length);
    blip();
    return true;
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    state.focusIndex = (state.focusIndex - 1 + spots.length) % Math.max(1, spots.length);
    blip();
    return true;
  }
  if (key === 'Enter' || key === ' ') {
    const spot = spots[state.focusIndex];
    if (spot) useHotspot(state, spot.id);
    return true;
  }
  if (key.toLowerCase() === 'i') {
    // Jump the focus to the first carried object, so the strip is reachable by key.
    const first = state.inventory[0];
    if (first) { state.selectedItem = state.selectedItem === first ? null : first; blip(); }
    return true;
  }
  if (key === 'Escape') { state.selectedItem = null; return true; }
  return false;
}

export function statusLine(state) {
  if (state.phase === 'won') return 'The lamp is lit. Marrow Bay is safe.';
  if (state.dialogue) return state.dialogue.speaker + ': ' + state.dialogue.text;
  return 'Find oil and matches, then light the lamp.';
}
