import { ref, computed, watch } from "vue";
import { useSocket } from "./useSocket";
import {
  type GameState,
  type GameCreatedEvent,
  type GameJoinedEvent,
  type GameOverEvent,
  type ErrorEvent,
  type Player,
  type PlayerConnectedEvent,
  type PlayerDisconnectedEvent,
} from "../types/game.types";
import { BACKEND_URL } from "./constants";

export const useGame = () => {
  const { socket, isConnected } = useSocket();

  const gameState = ref<GameState | null>(null);
  const gameId = ref<string | null>(null);
  const playerId = ref<string | null>(null);
  const error = ref<string | null>(null);
  const isGameOver = ref(false);
  const gameOverData = ref<GameOverEvent | null>(null);
  const connectionMessage = ref<string | null>(null);
  const loading = ref(false);
  let connectionMessageTimeout: ReturnType<typeof setTimeout> | null = null;

  const isMyTurn = computed(() => {
    return gameState.value?.currentPlayerId === playerId.value;
  });

  const myPlayer = computed((): Player | undefined => {
    return gameState.value?.players.find(
      (player: Player) => player.id === playerId.value
    );
  });

  const opponentPlayer = computed((): Player | undefined => {
    return gameState.value?.players.find(
      (player: Player) => player.id !== playerId.value
    );
  });

  const opponentConnected = computed(() => {
    return gameState.value?.players.length === 2;
  });

  const createGame = async (fieldSize: number, minesCount: number) => {
    if (!socket.value) {
      error.value = "Нет соединения с сервером";
      return;
    }

    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${BACKEND_URL}/games`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fieldSize, minesCount }),
      });

      if (!response.ok) {
        throw new Error("Не удалось создать игру");
      }

      const data = await response.json();
      gameId.value = data.gameId;
      playerId.value = data.playerId;

      socket.value.emit("joinGame", {
        gameId: data.gameId,
        playerId: data.playerId,
      });
    } catch (err: any) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  const joinGame = async (targetGameId: string) => {
    if (!socket.value) {
      error.value = "Нет соединения с сервером";
      return;
    }

    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${BACKEND_URL}/games/${targetGameId}`);

      if (!response.ok) {
        loading.value = false;
        error.value = "Игра с таким ID не найдена";
        return;
      }

      socket.value.emit("joinGame", { gameId: targetGameId });
    } catch (err: any) {
      error.value = "Не удалось подключиться к игре";
      loading.value = false;
    }
  };

  const makeMove = (x: number, y: number) => {
    if (!socket.value || !gameId.value) {
      error.value = "Ошибка соединения";
      return;
    }
    socket.value.emit("makeMove", { gameId: gameId.value, x, y });
  };

  const resetGame = () => {
    if (socket.value && gameId.value) {
      socket.value.emit("leaveGame", { gameId: gameId.value });
      socket.value.disconnect();
      socket.value.connect();
    }

    gameState.value = null;
    gameId.value = null;
    playerId.value = null;
    error.value = null;
    isGameOver.value = false;
    gameOverData.value = null;
    connectionMessage.value = null;
    loading.value = false;

    if (connectionMessageTimeout) {
      clearTimeout(connectionMessageTimeout);
      connectionMessageTimeout = null;
    }
  };

  const clearError = () => {
    error.value = null;
  };

  watch(
    socket,
    (newSocket, oldSocket) => {
      if (oldSocket) {
        oldSocket.off("gameCreated");
        oldSocket.off("gameJoined");
        oldSocket.off("gameState");
        oldSocket.off("gameOver");
        oldSocket.off("error");
        oldSocket.off("playerConnected");
        oldSocket.off("playerDisconnected");
      }

      if (!newSocket) return;

      const onGameCreated = (data: GameCreatedEvent) => {
        gameId.value = data.gameId;
        playerId.value = data.playerId;
        error.value = null;
      };

      const onGameJoined = (data: GameJoinedEvent) => {
        gameId.value = data.gameId;
        playerId.value = data.playerId;
        error.value = null;
        loading.value = false;
      };

      const onGameState = (state: GameState) => {
        gameState.value = state;
      };

      const onGameOver = (data: GameOverEvent) => {
        isGameOver.value = true;
        gameOverData.value = data;
      };

      const onError = (data: ErrorEvent) => {
        error.value = data.message;
      };

      const onPlayerConnected = (data: PlayerConnectedEvent) => {
        if (data.playerId !== playerId.value) {
          if (connectionMessageTimeout) {
            clearTimeout(connectionMessageTimeout);
          }
          connectionMessage.value = "Противник подключился";
          connectionMessageTimeout = setTimeout(() => {
            connectionMessage.value = null;
            connectionMessageTimeout = null;
          }, 3000);
        }
      };

      const onPlayerDisconnected = (data: PlayerDisconnectedEvent) => {
        if (data.playerId !== playerId.value) {
          if (connectionMessageTimeout) {
            clearTimeout(connectionMessageTimeout);
            connectionMessageTimeout = null;
          }
          connectionMessage.value = "Противник отключился";
        }
      };

      newSocket.on("gameCreated", onGameCreated);
      newSocket.on("gameJoined", onGameJoined);
      newSocket.on("gameState", onGameState);
      newSocket.on("gameOver", onGameOver);
      newSocket.on("error", onError);
      newSocket.on("playerConnected", onPlayerConnected);
      newSocket.on("playerDisconnected", onPlayerDisconnected);
    },
    { immediate: true }
  );

  return {
    gameState,
    gameId,
    playerId,
    error,
    isConnected,
    isGameOver,
    gameOverData,
    isMyTurn,
    myPlayer,
    opponentPlayer,
    opponentConnected,
    connectionMessage,
    loading,
    createGame,
    joinGame,
    makeMove,
    resetGame,
    clearError,
  };
};
