import { SCORE_DEFAULTS } from '../constants';

export interface ScoreAddOptions {
  source?: string;
  multiplier?: number;
}

export class ScoreSystem {
  private score = SCORE_DEFAULTS.startScore;

  public reset(): void {
    this.score = SCORE_DEFAULTS.startScore;
  }

  public addScore(amount: number, options: ScoreAddOptions = {}): number {
    const multiplier = options.multiplier ?? 1;
    const scoreToAdd = Math.max(0, Math.round(amount * multiplier));

    this.score += scoreToAdd;
    return this.score;
  }

  public getScore(): number {
    return this.score;
  }
}
