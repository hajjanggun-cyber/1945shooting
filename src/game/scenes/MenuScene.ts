import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../constants';

export class MenuScene extends Phaser.Scene {
  public constructor() {
    super(SCENE_KEYS.MENU);
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#080d18');

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x080d18);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT * 0.26, GAME_WIDTH * 0.82, 4, 0x7fb5ff, 0.72);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.34, 'SKY FRONT 1945', {
        color: '#f4f8ff',
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '58px',
        align: 'center',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.47, 'CLICK / TAP TO START', {
        color: '#9fb6d8',
        fontFamily: 'Arial, sans-serif',
        fontSize: '28px',
        align: 'center',
      })
      .setOrigin(0.5);

    this.input.once(Phaser.Input.Events.POINTER_DOWN, () => {
      this.scene.start(SCENE_KEYS.PLANE_SELECT);
    });
  }
}
