<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import Phaser from "phaser";
import { PlaytestScene } from "./game/scenes/PlaytestScene";

const gameElement = ref<HTMLDivElement | null>(null);
let game: Phaser.Game | undefined;

onMounted(() => {
  game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: gameElement.value ?? undefined,
    width: 960,
    height: 540,
    backgroundColor: "#14211d",
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: "arcade",
      arcade: { debug: false },
    },
    scene: [PlaytestScene],
  });
});

onBeforeUnmount(() => game?.destroy(true));
</script>

<template>
  <main class="playtest-screen">
    <header class="playtest-bar">
      <a class="playtest-back" href="/" aria-label="Back to room lobby" title="Back to lobby">←</a>
      <div class="playtest-title">
        <span class="playtest-mark">D</span>
        <span>CLIENT PLAYTEST</span>
      </div>
      <span class="playtest-mode"><span></span> LOCAL ONLY</span>
    </header>
    <div ref="gameElement" class="playtest-mount" aria-label="Client gameplay test arena"></div>
  </main>
</template>