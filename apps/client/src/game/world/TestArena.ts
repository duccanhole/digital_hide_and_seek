import Phaser from "phaser";
import { ObstacleEntity } from "../entities/ObstacleEntity";
import { PLAYTEST_ARENA, PLAYTEST_OBSTACLES, PLAYTEST_TARGET_MARKERS } from "../playtestConfig";

export class TestArena {
  readonly obstacles: ObstacleEntity[];

  constructor(private readonly scene: Phaser.Scene) {
    this.drawFloor();
    this.drawTargetMarkers();
    this.obstacles = PLAYTEST_OBSTACLES.map(
      (spec) => new ObstacleEntity(scene, spec),
    );
  }

  addCollisionWith(gameObject: Phaser.GameObjects.GameObject): void {
    for (const obstacle of this.obstacles) {
      this.scene.physics.add.collider(gameObject, obstacle.gameObject);
    }
  }

  private drawFloor(): void {
    const floor = this.scene.add.graphics();
    floor.fillStyle(0x172722, 1);
    floor.fillRect(0, 0, PLAYTEST_ARENA.width, PLAYTEST_ARENA.height);
    floor.lineStyle(1, 0x294138, 0.42);
    for (let x = 0; x <= PLAYTEST_ARENA.width; x += PLAYTEST_ARENA.gridSize) {
      floor.lineBetween(x, 0, x, PLAYTEST_ARENA.height);
    }
    for (let y = 0; y <= PLAYTEST_ARENA.height; y += PLAYTEST_ARENA.gridSize) {
      floor.lineBetween(0, y, PLAYTEST_ARENA.width, y);
    }
    floor.lineStyle(3, 0x496353, 0.75);
    floor.strokeRect(12, 12, PLAYTEST_ARENA.width - 24, PLAYTEST_ARENA.height - 24);
  }

  private drawTargetMarkers(): void {
    for (const target of PLAYTEST_TARGET_MARKERS) {
      const marker = this.scene.add.graphics();
      marker.lineStyle(2, target.color, 0.72);
      marker.strokeCircle(target.x, target.y, 22);
      marker.lineBetween(target.x - 31, target.y, target.x + 31, target.y);
      marker.lineBetween(target.x, target.y - 31, target.x, target.y + 31);
    }
  }
}