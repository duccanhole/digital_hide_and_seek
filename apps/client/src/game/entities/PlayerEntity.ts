import Phaser from "phaser";

export interface Position2D {
  x: number;
  y: number;
}

export class PlayerEntity {
  readonly gameObject: Phaser.GameObjects.Arc;
  readonly body: Phaser.Physics.Arcade.Body;
  private readonly aimIndicator: Phaser.GameObjects.Graphics;
  private readonly facing = new Phaser.Math.Vector2(1, 0);

  constructor(
    private readonly scene: Phaser.Scene,
    spawn: Position2D,
    radius: number,
    color: number,
  ) {
    this.gameObject = scene.add.circle(spawn.x, spawn.y, radius, color)
      .setStrokeStyle(3, 0xd7f0dd);
    scene.physics.add.existing(this.gameObject);
    this.body = this.gameObject.body as Phaser.Physics.Arcade.Body;
    this.body.setCircle(radius - 2);
    this.body.setCollideWorldBounds(true);
    this.aimIndicator = scene.add.graphics().setDepth(5);
  }

  get position(): Position2D {
    return { x: this.gameObject.x, y: this.gameObject.y };
  }

  setPosition(position: Position2D): void {
    this.body.reset(position.x, position.y);
  }

  setFacing(direction: Position2D): void {
    const nextFacing = new Phaser.Math.Vector2(direction.x, direction.y);
    if (nextFacing.lengthSq() === 0) return;
    this.facing.copy(nextFacing.normalize());
  }

  renderAim(): void {
    this.aimIndicator.clear();
    this.aimIndicator.lineStyle(2, 0xf2a65a, 0.9);
    this.aimIndicator.lineBetween(
      this.gameObject.x,
      this.gameObject.y,
      this.gameObject.x + this.facing.x * 32,
      this.gameObject.y + this.facing.y * 32,
    );
  }

  showShotTracer(length: number): void {
    const tracer = this.scene.add.graphics().setDepth(4);
    tracer.lineStyle(2, 0xf2a65a, 0.9);
    tracer.lineBetween(
      this.gameObject.x,
      this.gameObject.y,
      this.gameObject.x + this.facing.x * length,
      this.gameObject.y + this.facing.y * length,
    );
    this.scene.time.delayedCall(110, () => tracer.destroy());
  }
}