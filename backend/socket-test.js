import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log("connected:", socket.id);
  socket.emit("join-list", 1);
});

socket.on("list-updated", (data) => {
  console.log("list-updated:", JSON.stringify(data));
});