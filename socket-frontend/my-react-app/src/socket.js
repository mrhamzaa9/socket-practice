// socket.js is make to share the instance all
import { io } from "socket.io-client";

export const socket = io("http://localhost:9000");
