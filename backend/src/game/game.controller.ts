import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { GameService } from './game.service';
import { CreateGameDto } from './dto/create-game.dto';

@Controller('games')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post()
  create(@Body() createGameDto: CreateGameDto) {
    const { game, playerId } = this.gameService.createGame(
      createGameDto.fieldSize,
      createGameDto.minesCount,
    );

    return {
      gameId: game.id,
      playerId,
      status: game.status,
    };
  }

  @Get(':id')
  getGame(@Param('id') id: string) {
    const game = this.gameService.getGame(id);

    return {
      id: game.id,
      status: game.status,
      players: game.players.length,
    };
  }
}
