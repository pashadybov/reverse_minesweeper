<script setup lang="ts">
import { computed } from "vue";
import type { GameState } from "../types/game.types";
import GameCell from "./GameCell.vue";

const props = defineProps<{
  gameState: GameState;
  playerId: string;
}>();

const emit = defineEmits<{
  makeMove: [x: number, y: number];
}>();

const isMyTurn = computed(() => {
  return props.gameState.currentPlayerId === props.playerId;
});

const onCellClick = (x: number, y: number) => {
  if (isMyTurn.value) {
    emit("makeMove", x, y);
  }
};
</script>

<template>
  <div class="game-board">
    <div
      class="grid"
      :style="{
        gridTemplateColumns: `repeat(${gameState.fieldSize}, 1fr)`,
      }"
    >
      <div v-for="(row, x) in gameState.field" :key="x" class="row">
        <GameCell
          v-for="(cell, y) in row"
          :key="`${x}-${y}`"
          :cell="cell"
          :x="x"
          :y="y"
          :disabled="!isMyTurn"
          @click="onCellClick"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-board {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.grid {
  display: grid;
  gap: 1px;
  background: #ccc;
  padding: 1px;
  border-radius: 1px;
}

.row {
  display: contents;
}
</style>
