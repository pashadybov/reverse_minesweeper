<script setup lang="ts">
import { ref, watch } from "vue";

const props = defineProps<{
  error?: string | null;
  loading?: boolean;
}>();

const emit = defineEmits<{
  createGame: [fieldSize: number, minesCount: number];
  joinGame: [gameId: string];
  clearError: [];
}>();

const mode = ref<"create" | "join">("create");
const fieldSize = ref(5);
const minesCount = ref(5);
const joinGameId = ref("");

const maxMines = () => {
  return Math.floor((fieldSize.value * fieldSize.value) / 2);
};

watch(fieldSize, () => {
  const max = maxMines();

  if (minesCount.value > max) {
    minesCount.value = max % 2 === 0 ? max - 1 : max;
  }
});

const handleCreateGame = () => {
  emit("createGame", fieldSize.value, minesCount.value);
};

const handleJoinGame = () => {
  if (joinGameId.value.trim()) {
    emit("joinGame", joinGameId.value.trim());
  }
};

watch(joinGameId, () => {
  if (props.error) {
    emit("clearError");
  }
});

watch(mode, () => {
  emit("clearError");
  joinGameId.value = "";
});
</script>

<template>
  <div class="game-lobby">
    <div class="mode-selector">
      <button :class="{ active: mode === 'create' }" @click="mode = 'create'">
        Создать игру
      </button>
      <button :class="{ active: mode === 'join' }" @click="mode = 'join'">
        Присоединиться
      </button>
    </div>

    <div v-if="mode === 'create'" class="create-form">
      <div class="form-group">
        <label for="fieldSize"
          >Размер поля {{ fieldSize }}x{{ fieldSize }}</label
        >
        <input
          id="fieldSize"
          v-model.number="fieldSize"
          type="range"
          min="3"
          max="6"
        />
      </div>

      <div class="form-group">
        <label for="minesCount">Количество алмазов {{ minesCount }}</label>
        <input
          id="minesCount"
          v-model.number="minesCount"
          type="range"
          min="1"
          step="2"
          :max="maxMines()"
        />
        <div v-if="minesCount % 2 === 0" class="error-text">
          Количество алмазов должно быть нечетным
        </div>
      </div>

      <div v-if="error && mode === 'create'" class="error-text">
        {{ error }}
      </div>

      <button
        class="btn-primary"
        :disabled="minesCount % 2 === 0 || loading"
        @click="handleCreateGame"
      >
        {{ loading ? "Создание" : "Создать игру" }}
      </button>
    </div>

    <div v-else class="join-form">
      <div class="form-group">
        <label for="gameId">id игры</label>
        <input
          id="gameId"
          v-model="joinGameId"
          type="text"
          placeholder="Введите id игры"
        />
        <div v-if="error && mode === 'join'" class="error-text">
          {{ error }}
        </div>
      </div>

      <button
        class="btn-primary"
        :disabled="!joinGameId.trim() || loading"
        @click="handleJoinGame"
      >
        {{ loading ? "Подключение" : "Присоединиться" }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.game-lobby {
  max-width: 500px;
  margin: 50px auto;
  padding: 30px;
  background: white;
  border: 1px solid #ddd;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 24px;
}

.title-icon {
  width: 24px;
  height: 24px;
  color: #333;
}

.mode-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.mode-selector button {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  font-size: 16px;
}

.mode-selector button.active {
  background: #333;
  color: white;
  border-color: #333;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
}

.form-group input[type="range"] {
  width: 100%;
}

.form-group input[type="text"] {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  font-size: 16px;
}

.btn-primary {
  width: 100%;
  padding: 12px;
  background: #333;
  color: white;
  border: none;
  font-size: 16px;
  cursor: pointer;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error-text {
  color: rgb(255, 0, 0);
  font-size: 16px;
  margin-top: 4px;
}
</style>
