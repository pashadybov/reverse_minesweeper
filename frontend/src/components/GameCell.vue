<script setup lang="ts">
import { computed } from "vue";
import type { Cell } from "../types/game.types";
import IconMdiDiamond from "~icons/mdi/diamond";

type Props = {
  cell: Cell;
  x: number;
  y: number;
  disabled?: boolean;
};

const props = defineProps<Props>();
const emit = defineEmits<{
  click: [x: number, y: number];
}>();

const cellClass = computed(() => {
  if (!props.cell.revealed) {
    return "cell-hidden";
  }
  if (props.cell.isDiamond) {
    return "cell-diamond";
  }
  return "cell-revealed";
});

const handleClick = () => {
  if (!props.disabled && !props.cell.revealed) {
    emit("click", props.x, props.y);
  }
};
</script>

<template>
  <div class="game-cell" :class="cellClass" @click="handleClick">
    <IconMdiDiamond
      v-if="cell.revealed && cell.isDiamond"
      class="diamond-icon"
    />
    <span
      v-else-if="cell.revealed && cell.neighborDiamonds > 0"
      class="cell-content"
      :data-value="cell.neighborDiamonds"
    >
      {{ cell.neighborDiamonds }}
    </span>
    <span
      v-else-if="
        cell.revealed && !cell.isDiamond && cell.neighborDiamonds === 0
      "
      class="cell-empty"
    >
      X
    </span>
  </div>
</template>

<style scoped>
.game-cell {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ddd;
  font-size: 19px;
  font-weight: bold;
  cursor: pointer;
  user-select: none;
  background: rgb(255, 255, 255);
}

.cell-hidden {
  background: rgb(255, 255, 255);
}

.cell-revealed {
  background: #fff;
  cursor: default;
}

.cell-diamond {
  background: rgb(255, 217, 0);
}

.diamond-icon {
  width: 29px;
  height: 29px;
  color: #333;
}

.cell-content {
  display: block;
}

.cell-empty {
  display: block;
  color: #999;
  font-size: 24px;
}
</style>
