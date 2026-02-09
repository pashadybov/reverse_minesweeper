export class Cell {
  revealed: boolean;
  isDiamond: boolean;
  neighborDiamonds: number;
  revealedBy: string | null;

  constructor() {
    this.revealed = false;
    this.isDiamond = false;
    this.neighborDiamonds = 0;
    this.revealedBy = null;
  }
}
