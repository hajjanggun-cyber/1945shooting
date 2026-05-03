import Phaser from 'phaser';
import {
  ENEMY_POOL_DEFAULTS,
  GAME_HEIGHT,
  GAME_WIDTH,
  type EnemyMovementType,
  type EnemyType,
} from '../constants';
import { ENEMY_ASSET_KEYS } from '../data/assets';

export interface EnemySpawnConfig {
  enemyType: EnemyType;
  textureKey?: string;
  maxHp: number;
  speed: number;
  scoreValue: number;
  movementType: EnemyMovementType;
  displayWidth: number;
  displayHeight: number;
  tint?: number;
  hitboxScaleX: number;
  hitboxScaleY: number;
}

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  public enemyType: EnemyType = 'small-01';
  public hp = 1;
  public maxHp = 1;
  public speed = 220;
  public scoreValue = 100;
  public movementType: EnemyMovementType = 'straight';

  private readonly offscreenPadding: number;
  private hitboxScaleX = 0.64;
  private hitboxScaleY = 0.72;

  public constructor(
    scene: Phaser.Scene,
    offscreenPadding: number = ENEMY_POOL_DEFAULTS.offscreenPadding,
  ) {
    super(scene, -1000, -1000, Enemy.resolveTextureKey(scene, 'small-01'));

    this.offscreenPadding = offscreenPadding;
    this.setOrigin(0.5);
    this.setDepth(10);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.configureBody();
    this.deactivate();
  }

  public spawn(x: number, y: number, config: EnemySpawnConfig): void {
    const textureKey = config.textureKey ?? Enemy.resolveTextureKey(this.scene, config.enemyType);

    if (this.texture.key !== textureKey) {
      this.setTexture(textureKey);
    }

    this.enemyType = config.enemyType;
    this.maxHp = config.maxHp;
    this.hp = config.maxHp;
    this.speed = config.speed;
    this.scoreValue = config.scoreValue;
    this.movementType = config.movementType;
    this.hitboxScaleX = config.hitboxScaleX;
    this.hitboxScaleY = config.hitboxScaleY;

    this.setDisplaySize(config.displayWidth, config.displayHeight);
    this.setTint(config.tint ?? 0xffffff);
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.configureBody();
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.setVelocity(0, this.speed);
  }

  public update(_time: number, _delta: number): void {
    if (!this.active) {
      return;
    }

    if (this.y > GAME_HEIGHT + this.offscreenPadding) {
      this.deactivate();
    }
  }

  public takeDamage(amount: number): boolean {
    if (!this.active) {
      return false;
    }

    this.hp -= amount;
    this.setAlpha(0.55);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 70,
      ease: 'Linear',
    });

    if (this.hp > 0) {
      return false;
    }

    this.deactivate();
    return true;
  }

  public deactivate(): void {
    this.setActive(false);
    this.setVisible(false);
    this.setAlpha(1);
    this.setPosition(-1000, -1000);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.stop();
    body.enable = false;
  }

  private configureBody(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(this.displayWidth * this.hitboxScaleX, this.displayHeight * this.hitboxScaleY, true);
  }

  private static resolveTextureKey(scene: Phaser.Scene, enemyType: EnemyType): string {
    const textureKey = ENEMY_ASSET_KEYS[enemyType];

    if (scene.textures.exists(textureKey)) {
      return textureKey;
    }

    return Enemy.createFallbackTexture(scene, enemyType);
  }

  private static createFallbackTexture(scene: Phaser.Scene, enemyType: EnemyType): string {
    const fallbackKey = `${ENEMY_ASSET_KEYS[enemyType]}-fallback`;

    if (scene.textures.exists(fallbackKey)) {
      return fallbackKey;
    }

    const graphics = new Phaser.GameObjects.Graphics(scene);

    graphics.clear();
    graphics.fillStyle(0x483c32, 1);
    graphics.fillTriangle(64, 118, 118, 20, 64, 42);
    graphics.fillTriangle(64, 118, 10, 20, 64, 42);
    graphics.fillStyle(0xb96b35, 1);
    graphics.fillTriangle(64, 122, 94, 30, 64, 48);
    graphics.fillTriangle(64, 122, 34, 30, 64, 48);
    graphics.fillStyle(0x2a3038, 1);
    graphics.fillEllipse(64, 82, 18, 34);
    graphics.fillStyle(0xd8a44b, 1);
    graphics.fillRect(59, 20, 10, 30);
    graphics.lineStyle(3, 0xffd08a, 0.78);
    graphics.strokeTriangle(64, 122, 118, 20, 64, 42);
    graphics.strokeTriangle(64, 122, 10, 20, 64, 42);
    graphics.generateTexture(fallbackKey, 128, 128);
    graphics.destroy();

    return fallbackKey;
  }
}
