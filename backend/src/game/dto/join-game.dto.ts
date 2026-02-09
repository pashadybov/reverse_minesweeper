import { IsString, IsUUID, IsOptional } from 'class-validator';

export class JoinGameDto {
  @IsString()
  @IsUUID()
  gameId: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  playerId?: string;
}
