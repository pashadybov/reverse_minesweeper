import { randomUUID } from 'crypto';
import { GameStatus } from '../enums/game-status.enum';
import { Cell } from './cell.entity';
import { Player } from './player.entity';

export class Game {
  id: string;
  field: Cell[][];
  fieldSize: number;
  players: Player[];
  status: GameStatus;
  currentPlayerIndex: number;
  winnerId: string | null;
  createdAt: Date;
  totalDiamonds: number = 0;
  revealedDiamonds: number = 0;

  private playerMap = new Map<string, Player>();

  constructor(fieldSize: number) {
    this.id = randomUUID();
    this.fieldSize = fieldSize;
    this.field = [];
    this.players = [];
    this.status = GameStatus.WAITING;
    this.currentPlayerIndex = 0;
    this.winnerId = null;
    this.createdAt = new Date();
  }

  getCurrentPlayer(): Player | null {
    return this.players[this.currentPlayerIndex] || null;
  }

  switchTurn(): void {
    this.currentPlayerIndex =
      (this.currentPlayerIndex + 1) % this.players.length;
  }

  addPlayer(player: Player): void {
    this.players.push(player);
    this.playerMap.set(player.id, player);
    if (this.players.length === 2) {
      this.status = GameStatus.IN_PROGRESS;
    }
  }

  getPlayer(playerId: string): Player | undefined {
    return this.playerMap.get(playerId);
  }

  removePlayer(playerId: string): void {
    const playerIndex = this.players.findIndex((p) => p.id === playerId);
    
    if (playerIndex === -1) return;

    this.players.splice(playerIndex, 1);
    this.playerMap.delete(playerId);

    if (playerIndex <= this.currentPlayerIndex && this.players.length > 0) {
      this.currentPlayerIndex = Math.max(0, this.currentPlayerIndex - 1);
    }

    if (this.players.length > 0) {
      this.currentPlayerIndex = this.currentPlayerIndex % this.players.length;
    }

    if (this.status === GameStatus.IN_PROGRESS && this.players.length < 2) {
      this.status = GameStatus.WAITING;
    }
  }

  incrementRevealedDiamonds(): void {
    this.revealedDiamonds++;
  }

  isGameComplete(): boolean {
    return this.revealedDiamonds === this.totalDiamonds;
  }

  isPlayerTurn(playerId: string): boolean {
    const currentPlayer = this.getCurrentPlayer();
    return currentPlayer?.id === playerId;
  }
}
