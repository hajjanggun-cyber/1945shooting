import Phaser from 'phaser';
import { Bullet, type BulletFireConfig } from '../entities/Bullet';
import { BULLET_POOL_DEFAULTS } from '../constants';

export interface BulletPoolConfig {
  size: number;
  offscreenPadding?: number;
}

export class BulletPool {
  private readonly bullets: Bullet[] = [];
  private readonly activeBullets: Bullet[] = [];
  private readonly group: Phaser.Physics.Arcade.Group;

  private nextSearchIndex = 0;

  public constructor(scene: Phaser.Scene, config: BulletPoolConfig) {
    const offscreenPadding = config.offscreenPadding ?? BULLET_POOL_DEFAULTS.offscreenPadding;

    this.group = scene.physics.add.group({ runChildUpdate: false, allowGravity: false });

    for (let index = 0; index < config.size; index += 1) {
      const bullet = new Bullet(scene, offscreenPadding);
      this.bullets.push(bullet);
      this.group.add(bullet);
      bullet.deactivate();
    }
  }

  public fire(x: number, y: number, config: BulletFireConfig): Bullet | undefined {
    const bullet = this.getInactiveBullet();

    if (!bullet) {
      return undefined;
    }

    bullet.fire(x, y, config);
    this.activeBullets.push(bullet);

    return bullet;
  }

  public update(time: number, delta: number): void {
    for (let index = this.activeBullets.length - 1; index >= 0; index -= 1) {
      const bullet = this.activeBullets[index];

      bullet.update(time, delta);

      if (!bullet.active) {
        this.removeActiveBulletAt(index);
      }
    }
  }

  public getActiveBullets(): readonly Bullet[] {
    return this.activeBullets;
  }

  public getAllBullets(): readonly Bullet[] {
    return this.bullets;
  }

  public getGroup(): Phaser.Physics.Arcade.Group {
    return this.group;
  }

  public destroy(): void {
    for (const bullet of this.bullets) {
      bullet.destroy();
    }

    this.bullets.length = 0;
    this.activeBullets.length = 0;
    this.group.destroy(false);
  }

  private getInactiveBullet(): Bullet | undefined {
    const bulletCount = this.bullets.length;

    for (let offset = 0; offset < bulletCount; offset += 1) {
      const index = (this.nextSearchIndex + offset) % bulletCount;
      const bullet = this.bullets[index];

      if (!bullet.active) {
        this.nextSearchIndex = (index + 1) % bulletCount;
        return bullet;
      }
    }

    return undefined;
  }

  private removeActiveBulletAt(index: number): void {
    const lastIndex = this.activeBullets.length - 1;

    if (index !== lastIndex) {
      this.activeBullets[index] = this.activeBullets[lastIndex];
    }

    this.activeBullets.pop();
  }
}
