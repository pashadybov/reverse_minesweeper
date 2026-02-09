import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Game } from './entities/game.entity';
import { Player } from './entities/player.entity';
import { GameStatus } from './enums/game-status.enum';
import { GameFieldService } from './game-field.service';

@Injectable()
export class GameService {
  //todo заменить хранение игр в памяти на хранение в БД
  private games = new Map<string, Game>();

  constructor(private gameFieldService: GameFieldService) {}

  createGame(
    fieldSize: number,
    minesCount: number,
    socketId: string | null = null,
  ): { game: Game; playerId: string } {
    const maxMines = Math.floor((fieldSize * fieldSize) / 2);

    if (minesCount > maxMines) {
      throw new BadRequestException(
        `Too many mines. Maximum for ${fieldSize}x${fieldSize} field is ${maxMines}`,
      );
    }

    if (minesCount % 2 === 0) {
      throw new BadRequestException('Mines count must be odd');
    }

    const game = new Game(fieldSize);
    game.field = this.gameFieldService.generateField(fieldSize, minesCount);

    game.totalDiamonds = minesCount;

    const playerId = randomUUID();
    const player = new Player(playerId, socketId);
    game.addPlayer(player);

    this.games.set(game.id, game);

    return { game, playerId };
  }

  updatePlayerSocket(gameId: string, playerId: string, socketId: string): Game {
    const game = this.games.get(gameId);
    if (!game) throw new NotFoundException('Game not found');

    const player = game.getPlayer(playerId);
    if (!player) throw new NotFoundException('Player not found');

    player.socketId = socketId;

    return game;
  }

  joinGame(gameId: string, socketId: string): { game: Game; playerId: string } {
    const game = this.games.get(gameId);

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    if (game.status !== GameStatus.WAITING) {
      throw new BadRequestException('Game already started');
    }

    if (game.players.length >= 2) {
      throw new BadRequestException('Game is full');
    }

    const playerId = randomUUID();
    const player = new Player(playerId, socketId);
    game.addPlayer(player);

    return { game, playerId };
  }

  makeMove(gameId: string, playerId: string, x: number, y: number): Game {
    const game = this.games.get(gameId);

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    if (game.status !== GameStatus.IN_PROGRESS) {
      throw new BadRequestException('Game is not in progress');
    }

    if (!game.isPlayerTurn(playerId)) {
      throw new BadRequestException('Not your turn');
    }

    if (x < 0 || x >= game.fieldSize || y < 0 || y >= game.fieldSize) {
      throw new BadRequestException('Invalid coordinates');
    }

    const cell = game.field[x][y];

    if (cell.revealed) {
      throw new BadRequestException('Cell already revealed');
    }

    cell.revealed = true;
    cell.revealedBy = playerId;

    if (cell.isDiamond) {
      const player = game.getPlayer(playerId);
      if (player) {
        player.score++;
      }
      game.incrementRevealedDiamonds();
    }

    if (game.isGameComplete()) {
      game.status = GameStatus.FINISHED;
      const [p1, p2] = game.players;
      if (p1.score === p2.score) {
        game.winnerId = null;
      } else {
        const winner = p1.score > p2.score ? p1 : p2;
        game.winnerId = winner.id;
      }
    } else if (!cell.isDiamond) {
      game.switchTurn();
    }

    return game;
  }

  getGame(gameId: string): Game {
    const game = this.games.get(gameId);
    if (!game) {
      throw new NotFoundException('Game not found');
    }

    return game;
  }

  getPlayerGame(playerId: string): Game | null {
    for (const game of this.games.values()) {
      if (game.getPlayer(playerId)) {
        return game;
      }
    }
    return null;
  }

  removeGame(gameId: string): void {
    this.games.delete(gameId);
  }

  getAllGames(): Game[] {
    return Array.from(this.games.values());
  }
}
