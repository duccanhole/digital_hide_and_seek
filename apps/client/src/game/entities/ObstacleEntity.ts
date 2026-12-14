import Phaser from "phaser";
import type { RectangleSpec } from "../playtestConfig";

export class ObstacleEntity {
  readonly gameObject: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, spec: RectangleSpec) {
    this.gameObject = scene.add.rectangle(
      spec.x,
      spec.y,
      spec.width,
      spec.height,
      0x40584b,
    ).setStrokeStyle(2, 0x6b806e, 0.82);
    scene.physics.add.existing(this.gameObject, true);
  }
}