import { IsString, IsUUID, IsInt, Min } from 'class-validator';

export class MakeMoveDto {
  @IsString()
  @IsUUID()
  gameId: string;

  @IsInt()
  @Min(0)
  x: number;

  @IsInt()
  @Min(0)
  y: number;
}
