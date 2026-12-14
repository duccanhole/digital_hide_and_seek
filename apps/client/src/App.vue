<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { io, type Socket } from "socket.io-client";
import type {
  ClientToServerEvents,
  PlayerSummary,
  ServerToClientEvents,
} from "@digital-hide-and-seek/shared";
import Phaser from "phaser";
import { PresenceScene } from "./PresenceScene";

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
  import.meta.env.VITE_SERVER_URL ?? "http://localhost:3000",
  { autoConnect: false },
);

const playerName = ref("");
const roomCode = ref(new URLSearchParams(window.location.search).get("room") ?? "");
const roomId = ref("");
const playerId = ref("");
const players = ref<PlayerSummary[]>([]);
const connected = ref(false);
const hasConnected = ref(false);
const errorMessage = ref("");
const canvasElement = ref<HTMLDivElement | null>(null);
const inviteLink = computed(() => {
  if (!roomId.value) return "";
  const invite = new URL(window.location.href);
  invite.searchParams.set("room", roomId.value);
  return invite.toString();
});

let game: Phaser.Game | undefined;
let presenceScene: PresenceScene | undefined;

function joinRoom(code: string): void {
  socket.emit("room:join", { roomId: code, playerName: playerName.value });
}

function createRoom(): void {
  errorMessage.value = "";
  socket.emit("room:create", { playerName: playerName.value });
}

function submitJoin(): void {
  errorMessage.value = "";
  joinRoom(roomCode.value);
}

async function copyInvite(): Promise<void> {
  try {
    await navigator.clipboard.writeText(inviteLink.value);
  } catch {
    errorMessage.value = "Could not copy the invite link. Select and copy it instead.";
  }
}

function leaveRoom(): void {
  socket.emit("room:leave");
}

watch(players, (value) => presenceScene?.setPlayers(value), { deep: true });

onMounted(() => {
  presenceScene = new PresenceScene();
  game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: canvasElement.value ?? undefined,
    width: 720,
    height: 420,
    backgroundColor: "#15221e",
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [presenceScene],
  });

  socket.on("connect", () => {
    connected.value = true;
    if (hasConnected.value && roomId.value) joinRoom(roomId.value);
    hasConnected.value = true;
  });
  socket.on("disconnect", () => {
    connected.value = false;
  });
  socket.on("room:joined", (room) => {
    roomId.value = room.roomId;
    roomCode.value = room.roomId;
    playerId.value = room.playerId;
    players.value = room.players;
    errorMessage.value = "";
  });
  socket.on("room:players", ({ players: nextPlayers }) => {
    players.value = nextPlayers;
  });
  socket.on("room:left", () => {
    roomId.value = "";
    playerId.value = "";
    players.value = [];
  });
  socket.on("room:error", ({ message }) => {
    errorMessage.value = message;
  });
  socket.connect();
});

onBeforeUnmount(() => {
  socket.disconnect();
  game?.destroy(true);
});
</script>

<template>
  <main class="shell">
    <header class="topbar">
      <a class="wordmark" href="/" aria-label="Digital Hide and Seek home">
        <span class="wordmark-icon" aria-hidden="true">D</span>
        <span>HIDE<span class="wordmark-amp">&amp;</span>SEEK</span>
      </a>
      <div class="topbar-actions">
        <a class="playtest-link" href="/playtest">Client playtest <span aria-hidden="true">↗</span></a>
        <div class="connection" :class="{ online: connected }">
          <span class="connection-dot" aria-hidden="true"></span>
          {{ connected ? "Server connected" : "Connecting to server" }}
        </div>
      </div>
    </header>

    <section v-if="!roomId" class="entry-layout">
      <div class="intro">
        <p class="eyebrow">A small game of nerves</p>
        <h1>Find your<br /><span>people.</span></h1>
        <p class="intro-copy">Make a room, bring your friends, and let the hiding begin.</p>
        <div class="room-preview" aria-hidden="true">
          <div class="preview-orbit orbit-one"></div>
          <div class="preview-orbit orbit-two"></div>
          <div class="preview-marker marker-one"></div>
          <div class="preview-marker marker-two"></div>
          <div class="preview-marker marker-three"></div>
          <span class="preview-crosshair">+</span>
        </div>
      </div>

      <form class="join-panel" @submit.prevent="submitJoin">
        <div class="panel-heading">
          <p class="eyebrow">The waiting room</p>
          <h2>Get together</h2>
        </div>
        <label class="field-label" for="player-name">Your name</label>
        <input
          id="player-name"
          v-model="playerName"
          maxlength="20"
          autocomplete="nickname"
          placeholder="What should we call you?"
          required
        />
        <button class="primary-button" type="button" :disabled="!connected" @click="createRoom">
          Create a room <span aria-hidden="true">↗</span>
        </button>
        <div class="divider"><span>or join a friend</span></div>
        <label class="field-label" for="room-code">Room code</label>
        <div class="join-row">
          <input
            id="room-code"
            v-model="roomCode"
            maxlength="6"
            autocapitalize="characters"
            placeholder="ABC123"
          />
          <button class="join-button" type="submit" :disabled="!connected">Join</button>
        </div>
        <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
        <p v-else class="footnote">Rooms hold up to four players.</p>
      </form>
    </section>

    <section v-else class="room-layout">
      <div class="room-heading">
        <div>
          <p class="eyebrow">Waiting room</p>
          <h1>Room <span>{{ roomId }}</span></h1>
        </div>
        <button class="leave-button" type="button" @click="leaveRoom">Leave room</button>
      </div>

      <div class="room-content">
        <div class="stage-panel">
          <div class="stage-topline">
            <span>Players present</span>
            <span class="player-count">{{ players.length }} / 4</span>
          </div>
          <div ref="canvasElement" class="presence-canvas" aria-label="Players in the room"></div>
          <p v-if="!connected" class="reconnecting" role="status">Connection lost. Rejoining room…</p>
          <p v-else class="stage-caption">Your group is together. The game starts in a later build.</p>
        </div>

        <aside class="room-aside">
          <div class="roster-heading">
            <h2>Here now</h2>
            <span>{{ players.length }} players</span>
          </div>
          <ul class="roster">
            <li v-for="(player, index) in players" :key="player.id" class="roster-player">
              <span class="player-swatch" :class="`swatch-${index % 4}`"></span>
              <span class="roster-name">{{ player.name }}</span>
              <span v-if="player.id === playerId" class="you-label">YOU</span>
            </li>
          </ul>
          <div class="invite-block">
            <label class="field-label" for="invite-link">Invite link</label>
            <div class="invite-row">
              <input id="invite-link" :value="inviteLink" readonly />
              <button class="join-button" type="button" @click="copyInvite">Copy</button>
            </div>
            <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
            <p v-else class="footnote">Share this link to bring everyone in.</p>
          </div>
        </aside>
      </div>
    </section>
    <footer class="footer"><span>FIELD NOTES 01</span><span>THE SEARCH IS NOT YET UNDERWAY</span></footer>
  </main>
</template>