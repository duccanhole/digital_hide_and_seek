export interface RectangleSpec {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const PLAYTEST_ARENA = {
  width: 1800,
  height: 1200,
  gridSize: 48,
};

export const PLAYTEST_PLAYER = {
  spawn: { x: 900, y: 600 },
  radius: 14,
  localMoveSpeed: 190,
  tracerLength: 240,
};

export const PLAYTEST_CONTROLS = {
  joystickRadius: 52,
  joystickCenterInset: { x: 84, y: 82 },
  shootCenterInset: { x: 86, y: 82 },
};

export const PLAYTEST_OBSTACLES: RectangleSpec[] = [
  { x: 630, y: 290, width: 190, height: 36 },
  { x: 920, y: 420, width: 42, height: 230 },
  { x: 1130, y: 250, width: 210, height: 42 },
  { x: 450, y: 700, width: 42, height: 230 },
  { x: 790, y: 850, width: 260, height: 42 },
  { x: 1320, y: 700, width: 42, height: 250 },
  { x: 1480, y: 1010, width: 190, height: 36 },
];

export const PLAYTEST_TARGET_MARKERS = [
  { x: 470, y: 390, color: 0xf2a65a },
  { x: 1360, y: 410, color: 0xed6a5a },
  { x: 1220, y: 910, color: 0x9db4c0 },
];