
import React, { useEffect, useState } from "react";
import { socket } from "./socket";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState("");
  const [newRoom, setNewRoom] = useState("");

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    socket.emit("roomMessage", { roomName: room, message });
    setMessages((prev) => [...prev, `You: ${message}`]);
    setMessage("");
  };

  // when join button pressed
  const joinRoom = () => {
    socket.emit("joinRoom", room);
    setMessages([]); // clear messages for new room
  };

  const createRoom = () => {
    if (newRoom.trim() === "") return;
    socket.emit("createRoom", newRoom);
    setNewRoom("");
  };

  useEffect(() => {
    socket.on("roomList", (roomList) => {
      setRooms(roomList);
    });

    socket.on("message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off("roomList");
      socket.off("message");
    };
  }, []);

  return (
    <div>
      <h1>Socket.io Rooms</h1>

      {/* ROOM LIST */}
      <h3>Available Rooms</h3>
      {rooms.map((r) => (
        <p key={r} style={{ cursor: "pointer" }} onClick={() => setRoom(r)}>
          👉 {r}
        </p>
      ))}

      <button onClick={joinRoom} disabled={!room}>
        Join Selected Room ({room})
      </button>

      <hr />

      {/* CREATE NEW ROOM */}
      <h3>Create Room</h3>
      <input
        value={newRoom}
        onChange={(e) => setNewRoom(e.target.value)}
        placeholder="New room name"
      />
      <button onClick={createRoom}>Create</button>

      <hr />

      {/* CHAT AREA */}
      <h2>Room: {room || "No room joined"}</h2>
      <div style={{ border: "1px solid black", height: 200, padding: 10, overflowY: "auto" }}>
        {messages.map((m, i) => (
          <p key={i}>{m}</p>
        ))}
      </div>

      {room && (
        <form onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type message..."
          />
          <button type="submit">Send</button>
        </form>
      )}
    </div>
  );
}

export default App;
