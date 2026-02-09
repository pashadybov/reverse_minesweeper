import { Injectable } from '@nestjs/common';
import { Cell } from './entities/cell.entity';

@Injectable()
export class GameFieldService {
  private static readonly DIRECTIONS: ReadonlyArray<[number, number]> = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];

  generateField(size: number, diamondsCount: number): Cell[][] {
    const field: Cell[][] = [];

    for (let i = 0; i < size; i++) {
      field[i] = [];
      for (let j = 0; j < size; j++) {
        field[i][j] = new Cell();
      }
    }

    const totalCells = size * size;
    const positions: Array<[number, number]> = [];

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        positions.push([i, j]);
      }
    }

    for (let i = 0; i < diamondsCount; i++) {
      const randomIndex = i + Math.floor(Math.random() * (totalCells - i));
      [positions[i], positions[randomIndex]] = [
        positions[randomIndex],
        positions[i],
      ];

      const [x, y] = positions[i];
      field[x][y].isDiamond = true;
    }

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        field[i][j].neighborDiamonds = this.countNeighborDiamonds(
          field,
          i,
          j,
          size,
        );
      }
    }

    return field;
  }

  private countNeighborDiamonds(
    field: Cell[][],
    x: number,
    y: number,
    size: number,
  ): number {
    let count = 0;

    for (const [dx, dy] of GameFieldService.DIRECTIONS) {
      const newX = x + dx;
      const newY = y + dy;

      if (
        newX >= 0 &&
        newX < size &&
        newY >= 0 &&
        newY < size &&
        field[newX][newY].isDiamond
      ) {
        count++;
      }
    }

    return count;
  }
}
