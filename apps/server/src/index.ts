import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { Server } from "socket.io";
import {
  MAX_PLAYERS_PER_ROOM,
  readPlayerName,
  readRoomId,
  type ClientToServerEvents,
  type PlayerSummary,
  type ServerToClientEvents,
} from "@digital-hide-and-seek/shared";

interface RoomPlayer extends PlayerSummary {}

const port = Number(process.env.PORT ?? 3000);
const allowedOrigins = (process.env.CLIENT_ORIGIN ?? "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim());

const httpServer = createServer();
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: allowedOrigins },
});

const rooms = new Map<string, Map<string, RoomPlayer>>();
const playerRooms = new Map<string, string>();

function makeRoomId(): string {
  let roomId = randomBytes(3).toString("hex").toUpperCase();
  while (rooms.has(roomId)) {
    roomId = randomBytes(3).toString("hex").toUpperCase();
  }
  return roomId;
}

function playersIn(room: Map<string, RoomPlayer>): PlayerSummary[] {
  return Array.from(room.values(), ({ id, name }) => ({ id, name }));
}

function removePlayer(socketId: string): string | null {
  const roomId = playerRooms.get(socketId);
  if (!roomId) return null;

  playerRooms.delete(socketId);
  const room = rooms.get(roomId);
  if (!room) return roomId;

  room.delete(socketId);
  if (room.size === 0) {
    rooms.delete(roomId);
  } else {
    io.to(roomId).emit("room:players", { players: playersIn(room) });
  }

  return roomId;
}

function invalidPayload(socketId: string): void {
  io.to(socketId).emit("room:error", { message: "Enter a name between 1 and 20 characters." });
}

io.on("connection", (socket) => {
  socket.on("room:create", async (payload) => {
    const playerName = readPlayerName(payload?.playerName);
    if (!playerName) {
      invalidPayload(socket.id);
      return;
    }
    if (playerRooms.has(socket.id)) {
      socket.emit("room:error", { message: "Leave your current room before creating another." });
      return;
    }

    const roomId = makeRoomId();
    const room = new Map<string, RoomPlayer>();
    room.set(socket.id, { id: socket.id, name: playerName });
    rooms.set(roomId, room);
    playerRooms.set(socket.id, roomId);
    await socket.join(roomId);

    socket.emit("room:joined", {
      roomId,
      playerId: socket.id,
      players: playersIn(room),
    });
  });

  socket.on("room:join", async (payload) => {
    const playerName = readPlayerName(payload?.playerName);
    const roomId = readRoomId(payload?.roomId);
    if (!playerName) {
      invalidPayload(socket.id);
      return;
    }
    if (!roomId) {
      socket.emit("room:error", { message: "That room code is not valid." });
      return;
    }

    const room = rooms.get(roomId);
    if (!room) {
      socket.emit("room:error", { message: "That room does not exist." });
      return;
    }
    if (room.size >= MAX_PLAYERS_PER_ROOM) {
      socket.emit("room:error", { message: "That room is full." });
      return;
    }
    if (playerRooms.has(socket.id)) {
      socket.emit("room:error", { message: "Leave your current room before joining another." });
      return;
    }

    const player = { id: socket.id, name: playerName };
    room.set(socket.id, player);
    playerRooms.set(socket.id, roomId);
    await socket.join(roomId);

    socket.emit("room:joined", {
      roomId,
      playerId: socket.id,
      players: playersIn(room),
    });
    io.to(roomId).emit("room:players", { players: playersIn(room) });
  });

  socket.on("room:leave", async () => {
    const roomId = removePlayer(socket.id);
    if (roomId) await socket.leave(roomId);
    socket.emit("room:left");
  });

  socket.on("disconnect", () => {
    removePlayer(socket.id);
  });
});

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`Game server listening on http://localhost:${port}`);
});