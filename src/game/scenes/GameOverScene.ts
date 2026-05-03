import Phaser from 'phaser';
import type { GameOverSceneData } from './GameScene';
import { fetchLeaderboard, submitScore, type LeaderboardEntry } from '../systems/RankingApi';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../constants';
import type { PlaneType } from '../data/planes';

type RankingPlaneType = 'BALANCE' | 'POWER' | 'SPEED';

const DEFAULT_GAME_OVER_DATA: GameOverSceneData = {
  score: 0,
  survivalTime: 0,
  planeType: 'balance',
  reachedChapter: 1,
  kills: 0,
  isClear: false,
};

export class GameOverScene extends Phaser.Scene {
  private resultData: GameOverSceneData = DEFAULT_GAME_OVER_DATA;
  private nameInput?: Phaser.GameObjects.DOMElement;
  private statusText?: Phaser.GameObjects.Text;
  private leaderboardText?: Phaser.GameObjects.Text;
  private hasSubmitted = false;

  public constructor() {
    super(SCENE_KEYS.GAME_OVER);
  }

  public init(data: Partial<GameOverSceneData>): void {
    this.resultData = {
      ...DEFAULT_GAME_OVER_DATA,
      ...data,
    };
    this.hasSubmitted = false;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#08101d');

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x08101d);
    this.createResultPanel();
    this.createNameInput();
    this.createActions();
    this.createLeaderboardPanel();
  }

  private createResultPanel(): void {
    const title = this.resultData.isClear ? 'CHAPTER CLEAR' : 'MISSION END';

    this.add
      .text(GAME_WIDTH / 2, 86, title, {
        color: '#ffffff',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '52px',
        align: 'center',
      })
      .setOrigin(0.5);

    this.add
      .rectangle(GAME_WIDTH / 2, 248, 620, 230, 0x111b2b, 0.96)
      .setStrokeStyle(2, 0x7fb5ff, 0.72);

    this.add
      .text(GAME_WIDTH / 2, 164, 'FINAL RESULT', {
        color: '#9fb6d8',
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        align: 'center',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 252, this.createResultText(), {
        color: '#ffffff',
        fontFamily: 'Consolas, monospace',
        fontSize: '27px',
        align: 'center',
        lineSpacing: 10,
      })
      .setOrigin(0.5);
  }

  private createNameInput(): void {
    this.add
      .text(GAME_WIDTH / 2, 402, 'PLAYER NAME', {
        color: '#dceaff',
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        align: 'center',
      })
      .setOrigin(0.5);

    const inputElement = document.createElement('input');
    inputElement.type = 'text';
    inputElement.maxLength = 12;
    inputElement.value = 'ACE';
    inputElement.autocapitalize = 'characters';
    inputElement.autocomplete = 'off';
    inputElement.spellcheck = false;
    inputElement.setAttribute('aria-label', 'Player name');
    inputElement.style.width = '260px';
    inputElement.style.height = '52px';
    inputElement.style.border = '2px solid #7fb5ff';
    inputElement.style.borderRadius = '6px';
    inputElement.style.background = '#0b1322';
    inputElement.style.color = '#ffffff';
    inputElement.style.font = '28px Consolas, monospace';
    inputElement.style.textAlign = 'center';
    inputElement.style.outline = 'none';

    this.nameInput = this.add.dom(GAME_WIDTH / 2, 462, inputElement);

    this.statusText = this.add
      .text(GAME_WIDTH / 2, 520, '', {
        color: '#ffd36a',
        fontFamily: 'Arial, sans-serif',
        fontSize: '21px',
        align: 'center',
        wordWrap: { width: 600 },
      })
      .setOrigin(0.5);
  }

  private createActions(): void {
    this.createButton(GAME_WIDTH / 2, 590, 280, 58, 'SUBMIT SCORE', async () => {
      await this.handleSubmitScore();
    });
    this.createButton(GAME_WIDTH / 2 - 150, 1165, 240, 54, 'RETRY', () => {
      this.scene.start(SCENE_KEYS.GAME, { planeType: this.resultData.planeType });
    });
    this.createButton(GAME_WIDTH / 2 + 150, 1165, 240, 54, 'MENU', () => {
      this.scene.start(SCENE_KEYS.MENU);
    });
  }

  private createLeaderboardPanel(): void {
    this.add
      .rectangle(GAME_WIDTH / 2, 855, 620, 440, 0x101827, 0.96)
      .setStrokeStyle(2, 0x304968, 0.8);

    this.add
      .text(GAME_WIDTH / 2, 660, 'LEADERBOARD', {
        color: '#ffffff',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '32px',
      })
      .setOrigin(0.5);

    this.leaderboardText = this.add
      .text(GAME_WIDTH / 2, 880, 'Submit a score to load rankings.', {
        color: '#c7d8f0',
        fontFamily: 'Consolas, monospace',
        fontSize: '20px',
        align: 'left',
        lineSpacing: 8,
        wordWrap: { width: 560 },
      })
      .setOrigin(0.5);
  }

  private createButton(
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    onClick: () => void | Promise<void>,
  ): void {
    const button = this.add
      .rectangle(x, y, width, height, 0x1b314f, 1)
      .setStrokeStyle(2, 0x7fb5ff, 0.78)
      .setInteractive({ useHandCursor: true });
    const text = this.add
      .text(x, y, label, {
        color: '#ffffff',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '21px',
        align: 'center',
      })
      .setOrigin(0.5);

    button.on(Phaser.Input.Events.POINTER_OVER, () => {
      button.setFillStyle(0x28476f, 1);
    });
    button.on(Phaser.Input.Events.POINTER_OUT, () => {
      button.setFillStyle(0x1b314f, 1);
    });
    button.on(Phaser.Input.Events.POINTER_DOWN, () => {
      void onClick();
    });

    text.setDepth(button.depth + 1);
  }

  private async handleSubmitScore(): Promise<void> {
    if (this.hasSubmitted) {
      this.setStatus('Score already submitted.');
      return;
    }

    const playerName = this.getPlayerName();

    if (!playerName) {
      this.setStatus('Name must be 2-12 characters.');
      return;
    }

    this.setStatus('Submitting score...');

    const result = await submitScore({
      playerName,
      score: this.resultData.score,
      planeType: this.toRankingPlaneType(this.resultData.planeType),
      clearTime: this.resultData.survivalTime,
      reachedChapter: this.resultData.reachedChapter,
      kills: this.resultData.kills,
      clientHash: this.createClientHash(),
    });

    if (!result.ok) {
      this.setStatus(result.error ?? 'Score submit failed.');
      return;
    }

    this.hasSubmitted = true;
    this.setStatus('Score submitted.');
    await this.loadLeaderboard();
  }

  private async loadLeaderboard(): Promise<void> {
    try {
      const response = await fetchLeaderboard('all');
      this.renderLeaderboard(response.leaderboard.slice(0, 10));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load leaderboard.';

      this.setStatus(message);
    }
  }

  private renderLeaderboard(entries: LeaderboardEntry[]): void {
    if (!this.leaderboardText) {
      return;
    }

    if (entries.length === 0) {
      this.leaderboardText.setText('No scores yet.');
      return;
    }

    this.leaderboardText.setText(
      entries
        .map((entry, index) => {
          const rank = (index + 1).toString().padStart(2, '0');
          const score = entry.score.toString().padStart(8, ' ');
          const name = entry.playerName.padEnd(12, ' ').slice(0, 12);

          return `${rank}. ${name} ${score} ${entry.planeType}`;
        })
        .join('\n'),
    );
  }

  private createResultText(): string {
    return [
      `SCORE    ${this.resultData.score}`,
      `TIME     ${this.formatTime(this.resultData.survivalTime)}`,
      `KILLS    ${this.resultData.kills}`,
      `PLANE    ${this.toRankingPlaneType(this.resultData.planeType)}`,
      `CHAPTER  ${this.resultData.reachedChapter}`,
    ].join('\n');
  }

  private getPlayerName(): string | null {
    const element = this.nameInput?.node;

    if (!(element instanceof HTMLInputElement)) {
      return null;
    }

    const value = element.value.trim().replace(/\s+/g, ' ');

    return value.length >= 2 && value.length <= 12 ? value : null;
  }

  private setStatus(message: string): void {
    this.statusText?.setText(message);
  }

  private toRankingPlaneType(planeType: PlaneType): RankingPlaneType {
    return planeType.toUpperCase() as RankingPlaneType;
  }

  private createClientHash(): string {
    return [
      this.resultData.score,
      this.resultData.survivalTime,
      this.resultData.reachedChapter,
      this.resultData.kills,
      this.resultData.planeType,
    ].join(':');
  }

  private formatTime(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}
