import Phaser from "phaser";
import type { Position2D } from "../entities/PlayerEntity";

export class PlaytestHud {
  private readonly positionText: Phaser.GameObjects.Text;
  private readonly shotCountText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    scene.add.text(22, 18, "CLIENT TEST RANGE", {
      color: "#f2a65a",
      fontFamily: "Bahnschrift, sans-serif",
      fontSize: "12px",
      fontStyle: "bold",
    }).setScrollFactor(0).setDepth(20);

    this.positionText = scene.add.text(22, 39, "", {
      color: "#b3c2b8",
      fontFamily: "Consolas, monospace",
      fontSize: "11px",
    }).setScrollFactor(0).setDepth(20);

    this.shotCountText = scene.add.text(scene.scale.width - 22, 22, "SHOTS 000", {
      color: "#edf1e8",
      fontFamily: "Consolas, monospace",
      fontSize: "11px",
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(20);
  }

  update(position: Position2D, shotsFired: number): void {
    this.positionText.setText(`X ${Math.round(position.x)}   Y ${Math.round(position.y)}`);
    this.shotCountText.setText(`SHOTS ${String(shotsFired).padStart(3, "0")}`);
  }
}