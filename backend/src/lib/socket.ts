import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { z } from "zod";

const listIdSchema = z.number().int();

let io: Server | null = null;

export function initSocket(httpServer: HttpServer) {
  io = new Server(httpServer, { cors: { origin: "*" } });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("join-list", (listId: unknown) => {
      const parsed = listIdSchema.safeParse(listId);
      if (!parsed.success) return;
      socket.join(`list:${parsed.data}`);
    });

    socket.on("leave-list", (listId: unknown) => {
      const parsed = listIdSchema.safeParse(listId);
      if (!parsed.success) return;
      socket.leave(`list:${parsed.data}`);
    });
  });

  return io;
}

export function getIO() {
  if (!io) {
    throw new Error("Socket.io is not initialized");
  }
  return io;
}