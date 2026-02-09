<script setup lang="ts">
import { useGame } from "./composables/useGame";
import GameLobby from "./components/GameLobby.vue";
import GameStatus from "./components/GameStatus.vue";
import GameBoard from "./components/GameBoard.vue";
import GameResult from "./components/GameResult.vue";
import { GameStatus as GameStatusEnum } from "./types/game.types";

const {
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
} = useGame();
</script>

<template>
  <div class="app">
    <GameLobby
      v-if="!gameId"
      :error="error"
      :loading="loading"
      @create-game="createGame"
      @join-game="joinGame"
      @clear-error="clearError"
    />

    <div v-else class="game-container">
      <GameStatus
        v-if="gameState && playerId"
        :game-id="gameId"
        :player-id="playerId"
        :my-player="myPlayer"
        :opponent-player="opponentPlayer"
        :status="gameState.status"
        :is-my-turn="isMyTurn"
        :is-connected="isConnected"
        :opponent-connected="opponentConnected"
        :connection-message="connectionMessage"
        @exit-lobby="resetGame"
      />

      <GameBoard
        v-if="
          gameState && playerId && gameState.status !== GameStatusEnum.WAITING
        "
        :game-state="gameState"
        :player-id="playerId"
        @make-move="makeMove"
      />

      <GameResult
        v-if="isGameOver && gameOverData && playerId"
        :game-over-data="gameOverData"
        :player-id="playerId"
        @play-again="resetGame"
        @exit-lobby="resetGame"
      />
    </div>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  min-height: 100vh;
}

.app {
  min-height: 100vh;
}

.game-container {
  max-width: 800px;
  margin: 0 auto;
}
</style>
