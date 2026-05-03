import Phaser from 'phaser';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  PLAYER_DEFAULTS,
  PLAYER_MOVEMENT_BOUNDS_RATIO,
  type PlayerMovementBoundsRatio,
  type PlaneType,
} from '../constants';
import { PLANE_ASSET_KEYS } from '../data/assets';

export interface PlayerConfig {
  x: number;
  y: number;
  planeType?: PlaneType;
  textureKey?: string;
  maxHp?: number;
  movementSpeed?: number;
  movementBounds?: Phaser.Geom.Rectangle;
  movementBoundsRatio?: PlayerMovementBoundsRatio;
  followLerp?: number;
}

export interface PlayerHitboxConfig {
  scaleX: number;
  scaleY: number;
}

export class Player extends Phaser.GameObjects.Container {
  public readonly planeType: PlaneType;
  public readonly maxHp: number;
  public readonly movementSpeed: number;
  public hp: number;

  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly targetPosition: Phaser.Math.Vector2;
  private readonly movementBounds: Phaser.Geom.Rectangle;
  private readonly followLerp: number;
  private readonly hitboxConfig: PlayerHitboxConfig;
  private readonly hitboxBounds: Phaser.Geom.Rectangle;
  private readonly clampedPosition: Phaser.Math.Vector2;
  private readonly pointerWorldPosition: Phaser.Math.Vector2;

  private isDragging = false;

  public constructor(scene: Phaser.Scene, config: PlayerConfig) {
    const planeType = config.planeType ?? PLAYER_DEFAULTS.planeType;
    const textureKey = Player.resolveTextureKey(scene, planeType, config.textureKey);
    const movementBounds =
      config.movementBounds ?? Player.createMovementBounds(config.movementBoundsRatio);
    const clampedStart = Player.clampPoint(config.x, config.y, movementBounds, 0, 0);

    super(scene, clampedStart.x, clampedStart.y);

    this.planeType = planeType;
    this.maxHp = config.maxHp ?? 3;
    this.hp = this.maxHp;
    this.movementSpeed = config.movementSpeed ?? 680;
    this.movementBounds = movementBounds;
    this.followLerp = config.followLerp ?? PLAYER_DEFAULTS.followLerp;
    this.targetPosition = new Phaser.Math.Vector2(clampedStart.x, clampedStart.y);
    this.hitboxConfig = {
      scaleX: PLAYER_DEFAULTS.hitboxScaleX,
      scaleY: PLAYER_DEFAULTS.hitboxScaleY,
    };
    this.hitboxBounds = new Phaser.Geom.Rectangle();
    this.clampedPosition = new Phaser.Math.Vector2();
    this.pointerWorldPosition = new Phaser.Math.Vector2();

    this.sprite = scene.add.sprite(0, 0, textureKey);
    this.fitSpriteToBounds();
    this.add(this.sprite);
    this.setSize(this.sprite.displayWidth, this.sprite.displayHeight);
    this.setDepth(20);

    scene.add.existing(this);
    this.registerPointerInput();
  }

  public update(_time: number, delta: number): void {
    const lerpAmount = 1 - Math.pow(1 - this.followLerp, delta / 16.6667);
    const desiredX = Phaser.Math.Linear(this.x, this.targetPosition.x, lerpAmount);
    const desiredY = Phaser.Math.Linear(this.y, this.targetPosition.y, lerpAmount);
    const distanceToDesired = Phaser.Math.Distance.Between(this.x, this.y, desiredX, desiredY);
    const maxStepDistance = this.movementSpeed * (delta / 1000);
    let nextX = desiredX;
    let nextY = desiredY;

    if (distanceToDesired > maxStepDistance && distanceToDesired > 0) {
      const stepRatio = maxStepDistance / distanceToDesired;
      nextX = this.x + (desiredX - this.x) * stepRatio;
      nextY = this.y + (desiredY - this.y) * stepRatio;
    }

    const clamped = this.clampToMovementBounds(nextX, nextY);

    this.setPosition(clamped.x, clamped.y);

    if (Phaser.Math.Distance.Between(this.x, this.y, this.targetPosition.x, this.targetPosition.y) < 0.5) {
      this.setPosition(this.targetPosition.x, this.targetPosition.y);
    }
  }

  public getHitboxBounds(): Phaser.Geom.Rectangle {
    const width = this.sprite.displayWidth * this.hitboxConfig.scaleX;
    const height = this.sprite.displayHeight * this.hitboxConfig.scaleY;

    return this.hitboxBounds.setTo(this.x - width / 2, this.y - height / 2, width, height);
  }

  public getMovementBounds(): Phaser.Geom.Rectangle {
    return this.movementBounds;
  }

  private fitSpriteToBounds(): void {
    const frameWidth = this.sprite.frame.realWidth;
    const frameHeight = this.sprite.frame.realHeight;
    const scale = Math.min(
      PLAYER_DEFAULTS.maxDisplayWidth / frameWidth,
      PLAYER_DEFAULTS.maxDisplayHeight / frameHeight,
    );

    this.sprite.setScale(scale);
  }

