/* فيزياء بسيطة لشبكة بلاط 30×16: جاذبية وقفز واصطدام بالبلاط. */
(function (root) {
  'use strict';

  const TILE = 32;
  const W = 30;
  const H = 16;
  const PW = 22;
  const PH = 30;
  const GRAVITY = 1800;
  const JUMP_V = 720;
  const SPEED = 190;
  const MAX_FALL = 1100;

  function setDoor(world, open) {
    world.doorOpen = open;
    const [dx, dy] = world.stage.door;
    for (const y of [dy, dy + 1]) world.solid[y][dx] = !open;
  }

  function buildWorld(stage) {
    const solid = Array.from({ length: H }, () => Array(W).fill(false));
    for (let x = 0; x < W; x++) solid[H - 1][x] = true;
    for (let y = 0; y < H; y++) { solid[y][0] = true; solid[y][W - 1] = true; }
    for (const [x, y, w] of stage.platforms) {
      for (let i = 0; i < w; i++) solid[y][x + i] = true;
    }
    const world = { W, H, solid, stage, doorOpen: false };
    setDoor(world, false);
    return world;
  }

  function solidAt(world, tx, ty) {
    if (tx < 0 || tx >= W) return true;
    if (ty >= H) return true;
    if (ty < 0) return false;
    return world.solid[ty][tx];
  }

  function collides(world, x, y) {
    const x0 = Math.floor(x / TILE), x1 = Math.floor((x + PW - 0.01) / TILE);
    const y0 = Math.floor(y / TILE), y1 = Math.floor((y + PH - 0.01) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (solidAt(world, tx, ty)) return true;
      }
    }
    return false;
  }

  function makePlayer(stage) {
    return {
      x: stage.start[0] * TILE + 4, y: stage.start[1] * TILE - 2,
      vx: 0, vy: 0, onGround: false, facing: 1, walk: 0
    };
  }

  function moveX(p, world, dx) {
    const n = Math.ceil(Math.abs(dx));
    if (n === 0) return;
    const s = dx / n;
    for (let i = 0; i < n; i++) {
      if (collides(world, p.x + s, p.y)) break;
      p.x += s;
    }
  }

  function moveY(p, world, dy) {
    const n = Math.ceil(Math.abs(dy));
    if (n === 0) return;
    const s = dy / n;
    for (let i = 0; i < n; i++) {
      if (collides(world, p.x, p.y + s)) { p.vy = 0; break; }
      p.y += s;
    }
  }

  /* يعيد true إذا قفز البطل في هذه الخطوة */
  function step(p, world, input, dt) {
    dt = Math.min(dt, 1 / 30);
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    p.vx = dir * SPEED;
    if (dir !== 0) p.facing = dir;
    let jumped = false;
    if (input.jump && p.onGround) { p.vy = -JUMP_V; jumped = true; }
    p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL);
    moveX(p, world, p.vx * dt);
    moveY(p, world, p.vy * dt);
    p.onGround = collides(world, p.x, p.y + 1);
    if (p.onGround && p.vy > 0) p.vy = 0;
    if (p.onGround && dir !== 0) p.walk += dt * 10;
    return jumped;
  }

  function reachedDoor(p, world) {
    if (!world.doorOpen) return false;
    const dx = world.stage.door[0];
    return p.x + PW / 2 > dx * TILE + TILE / 2;
  }

  const api = { TILE, W, H, PW, PH, buildWorld, setDoor, makePlayer, step, collides, reachedDoor, solidAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Physics = api;
})(typeof window !== 'undefined' ? window : globalThis);
