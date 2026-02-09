import { IsInt, Min, Max } from 'class-validator';
import { IsOdd } from '../validators/isOdd.validator';

export class CreateGameDto {
  @IsInt()
  @Min(3)
  @Max(6)
  fieldSize: number;

  @IsInt()
  @Min(1)
  @IsOdd({ message: 'Количество мин должно быть нечетным' })
  minesCount: number;
}
