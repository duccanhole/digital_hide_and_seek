import Phaser from "phaser";
import { PlayerEntity } from "../entities/PlayerEntity";
import { PlaytestInput } from "../input/PlaytestInput";
import { PLAYTEST_ARENA, PLAYTEST_PLAYER } from "../playtestConfig";
import { PlaytestHud } from "../ui/PlaytestHud";
import { TestArena } from "../world/TestArena";

export class PlaytestScene extends Phaser.Scene {
  private player!: PlayerEntity;
  private controls!: PlaytestInput;
  private hud!: PlaytestHud;
  private shotsFired = 0;

  constructor() {
    super("PlaytestScene");
  }

  create(): void {
    this.physics.world.setBounds(0, 0, PLAYTEST_ARENA.width, PLAYTEST_ARENA.height);
    const arena = new TestArena(this);
    this.player = new PlayerEntity(
      this,
      PLAYTEST_PLAYER.spawn,
      PLAYTEST_PLAYER.radius,
      0x7bc8a4,
    );
    arena.addCollisionWith(this.player.gameObject);

    this.controls = new PlaytestInput(this, () => this.player.position);
    this.hud = new PlaytestHud(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.controls.destroy());

    this.cameras.main.setBounds(0, 0, PLAYTEST_ARENA.width, PLAYTEST_ARENA.height);
    this.cameras.main.startFollow(this.player.gameObject, true, 0.12, 0.12);
    this.cameras.main.setZoom(1.15);
  }

  update(): void {
    const input = this.controls.sample();
    this.player.body.setVelocity(
      input.moveX * PLAYTEST_PLAYER.localMoveSpeed,
      input.moveY * PLAYTEST_PLAYER.localMoveSpeed,
    );
    this.player.setFacing({ x: input.aimX, y: input.aimY });
    this.player.renderAim();

    if (input.shootPressed) {
      this.shotsFired += 1;
      this.player.showShotTracer(PLAYTEST_PLAYER.tracerLength);
    }

    this.hud.update(this.player.position, this.shotsFired);
  }
}