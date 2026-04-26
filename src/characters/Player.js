import Phaser from 'phaser';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, characterClass = 'warrior') {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.characterClass = characterClass;
    this.initStats();

    this.setCollideWorldBounds(true);
    this.setBounce(0.2);
    this.setScale(2);

    this.isAttacking = false;
    this.isJumping = false;
    this.facing = 'right';
    this.comboCount = 0;
    this.lastAttackTime = 0;
    this.comboTimeout = 1000;

    this.maxHealth = this.health;
    this.maxMana = this.mana;

    this.setupAnimations();
  }

  initStats() {
    const stats = {
      warrior: {
        health: 200,
        mana: 50,
        attack: 25,
        defense: 20,
        speed: 180,
        attackRange: 80,
        attackCooldown: 400
      },
      mage: {
        health: 100,
        mana: 200,
        attack: 35,
        defense: 10,
        speed: 160,
        attackRange: 200,
        attackCooldown: 600
      },
      archer: {
        health: 120,
        mana: 100,
        attack: 30,
        defense: 12,
        speed: 220,
        attackRange: 250,
        attackCooldown: 500
      }
    };

    const classStats = stats[this.characterClass] || stats.warrior;
    Object.assign(this, classStats);
  }

  setupAnimations() {
    this.on('animationcomplete', (anim) => {
      if (anim.key === 'attack') {
        this.isAttacking = false;
      }
    });
  }

  move(direction) {
    if (this.isAttacking) return;

    if (direction === 'left') {
      this.setVelocityX(-this.speed);
      this.flipX = true;
      this.facing = 'left';
      if (!this.isJumping) {
        this.anims.play('left', true);
      }
    } else if (direction === 'right') {
      this.setVelocityX(this.speed);
      this.flipX = false;
      this.facing = 'right';
      if (!this.isJumping) {
        this.anims.play('right', true);
      }
    } else {
      this.setVelocityX(0);
      if (!this.isJumping && !this.isAttacking) {
        this.anims.play('turn');
      }
    }
  }

  jump() {
    if (this.body.touching.down) {
      this.setVelocityY(-500);
      this.isJumping = true;
    }
  }

  attack(targets, attackCallback) {
    const now = Date.now();
    
    if (this.isAttacking) return false;
    if (now - this.lastAttackTime < this.attackCooldown) return false;

    this.isAttacking = true;
    this.lastAttackTime = now;

    if (now - this.lastAttackTime > this.comboTimeout) {
      this.comboCount = 0;
    }
    this.comboCount++;

    this.anims.play('attack', true);

    const comboMultiplier = 1 + (this.comboCount * 0.2);
    const damage = Math.floor(this.attack * comboMultiplier);

    const attackDir = this.facing === 'right' ? 1 : -1;
    const attackX = this.x + (this.attackRange * attackDir);

    targets.forEach(target => {
      const distance = Phaser.Math.Distance.Between(
        this.x, this.y,
        target.x, target.y
      );

      const sameDir = (attackDir > 0 && target.x > this.x) || 
                      (attackDir < 0 && target.x < this.x);

      if (distance < this.attackRange && sameDir) {
        if (attackCallback) {
          attackCallback(target, damage, this);
        }
        this.showAttackEffect(target);
      }
    });

    this.showCombo();

    this.scene.time.delayedCall(200, () => {
      this.isAttacking = false;
    });

    return true;
  }

  useSkill(skillIndex, targets, skillCallback) {
    if (this.mana < 20) return false;

    this.mana -= 20;

    const now = Date.now();
    this.isAttacking = true;

    const skillDamage = this.attack * 2;
    const skillRange = this.attackRange * 1.5;

    targets.forEach(target => {
      const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
      if (distance < skillRange) {
        if (skillCallback) {
          skillCallback(target, skillDamage, this);
        }
        this.showSkillEffect(target, skillIndex);
      }
    });

    this.scene.time.delayedCall(500, () => {
      this.isAttacking = false;
    });

    return true;
  }

  takeDamage(damage) {
    const actualDamage = Math.max(1, damage - this.defense);
    this.health = Math.max(0, this.health - actualDamage);

    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => {
      this.clearTint();
    });

    this.showDamageNumber(actualDamage, 'damage');

    return this.health <= 0;
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
    this.showDamageNumber(amount, 'heal');
  }

  restoreMana(amount) {
    this.mana = Math.min(this.maxMana, this.mana + amount);
  }

  showAttackEffect(target) {
    const effect = this.scene.add.sprite(target.x, target.y, 'player');
    effect.setScale(1.5);
    effect.setAlpha(0.7);
    effect.setTint(0xffff00);

    this.scene.tweens.add({
      targets: effect,
      alpha: 0,
      scale: 2,
      duration: 200,
      onComplete: () => {
        effect.destroy();
      }
    });
  }

  showSkillEffect(target, skillIndex) {
    const colors = [0xff6600, 0x00ffff, 0xff00ff];
    const effect = this.scene.add.circle(
      target.x, target.y, 50, colors[skillIndex] || 0xff6600, 0.6
    );

    this.scene.tweens.add({
      targets: effect,
      alpha: 0,
      scale: 2,
      duration: 500,
      onComplete: () => {
        effect.destroy();
      }
    });
  }

  showCombo() {
    if (this.comboCount > 1) {
      const comboText = this.scene.add.text(
        this.x,
        this.y - 60,
        `${this.comboCount} 连击!`,
        {
          font: 'bold 24px Microsoft YaHei',
          fill: '#ffcc00',
          stroke: '#ff6600',
          strokeThickness: 3
        }
      ).setOrigin(0.5);

      this.scene.tweens.add({
        targets: comboText,
        y: comboText.y - 30,
        alpha: 0,
        duration: 800,
        onComplete: () => {
          comboText.destroy();
        }
      });
    }
  }

  showDamageNumber(value, type) {
    const isHeal = type === 'heal';
    const color = isHeal ? '#00ff00' : '#ff4444';
    const prefix = isHeal ? '+' : '-';

    const damageText = this.scene.add.text(
      this.x + Phaser.Math.Between(-20, 20),
      this.y - 40,
      `${prefix}${value}`,
      {
        font: 'bold 20px Microsoft YaHei',
        fill: color,
        stroke: '#000000',
        strokeThickness: 2
      }
    ).setOrigin(0.5);

    this.scene.tweens.add({
      targets: damageText,
      y: damageText.y - 50,
      alpha: 0,
      duration: 1000,
      onComplete: () => {
        damageText.destroy();
      }
    });
  }

  update() {
    if (this.body.touching.down) {
      this.isJumping = false;
    }
  }
}
