const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});
  

// ROOM LIST
let rooms = ["general", "games", "coding"]; // default rooms
 

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // when new client connects → send all rooms list
  socket.emit("roomList", rooms);

  // create new room
  socket.on("createRoom", (roomName) => {
    if (!rooms.includes(roomName)) {
      rooms.push(roomName);
      io.emit("roomList", rooms); // update for all clients
      console.log("Room created:", roomName);
    }
  });

  // join room
  socket.on("joinRoom", (roomName) => {
    socket.join(roomName);
    socket.emit("message", `You joined ${roomName}`);
    socket.to(roomName).emit("message", `${socket.id} joined ${roomName}`);
  });

  // send msg to room
  socket.on("roomMessage", ({ roomName, message }) => {
    socket.to(roomName).emit("message", message);
  });
  // send msg private with other clients in the room
  socket.on("privateMessage", ({ roomName, message, recipientId }) => {
    socket.to(roomName).to(recipientId).emit("message", message);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

server.listen(9000, () => console.log("Server running on port 9000"));
