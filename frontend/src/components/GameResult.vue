<script setup lang="ts">
import { computed } from "vue";
import type { GameOverEvent } from "../types/game.types";

type Props = {
  gameOverData: GameOverEvent;
  playerId: string;
};

const props = defineProps<Props>();
const emit = defineEmits<{
  playAgain: [];
  exitLobby: [];
}>();

const isWinner = computed(() => {
  if (props.gameOverData.winnerId === null) return null;
  return props.gameOverData.winnerId === props.playerId;
});

const myScore = computed(() => {
  return (
    props.gameOverData.players.find((p) => p.id === props.playerId)?.score ?? 0
  );
});

const opponentScore = computed(() => {
  return (
    props.gameOverData.players.find((p) => p.id !== props.playerId)?.score ?? 0
  );
});
</script>

<template>
  <div class="game-result">
    <div class="result-container">
      <h2>
        {{ isWinner === null ? "Ничья!" : isWinner ? "Победа!" : "Поражение" }}
      </h2>

      <div class="scores">
        <div>Вы: {{ myScore }}</div>
        <div>Противник: {{ opponentScore }}</div>
      </div>

      <div class="buttons">
        <button @click="emit('playAgain')">Играть ещё раз</button>
        <button class="btn-secondary" @click="emit('exitLobby')">
          Выйти в лобби
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-result {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.result-container {
  background: white;
  border: 1px solid #ddd;
  padding: 40px;
  text-align: center;
}

.result-container h2 {
  margin-bottom: 20px;
}

.scores {
  margin-bottom: 30px;
}

.scores div {
  margin: 10px 0;
  font-size: 18px;
}

.buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
}

button {
  padding: 10px 20px;
  background: #333;
  color: white;
  border: none;
  cursor: pointer;
}

button:hover {
  background: #555;
}

button.btn-secondary {
  background: #666;
}

button.btn-secondary:hover {
  background: #888;
}
</style>
