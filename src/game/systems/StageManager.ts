import Phaser from 'phaser';
import { CHAPTER_ONE_STAGE, type StageConfig } from '../data/stages';

export interface StageDifficultySnapshot {
  multiplier: number;
  spawnIntervalScale: number;
  enemySpeedScale: number;
  enemyHpBonus: number;
}

export class StageManager {
  private readonly stageConfig: StageConfig;
  private elapsedTimeMs = 0;

  public constructor(stageConfig: StageConfig = CHAPTER_ONE_STAGE) {
    this.stageConfig = stageConfig;
  }

  public update(delta: number): void {
    if (this.isStageComplete()) {
      return;
    }

    this.elapsedTimeMs = Math.min(this.elapsedTimeMs + delta, this.stageConfig.durationMs);
  }

  public getCurrentStage(): StageConfig {
    return this.stageConfig;
  }

  public getElapsedTimeMs(): number {
    return this.elapsedTimeMs;
  }

  public getRemainingTimeMs(): number {
    return Math.max(0, this.stageConfig.durationMs - this.elapsedTimeMs);
  }

  public getProgress(): number {
    return Phaser.Math.Clamp(this.elapsedTimeMs / this.stageConfig.durationMs, 0, 1);
  }

  public getDifficultyMultiplier(): number {
    const curve = this.stageConfig.difficultyCurve;

    return Phaser.Math.Linear(curve.startMultiplier, curve.endMultiplier, this.getProgress());
  }

  public getDifficultySnapshot(): StageDifficultySnapshot {
    const curve = this.stageConfig.difficultyCurve;
    const progress = this.getProgress();
    const multiplier = this.getDifficultyMultiplier();
    const spawnIntervalScale = Phaser.Math.Linear(1, curve.spawnIntervalMinScale, progress);
    const enemySpeedScale = 1 + curve.enemySpeedBonus * progress;
    const enemyHpBonus = curve.enemyHpBonus * progress;

    return {
      multiplier,
      spawnIntervalScale,
      enemySpeedScale,
      enemyHpBonus,
    };
  }

  public isStageComplete(): boolean {
    return this.elapsedTimeMs >= this.stageConfig.durationMs;
  }
}
