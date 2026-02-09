import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import { GameService } from './game.service';
import { JoinGameDto } from './dto/join-game.dto';
import { MakeMoveDto } from './dto/make-move.dto';
import { GameStatus } from './enums/game-status.enum';
import { GAME_CONSTANTS } from './constants';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5174',
    credentials: true,
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(GameGateway.name);

  private playerSockets = new Map<string, string>();
  private socketToPlayer = new Map<string, string>();
  private playerToGame = new Map<string, string>();
  private gameCleanupTimers = new Map<string, NodeJS.Timeout>();

  constructor(private gameService: GameService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected ${client.id}`);

    const playerId = this.socketToPlayer.get(client.id);

    if (!playerId) return;

    const gameId = this.playerToGame.get(playerId);

    this.socketToPlayer.delete(client.id);
    this.playerSockets.delete(playerId);
    if (gameId) {
      this.playerToGame.delete(playerId);
    }

    if (playerId && gameId) {
      try {
        const game = this.gameService.getGame(gameId);

        game.removePlayer(playerId);

        this.server.to(gameId).emit('playerDisconnected', {
          playerId: playerId,
        });
        this.logger.log(`Player ${playerId} disconnected from game ${gameId}`);

        this.emitGameState(gameId);

        if (game.status === GameStatus.FINISHED) {
          this.clearCleanupTimer(gameId);

          const timer = setTimeout(() => {
            try {
              this.gameService.removeGame(gameId);
              this.gameCleanupTimers.delete(gameId);
              this.logger.log(`Cleaned up finished game ${gameId}`);
            } catch (error) {
              this.gameCleanupTimers.delete(gameId);
              this.logger.log(
                `Cleanup timer fired for already removed game ${gameId}`,
              );
            }
          }, GAME_CONSTANTS.CLEANUP_FINISHED_GAME_TIMEOUT);

          this.gameCleanupTimers.set(gameId, timer);
        }
      } catch (error) {
        this.logger.error(`Error handling disconnect ${error.message}`);
      }
    }
  }

  @SubscribeMessage('joinGame')
  @UsePipes(new ValidationPipe())
  handleJoinGame(
    @MessageBody() joinGameDto: JoinGameDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      let game;
      let playerId;

      if (joinGameDto.playerId) {
        game = this.gameService.updatePlayerSocket(
          joinGameDto.gameId,
          joinGameDto.playerId,
          client.id,
        );
        playerId = joinGameDto.playerId;
      } else {
        const result = this.gameService.joinGame(joinGameDto.gameId, client.id);
        game = result.game;
        playerId = result.playerId;
      }

      this.playerSockets.set(playerId, client.id);
      this.socketToPlayer.set(client.id, playerId);
      this.playerToGame.set(playerId, game.id);

      client.join(game.id);

      client.emit('gameJoined', {
        gameId: game.id,
        playerId: playerId,
      });

      client.to(game.id).emit('playerConnected', {
        playerId: playerId,
      });

      this.emitGameState(game.id);
      this.logger.log(`Player ${playerId} joined game: ${game.id}`);

      if (game.players.length === 2) {
        this.clearCleanupTimer(game.id);
      } else if (
        game.status === GameStatus.WAITING &&
        game.players.length === 1
      ) {
        this.clearCleanupTimer(game.id);

        const timer = setTimeout(() => {
          try {
            const g = this.gameService.getGame(game.id);
            if (g && g.status === GameStatus.WAITING) {
              this.gameService.removeGame(game.id);
              this.gameCleanupTimers.delete(game.id);
              this.logger.log(`Cleaned up waiting game: ${game.id}`);
            }
          } catch (error) {
            this.gameCleanupTimers.delete(game.id);
            this.logger.log(
              `Cleanup timer fired for already removed game: ${game.id}`,
            );
          }
        }, GAME_CONSTANTS.CLEANUP_WAITING_GAME_TIMEOUT);

        this.gameCleanupTimers.set(game.id, timer);
      }
    } catch (error) {
      this.logger.error(`Error in joinGame: ${error.message}`);
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('makeMove')
  @UsePipes(new ValidationPipe())
  handleMakeMove(
    @MessageBody() makeMoveDto: MakeMoveDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const playerId = this.socketToPlayer.get(client.id);

      if (!playerId) {
        client.emit('error', { message: 'Player not found' });
        return;
      }

      const game = this.gameService.makeMove(
        makeMoveDto.gameId,
        playerId,
        makeMoveDto.x,
        makeMoveDto.y,
      );

      this.emitGameState(game.id);

      if (game.status === GameStatus.FINISHED) {
        this.server.to(game.id).emit('gameOver', {
          winnerId: game.winnerId,
          players: game.players.map((p) => ({
            id: p.id,
            score: p.score,
          })),
        });

        this.logger.log(`Game finished: ${game.id}, winner: ${game.winnerId}`);
      }
    } catch (error) {
      this.logger.error(`Error in makeMove: ${error.message}`);
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('leaveGame')
  handleLeaveGame(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client manually leaving game: ${client.id}`);
    this.handleDisconnect(client);
  }

  private clearCleanupTimer(gameId: string): void {
    const existingTimer = this.gameCleanupTimers.get(gameId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      this.gameCleanupTimers.delete(gameId);
    }
  }

  private emitGameState(gameId: string) {
    try {
      const game = this.gameService.getGame(gameId);

      const clientField = game.field.map((row) =>
        row.map((cell) => ({
          revealed: cell.revealed,
          isDiamond: cell.revealed && cell.isDiamond,
          neighborDiamonds: cell.revealed ? cell.neighborDiamonds : 0,
          revealedBy: cell.revealedBy,
        })),
      );

      const gameStateData = {
        gameId: game.id,
        fieldSize: game.fieldSize,
        field: clientField,
        players: game.players.map((p) => ({
          id: p.id,
          score: p.score,
        })),
        status: game.status,
        currentPlayerId: game.getCurrentPlayer()?.id,
      };

      this.server.to(gameId).emit('gameState', gameStateData);
    } catch (error) {
      this.logger.error(`Error emitting game state: ${error.message}`);
    }
  }
}
