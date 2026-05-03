import Phaser from 'phaser';
import { PLANE_CONFIGS, PLANE_SELECT_ORDER, type PlaneConfig } from '../data/planes';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../constants';

export class PlaneSelectScene extends Phaser.Scene {
  public constructor() {
    super(SCENE_KEYS.PLANE_SELECT);
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#07101d');

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x07101d);

    this.add
      .text(GAME_WIDTH / 2, 96, 'SELECT AIRCRAFT', {
        color: '#ffffff',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '48px',
        align: 'center',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 150, 'CLICK / TAP A PLANE', {
        color: '#91a8c4',
        fontFamily: 'Arial, sans-serif',
        fontSize: '24px',
        align: 'center',
      })
      .setOrigin(0.5);

    const cardHeight = 245;
    const cardGap = 34;
    const firstCardY = 295;

    PLANE_SELECT_ORDER.forEach((planeType, index) => {
      const planeConfig = PLANE_CONFIGS[planeType];
      const y = firstCardY + index * (cardHeight + cardGap);

      this.createPlaneCard(planeConfig, y, cardHeight);
    });
  }

  private createPlaneCard(planeConfig: PlaneConfig, y: number, cardHeight: number): void {
    const cardWidth = 620;
    const x = GAME_WIDTH / 2;
    const card = this.add
      .rectangle(x, y, cardWidth, cardHeight, 0x111b2b, 0.96)
      .setStrokeStyle(2, planeConfig.bulletTint, 0.72)
      .setInteractive({ useHandCursor: true });

    const accent = this.add
      .rectangle(x - cardWidth / 2 + 86, y, 96, 132, planeConfig.bulletTint, 0.2)
      .setStrokeStyle(2, planeConfig.bulletTint, 0.55);

    this.add
      .triangle(accent.x, accent.y - 4, 0, 52, 48, -52, 96, 52, planeConfig.bulletTint, 0.9)
      .setOrigin(0.5);

    this.add
      .text(x - 210, y - 82, planeConfig.displayName, {
        color: '#ffffff',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '34px',
      })
      .setOrigin(0, 0.5);

    this.add
      .text(x - 210, y - 42, planeConfig.roleName, {
        color: '#9fb6d8',
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
      })
      .setOrigin(0, 0.5);

    this.add
      .text(x - 210, y + 2, planeConfig.featureText, {
        color: '#d5e3f6',
        fontFamily: 'Arial, sans-serif',
        fontSize: '20px',
        wordWrap: { width: 390 },
      })
      .setOrigin(0, 0.5);

    this.add
      .text(x - 210, y + 66, this.createStatsText(planeConfig), {
        color: '#ffffff',
        fontFamily: 'Consolas, monospace',
        fontSize: '21px',
        lineSpacing: 8,
      })
      .setOrigin(0, 0.5);

    card.on(Phaser.Input.Events.POINTER_OVER, () => {
      card.setFillStyle(0x18263b, 1);
    });
    card.on(Phaser.Input.Events.POINTER_OUT, () => {
      card.setFillStyle(0x111b2b, 0.96);
    });
    card.on(Phaser.Input.Events.POINTER_DOWN, () => {
      this.scene.start(SCENE_KEYS.GAME, { planeType: planeConfig.planeType });
    });
  }

  private createStatsText(planeConfig: PlaneConfig): string {
    return [
      `HP        ${this.createStatBar(planeConfig.hpRank)}`,
      `SPEED     ${this.createStatBar(planeConfig.speedRank)}`,
      `FIREPOWER ${this.createStatBar(planeConfig.firepowerRank)}`,
    ].join('\n');
  }

  private createStatBar(value: number): string {
    return `[${'#'.repeat(value)}${'.'.repeat(5 - value)}]`;
  }
}
