import Phaser from "phaser";
import type { Position2D } from "../entities/PlayerEntity";
import { PLAYTEST_CONTROLS } from "../playtestConfig";

export interface PlayerInputSample {
  moveX: number;
  moveY: number;
  aimX: number;
  aimY: number;
  shootPressed: boolean;
}

interface KeyboardControls {
  up: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
  space: Phaser.Input.Keyboard.Key;
}

export class PlaytestInput {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly keys: KeyboardControls | null;
  private readonly joystickCenter = new Phaser.Math.Vector2();
  private readonly joystickVector = new Phaser.Math.Vector2();
  private readonly shootCenter = new Phaser.Math.Vector2();
  private readonly aimDirection = new Phaser.Math.Vector2(1, 0);
  private joystickPointerId: number | null = null;
  private shootQueued = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly getOrigin: () => Position2D,
  ) {
    this.keys = this.createKeyboardControls();
    this.graphics = scene.add.graphics().setScrollFactor(0).setDepth(20);
    this.updateLayout();
    scene.input.addPointer(1);
    scene.input.on("pointerdown", this.onPointerDown, this);
    scene.input.on("pointermove", this.onPointerMove, this);
    scene.input.on("pointerup", this.onPointerUp, this);
    scene.scale.on("resize", this.updateLayout, this);
  }

  sample(): PlayerInputSample {
    const keyboardVector = this.getKeyboardVector();
    const movement = this.joystickPointerId !== null
      ? this.joystickVector.clone()
      : keyboardVector;

    if (this.joystickPointerId === null && keyboardVector.lengthSq() > 0) {
      this.aimDirection.copy(keyboardVector);
    }

    const shootPressed = this.shootQueued || Boolean(
      this.keys && Phaser.Input.Keyboard.JustDown(this.keys.space),
    );
    this.shootQueued = false;

    return {
      moveX: movement.x,
      moveY: movement.y,
      aimX: this.aimDirection.x,
      aimY: this.aimDirection.y,
      shootPressed,
    };
  }

  destroy(): void {
    this.scene.input.off("pointerdown", this.onPointerDown, this);
    this.scene.input.off("pointermove", this.onPointerMove, this);
    this.scene.input.off("pointerup", this.onPointerUp, this);
    this.scene.scale.off("resize", this.updateLayout, this);
    this.graphics.destroy();
  }

  private createKeyboardControls(): KeyboardControls | null {
    const keyboard = this.scene.input.keyboard;
    if (!keyboard) return null;

    return {
      up: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      left: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      down: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      right: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      w: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      space: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
    };
  }

  private getKeyboardVector(): Phaser.Math.Vector2 {
    if (!this.keys) return new Phaser.Math.Vector2();

    const vector = new Phaser.Math.Vector2(
      Number(this.keys.right.isDown || this.keys.d.isDown)
        - Number(this.keys.left.isDown || this.keys.a.isDown),
      Number(this.keys.down.isDown || this.keys.s.isDown)
        - Number(this.keys.up.isDown || this.keys.w.isDown),
    );
    return vector.lengthSq() > 0 ? vector.normalize() : vector;
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.distance(pointer, this.joystickCenter) <= PLAYTEST_CONTROLS.joystickRadius + 14) {
      this.joystickPointerId = pointer.id;
      this.updateJoystick(pointer);
      return;
    }
    if (this.distance(pointer, this.shootCenter) <= 56) {
      this.shootQueued = true;
      return;
    }
    if (!pointer.wasTouch) this.updateAim(pointer);
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.joystickPointerId) {
      this.updateJoystick(pointer);
    } else if (!pointer.wasTouch) {
      this.updateAim(pointer);
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.id !== this.joystickPointerId) return;
    this.joystickPointerId = null;
    this.joystickVector.set(0, 0);
    this.drawControls();
  }

  private updateJoystick(pointer: Phaser.Input.Pointer): void {
    const delta = new Phaser.Math.Vector2(pointer.x, pointer.y).subtract(this.joystickCenter);
    if (delta.length() > PLAYTEST_CONTROLS.joystickRadius) {
      delta.setLength(PLAYTEST_CONTROLS.joystickRadius);
    }
    this.joystickVector.copy(delta).scale(1 / PLAYTEST_CONTROLS.joystickRadius);
    if (this.joystickVector.lengthSq() > 0.02) {
      this.aimDirection.copy(this.joystickVector).normalize();
    }
    this.drawControls(delta);
  }

  private updateAim(pointer: Phaser.Input.Pointer): void {
    const worldPoint = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const origin = this.getOrigin();
    const direction = new Phaser.Math.Vector2(worldPoint.x - origin.x, worldPoint.y - origin.y);
    if (direction.lengthSq() > 0) this.aimDirection.copy(direction.normalize());
  }

  private updateLayout(): void {
    this.joystickCenter.set(
      PLAYTEST_CONTROLS.joystickCenterInset.x,
      this.scene.scale.height - PLAYTEST_CONTROLS.joystickCenterInset.y,
    );
    this.shootCenter.set(
      this.scene.scale.width - PLAYTEST_CONTROLS.shootCenterInset.x,
      this.scene.scale.height - PLAYTEST_CONTROLS.shootCenterInset.y,
    );
    this.drawControls();
  }

  private drawControls(delta = this.joystickVector.clone().scale(PLAYTEST_CONTROLS.joystickRadius)): void {
    this.graphics.clear();
    this.graphics.fillStyle(0x0b1411, 0.68);
    this.graphics.fillCircle(this.joystickCenter.x, this.joystickCenter.y, 58);
    this.graphics.lineStyle(2, 0x9ab3a4, 0.6);
    this.graphics.strokeCircle(this.joystickCenter.x, this.joystickCenter.y, 48);
    this.graphics.fillStyle(0x7bc8a4, 0.68);
    this.graphics.fillCircle(
      this.joystickCenter.x + delta.x,
      this.joystickCenter.y + delta.y,
      19,
    );

    this.graphics.fillStyle(0x251d16, 0.84);
    this.graphics.fillCircle(this.shootCenter.x, this.shootCenter.y, 39);
    this.graphics.lineStyle(2, 0xf2a65a, 0.9);
    this.graphics.strokeCircle(this.shootCenter.x, this.shootCenter.y, 39);
    this.graphics.lineBetween(
      this.shootCenter.x - 9,
      this.shootCenter.y,
      this.shootCenter.x + 9,
      this.shootCenter.y,
    );
    this.graphics.lineBetween(
      this.shootCenter.x,
      this.shootCenter.y - 9,
      this.shootCenter.x,
      this.shootCenter.y + 9,
    );
  }

  private distance(pointer: Phaser.Input.Pointer, point: Phaser.Math.Vector2): number {
    return Phaser.Math.Distance.Between(pointer.x, pointer.y, point.x, point.y);
  }
}