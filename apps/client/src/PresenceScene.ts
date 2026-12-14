import Phaser from "phaser";
import type { PlayerSummary } from "@digital-hide-and-seek/shared";

const palette = [0xf2a65a, 0x7bc8a4, 0xed6a5a, 0x9db4c0];

export class PresenceScene extends Phaser.Scene {
  private players: PlayerSummary[] = [];
  private marks?: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.Text[] = [];

  constructor() {
    super("PresenceScene");
  }

  create(): void {
    this.marks = this.add.graphics();
    this.redraw();
  }

  setPlayers(players: PlayerSummary[]): void {
    this.players = players;
    this.redraw();
  }

  private redraw(): void {
    if (!this.marks) return;

    this.marks.clear();
    this.labels.forEach((label) => label.destroy());
    this.labels = [];

    const centerX = this.scale.width / 2;
    const centerY = this.scale.height / 2;
    const radius = Math.min(this.scale.width * 0.31, this.scale.height * 0.32);
    this.marks.lineStyle(1, 0x456259, 0.8);
    this.marks.strokeCircle(centerX, centerY, radius);
    this.marks.lineStyle(1, 0x456259, 0.35);
    this.marks.lineBetween(centerX - radius - 18, centerY, centerX + radius + 18, centerY);
    this.marks.lineBetween(centerX, centerY - radius - 18, centerX, centerY + radius + 18);

    this.players.forEach((player, index) => {
      const angle = (Math.PI * 2 * index) / Math.max(this.players.length, 1) - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      const color = palette[index % palette.length];

      this.marks?.fillStyle(color, 0.16);
      this.marks?.fillCircle(x, y, 23);
      this.marks?.fillStyle(color, 1);
      this.marks?.fillCircle(x, y, 7);

      const label = this.add.text(x, y + 18, player.name, {
        color: "#edf1e8",
        fontFamily: "Bahnschrift, sans-serif",
        fontSize: "14px",
      }).setOrigin(0.5, 0);
      this.labels.push(label);
    });
  }
}