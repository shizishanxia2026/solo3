import Phaser from 'phaser';

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type = 'normal') {
    super(scene, x, y, 'enemy');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.type = type;
    this.initStats();

    this.setCollideWorldBounds(true);
    this.setBounce(0.1);
    this.setScale(2);

    this.isDead = false;
    this.isAttacking = false;
    this.facing = 'left';
    this.state = 'idle';

    this.aiTimer = 0;
    this.aiUpdateInterval = 100;

    this.setTint(this.tintColor);

    this.anims.play('enemy_idle', true);
  }

  initStats() {
    const stats = {
      normal: {
        health: 50,
        attack: 10,
        defense: 2,
        speed: 100,
        attackRange: 50,
        detectionRange: 200,
        attackCooldown: 1500,
        tintColor: 0xff6666,
        exp: 20,
        gold: 10
      },
      elite: {
        health: 150,
        attack: 25,
        defense: 8,
        speed: 120,
        attackRange: 60,
        detectionRange: 300,
        attackCooldown: 1200,
        tintColor: 0x66ff66,
        exp: 60,
        gold: 30
      },
      boss: {
        health: 500,
        attack: 50,
        defense: 15,
        speed: 80,
        attackRange: 80,
        detectionRange: 400,
        attackCooldown: 2000,
        tintColor: 0xff66ff,
        exp: 200,
        gold: 100
      }
    };

    const typeStats = stats[this.type] || stats.normal;
    Object.assign(this, typeStats);

    this.maxHealth = this.health;
    this.lastAttackTime = 0;
  }

  updateAI(player, delta) {
    if (this.isDead) return;

    this.aiTimer += delta;
    if (this.aiTimer < this.aiUpdateInterval) return;
    this.aiTimer = 0;

    const distance = Phaser.Math.Distance.Between(
      this.x, this.y,
      player.x, player.y
    );

    if (distance > this.detectionRange) {
      this.state = 'idle';
      this.setVelocityX(0);
    } else if (distance > this.attackRange) {
      this.state = 'chase';
      this.moveTowardPlayer(player);
    } else {
      this.state = 'attack';
      this.tryAttack(player);
    }

    this.updateFacing(player);
  }

  moveTowardPlayer(player) {
    if (this.isAttacking) return;

    if (player.x > this.x) {
      this.setVelocityX(this.speed);
    } else {
      this.setVelocityX(-this.speed);
    }
  }

  updateFacing(player) {
    if (player.x > this.x) {
      this.flipX = false;
      this.facing = 'right';
    } else {
      this.flipX = true;
      this.facing = 'left';
    }
  }

  tryAttack(player) {
    const now = Date.now();
    if (now - this.lastAttackTime < this.attackCooldown) return;
    if (this.isAttacking) return;

    this.isAttacking = true;
    this.lastAttackTime = now;
    this.setVelocityX(0);

    this.setTint(0xffff00);

    this.scene.time.delayedCall(300, () => {
      const distance = Phaser.Math.Distance.Between(
        this.x, this.y,
        player.x, player.y
      );

      if (distance < this.attackRange) {
        this.scene.events.emit('enemyAttack', player, this.attack, this);
      }

      this.clearTint();
      this.isAttacking = false;
    });
  }

  takeDamage(damage, attacker) {
    if (this.isDead) return;

    const actualDamage = Math.max(1, damage - this.defense);
    this.health = Math.max(0, this.health - actualDamage);

    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => {
      if (!this.isDead) {
        this.setTint(this.tintColor);
      }
    });

    this.showDamageNumber(actualDamage);

    if (this.health <= 0) {
      this.die();
      return { killed: true, exp: this.exp, gold: this.gold };
    }

    return { killed: false };
  }

  showDamageNumber(value) {
    const damageText = this.scene.add.text(
      this.x + Phaser.Math.Between(-20, 20),
      this.y - 40,
      `-${value}`,
      {
        font: 'bold 18px Microsoft YaHei',
        fill: '#ff4444',
        stroke: '#000000',
        strokeThickness: 2
      }
    ).setOrigin(0.5);

    this.scene.tweens.add({
      targets: damageText,
      y: damageText.y - 40,
      alpha: 0,
      duration: 800,
      onComplete: () => {
        damageText.destroy();
      }
    });
  }

  die() {
    this.isDead = true;
    this.state = 'dead';

    this.setTint(0x888888);
    this.setAlpha(0.7);
    this.setVelocityX(0);
    this.body.enable = false;

    this.showDeathEffect();

    this.scene.time.delayedCall(1000, () => {
      this.destroy();
    });
  }

  showDeathEffect() {
    const particles = this.scene.add.particles(this.x, this.y, 'enemy', {
      speed: { min: -100, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      lifespan: 500,
      tint: this.tintColor,
      quantity: 10
    });

    this.scene.time.delayedCall(500, () => {
      particles.destroy();
    });
  }
}