  private registerPointerInput(): void {
    this.scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown);
    this.scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove);
    this.scene.input.on(Phaser.Input.Events.POINTER_UP, this.handlePointerUp);

    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.unregisterPointerInput);
    this.once(Phaser.GameObjects.Events.DESTROY, this.unregisterPointerInput);
  }

  private readonly unregisterPointerInput = (): void => {
    this.scene.input.off(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown);
    this.scene.input.off(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove);
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.handlePointerUp);
  };

  private readonly handlePointerDown = (pointer: Phaser.Input.Pointer): void => {
    this.isDragging = true;
    this.updateTargetFromPointer(pointer);
  };

  private readonly handlePointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!this.isDragging || !pointer.isDown) {
      return;
    }

    this.updateTargetFromPointer(pointer);
  };

  private readonly handlePointerUp = (): void => {
    this.isDragging = false;
  };

  private updateTargetFromPointer(pointer: Phaser.Input.Pointer): void {
    const worldPoint = this.scene.cameras.main.getWorldPoint(
      pointer.x,
      pointer.y,
      this.pointerWorldPosition,
    );
    const clamped = this.clampToMovementBounds(worldPoint.x, worldPoint.y);

    this.targetPosition.set(clamped.x, clamped.y);
  }

  private clampToMovementBounds(x: number, y: number): Phaser.Math.Vector2 {
    return Player.clampPointTo(
      this.clampedPosition,
      x,
      y,
      this.movementBounds,
      this.sprite.displayWidth / 2,
      this.sprite.displayHeight / 2,
    );
  }

  private static clampPoint(
    x: number,
    y: number,
    bounds: Phaser.Geom.Rectangle,
    paddingX: number,
    paddingY: number,
  ): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(
      Phaser.Math.Clamp(x, bounds.left + paddingX, bounds.right - paddingX),
      Phaser.Math.Clamp(y, bounds.top + paddingY, bounds.bottom - paddingY),
    );
  }

  private static clampPointTo(
    out: Phaser.Math.Vector2,
    x: number,
    y: number,
    bounds: Phaser.Geom.Rectangle,
    paddingX: number,
    paddingY: number,
  ): Phaser.Math.Vector2 {
    return out.set(
      Phaser.Math.Clamp(x, bounds.left + paddingX, bounds.right - paddingX),
      Phaser.Math.Clamp(y, bounds.top + paddingY, bounds.bottom - paddingY),
    );
  }

  private static createMovementBounds(
    ratio: PlayerMovementBoundsRatio = PLAYER_MOVEMENT_BOUNDS_RATIO,
  ): Phaser.Geom.Rectangle {
    const x = GAME_WIDTH * ratio.minX;
    const y = GAME_HEIGHT * ratio.minY;
    const width = GAME_WIDTH * (ratio.maxX - ratio.minX);
    const height = GAME_HEIGHT * (ratio.maxY - ratio.minY);

    return new Phaser.Geom.Rectangle(x, y, width, height);
  }

  private static resolveTextureKey(
    scene: Phaser.Scene,
    planeType: PlaneType,
    overrideTextureKey?: string,
  ): string {
    const textureKey = overrideTextureKey ?? PLANE_ASSET_KEYS[planeType];

    if (scene.textures.exists(textureKey)) {
      return textureKey;
    }

    return Player.createFallbackTexture(scene, planeType);
  }

  private static createFallbackTexture(scene: Phaser.Scene, planeType: PlaneType): string {
    const fallbackKey = `${PLANE_ASSET_KEYS[planeType]}-fallback`;

    if (scene.textures.exists(fallbackKey)) {
      return fallbackKey;
    }

    const graphics = new Phaser.GameObjects.Graphics(scene);
    const palette = Player.getFallbackPalette(planeType);

    graphics.clear();
    graphics.fillStyle(palette.shadow, 0.9);
    graphics.fillTriangle(64, 8, 118, 118, 64, 96);
    graphics.fillTriangle(64, 8, 10, 118, 64, 96);
    graphics.fillStyle(palette.body, 1);
    graphics.fillTriangle(64, 4, 92, 112, 64, 98);
    graphics.fillTriangle(64, 4, 36, 112, 64, 98);
    graphics.fillStyle(palette.cockpit, 1);
    graphics.fillEllipse(64, 44, 18, 34);
    graphics.fillStyle(palette.detail, 1);
    graphics.fillRect(58, 94, 12, 28);
    graphics.lineStyle(3, 0xeaf4ff, 0.88);
    graphics.strokeTriangle(64, 4, 118, 118, 64, 96);
    graphics.strokeTriangle(64, 4, 10, 118, 64, 96);
    graphics.generateTexture(fallbackKey, 128, 128);
    graphics.destroy();

    return fallbackKey;
  }

  private static getFallbackPalette(planeType: PlaneType): {
    body: number;
    cockpit: number;
    detail: number;
    shadow: number;
  } {
    const palettes: Record<PlaneType, { body: number; cockpit: number; detail: number; shadow: number }> = {
      balance: {
        body: 0x8fb4d8,
        cockpit: 0x2d5f95,
        detail: 0xd6edf9,
        shadow: 0x41637f,
      },
      power: {
        body: 0x667347,
        cockpit: 0x26351e,
        detail: 0xb7c28a,
        shadow: 0x343d2b,
      },
      speed: {
        body: 0x444854,
        cockpit: 0x171c28,
        detail: 0xff4b5f,
        shadow: 0x252937,
      },
    };

    return palettes[planeType];
  }
}
