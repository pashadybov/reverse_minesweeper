import { ref } from "vue";
import { io, Socket } from "socket.io-client";
import { BACKEND_URL } from "./constants";

let socketInstance: Socket | null = null;
const socket = ref<Socket | null>(null);
const isConnected = ref(false);
const error = ref<string | null>(null);

const connect = () => {
  if (socketInstance) {
    socket.value = socketInstance;
    return;
  }

  socketInstance = io(BACKEND_URL, {
    reconnectionAttempts: 5,
    timeout: 10000,
    transports: ["websocket", "polling"],
    withCredentials: true,
  });

  socketInstance.on("connect", () => {
    isConnected.value = true;
    error.value = null;
  });

  socketInstance.on("disconnect", () => {
    isConnected.value = false;
  });

  socketInstance.on("connect_error", (err: Error) => {
    error.value = "Ошибка соединения: " + err.message;
  });

  socketInstance.on("reconnect", () => {
    isConnected.value = true;
  });

  socketInstance.on("reconnect_failed", () => {
    error.value = "Не удалось переподключиться";
  });

  socket.value = socketInstance;
};

const disconnect = () => {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
    socket.value = null;
  }
};

export const useSocket = () => {
  if (!socket.value) {
    connect();
  }

  return {
    socket,
    isConnected,
    error,
    connect,
    disconnect,
  };
};
