export class Player {
  id: string;
  socketId: string | null;
  score: number;

  constructor(id: string, socketId: string | null = null) {
    this.id = id;
    this.socketId = socketId;
    this.score = 0;
  }
}
