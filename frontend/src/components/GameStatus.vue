<script setup lang="ts">
import { ref } from "vue";
import { GameStatus as GameStatusEnum, type Player } from "../types/game.types";

type Props = {
  gameId: string;
  playerId: string;
  myPlayer: Player | undefined;
  opponentPlayer: Player | undefined;
  status: GameStatusEnum;
  isMyTurn: boolean;
  isConnected: boolean;
  opponentConnected: boolean;
  connectionMessage: string | null;
};

defineProps<Props>();

const emit = defineEmits<{
  exitLobby: [];
}>();

const copied = ref(false);

const copyGameId = async (gameId: string) => {
  try {
    await navigator.clipboard.writeText(gameId);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (err) {
    console.error("Failed to copy:", err);
  }
};
</script>

<template>
  <div class="game-status">
    <div class="header">
      <h3
        class="game-id"
        @click="copyGameId(gameId)"
        :title="copied ? 'Скопировано!' : 'Нажмите чтобы скопировать'"
      >
        id игры: {{ gameId }}
        <span v-if="copied" class="copied-badge">Скопировано!</span>
      </h3>
      <button class="btn-exit" @click="emit('exitLobby')">Выйти в лобби</button>
    </div>

    <div class="players">
      <div class="player">
        <div>Вы</div>
        <div>Очки: {{ myPlayer?.score ?? 0 }}</div>
        <div v-if="isMyTurn && status === GameStatusEnum.IN_PROGRESS">
          Ваш ход
        </div>
      </div>

      <div class="player">
        <div>Противник</div>
        <div>Очки: {{ opponentPlayer?.score ?? 0 }}</div>
        <div v-if="!isMyTurn && status === GameStatusEnum.IN_PROGRESS">
          Ход противника
        </div>
        <div class="opponent-status" :class="{ connected: opponentConnected }">
          {{ opponentConnected ? "Онлайн" : "Не в игре" }}
        </div>
      </div>
    </div>

    <div v-if="status === GameStatusEnum.WAITING">Ожидание противника</div>
    <div v-if="status === GameStatusEnum.FINISHED">Игра завершена</div>

    <div v-if="connectionMessage" class="connection-message">
      {{ connectionMessage }}
    </div>
  </div>
</template>

<style scoped>
.game-status {
  border: 1px solid #ccc;
  padding: 20px;
  margin-bottom: 20px;
}

.header {
  margin-bottom: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h3 {
  margin: 0;
}

.game-id {
  cursor: pointer;
  user-select: none;
  position: relative;
}

.game-id:hover {
  color: #555;
}

.copied-badge {
  font-size: 12px;
  color: green;
  margin-left: 10px;
  font-weight: normal;
}

.btn-exit {
  padding: 8px 16px;
  background: #666;
  color: white;
  border: none;
  cursor: pointer;
}

.btn-exit:hover {
  background: #888;
}

.players {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.player {
  flex: 1;
  border: 1px solid #ddd;
  padding: 10px;
}

.opponent-status {
  margin-top: 8px;
  font-size: 12px;
}

.opponent-status.connected {
  color: green;
  font-weight: bold;
}

.connection-message {
  margin-top: 15px;
  padding: 10px;
  font-size: 14px;
}
</style>
