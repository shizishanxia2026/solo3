import Phaser from 'phaser';
import Player from '../characters/Player';
import Enemy from '../characters/Enemy';
import HealthBar from '../ui/HealthBar';
import SkillBar from '../ui/SkillBar';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.player = null;
    this.enemies = [];
    this.level = 1;
    this.exp = 0;
    this.expToNextLevel = 100;
    this.gold = 0;
    this.score = 0;

    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      J: Phaser.Input.Keyboard.KeyCodes.J,
      K: Phaser.Input.Keyboard.KeyCodes.K,
      L: Phaser.Input.Keyboard.KeyCodes.L,
      U: Phaser.Input.Keyboard.KeyCodes.U,
      ESC: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    this.createBackground();
    this.createGround();
    this.createPlayer();
    this.createEnemies();
    this.createUI();
    this.setupEvents();
    this.createCamera();

    this.isPaused = false;
  }

  createBackground() {
    const bg = this.add.tileSprite(
      0, 0,
      this.scale.width, this.scale.height,
      'background'
    );
    bg.setOrigin(0, 0);
    bg.setScrollFactor(0);
    this.bg = bg;

    this.add.text(20, 20, '街机三国 - 关卡 1', {
      font: 'bold 20px Microsoft YaHei',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3
    }).setScrollFactor(0);
  }

  createGround() {
    const platform = this.physics.add.staticGroup();

    platform.create(640, 680, 'ground')
      .setScale(4)
      .refreshBody();

    this.ground = platform;

    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(400, 560, 'ground').setScale(1).refreshBody();
    this.platforms.create(800, 480, 'ground').setScale(1).refreshBody();
    this.platforms.create(1000, 560, 'ground').setScale(1).refreshBody();
  }

  createPlayer() {
    const selectedClass = this.game.selectedClass || 'warrior';
    this.player = new Player(this, 200, 500, selectedClass);

    this.physics.add.collider(this.player, this.ground);
    this.physics.add.collider(this.player, this.platforms);
  }

  createEnemies() {
    const enemyTypes = ['normal', 'normal', 'normal', 'elite'];

    for (let i = 0; i < 4; i++) {
      const x = 600 + i * 150;
      const y = 600;
      const type = enemyTypes[i] || 'normal';

      const enemy = new Enemy(this, x, y, type);
      this.enemies.push(enemy);

      this.physics.add.collider(enemy, this.ground);
      this.physics.add.collider(enemy, this.platforms);
    }

    const boss = new Enemy(this, 1000, 500, 'boss');
    this.enemies.push(boss);
    this.physics.add.collider(boss, this.ground);
    this.physics.add.collider(boss, this.platforms);
  }

  createUI() {
    this.playerHealthBar = new HealthBar(this, 50, 80, {
      width: 250,
      height: 28,
      maxValue: this.player.maxHealth,
      currentValue: this.player.health,
      label: '生命'
    });
    this.playerHealthBar.setScrollFactor(0);

    this.playerManaBar = new HealthBar(this, 50, 120, {
      width: 250,
      height: 20,
      maxValue: this.player.maxMana,
      currentValue: this.player.mana,
      barColor: 0x0066ff,
      label: '法力'
    });
    this.playerManaBar.setScrollFactor(0);

    this.skillBar = new SkillBar(this, 450, this.scale.height - 50, 4);
    this.skillBar.setScrollFactor(0);

    this.expBar = new HealthBar(this, this.scale.width - 280, 80, {
      width: 200,
      height: 16,
      maxValue: this.expToNextLevel,
      currentValue: this.exp,
      barColor: 0xffff00,
      showText: false
    });
    this.expBar.setScrollFactor(0);

    this.levelText = this.add.text(
      this.scale.width - 50, 80,
      `Lv.${this.level}`,
      {
        font: 'bold 24px Microsoft YaHei',
        fill: '#ffcc00',
        stroke: '#8b4513',
        strokeThickness: 3
      }
    ).setOrigin(1, 0.5).setScrollFactor(0);

    this.goldText = this.add.text(
      this.scale.width - 50, 120,
      `💰 ${this.gold}`,
      {
        font: 'bold 18px Microsoft YaHei',
        fill: '#ffd700',
        stroke: '#000000',
        strokeThickness: 2
      }
    ).setOrigin(1, 0.5).setScrollFactor(0);

    this.scoreText = this.add.text(
      this.scale.width / 2, 80,
      `分数: ${this.score}`,
      {
        font: 'bold 20px Microsoft YaHei',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3
      }
    ).setOrigin(0.5).setScrollFactor(0);

    this.helpText = this.add.text(
      20, this.scale.height - 80,
      '方向键: 移动 | 空格: 跳跃 | J/K/L/U: 攻击/技能 | ESC: 暂停',
      {
        font: '14px Microsoft YaHei',
        fill: '#aaaaaa'
      }
    ).setScrollFactor(0);
  }

  setupEvents() {
    this.events.on('enemyAttack', (player, damage, enemy) => {
      this.handleEnemyAttack(player, damage, enemy);
    });
  }

  createCamera() {
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, this.scale.width, this.scale.height);
  }

  handlePlayerAttack() {
    const aliveEnemies = this.enemies.filter(e => !e.isDead);

    this.player.attack(aliveEnemies, (target, damage, attacker) => {
      const result = target.takeDamage(damage, attacker);
      if (result && result.killed) {
        this.onEnemyKilled(target);
      }
    });
  }

  handlePlayerSkill(skillIndex) {
    const aliveEnemies = this.enemies.filter(e => !e.isDead);

    const skillCooldowns = [0, 2000, 3000, 5000];
    const cooldown = skillCooldowns[skillIndex] || 1000;

    if (this.skillBar.isOnCooldown(skillIndex)) {
      return;
    }

    const success = this.player.useSkill(skillIndex, aliveEnemies, (target, damage, attacker) => {
      const result = target.takeDamage(damage, attacker);
      if (result && result.killed) {
        this.onEnemyKilled(target);
      }
    });

    if (success && cooldown > 0) {
      this.skillBar.useSkill(skillIndex, cooldown);
    }
  }

  handleEnemyAttack(player, damage, enemy) {
    const isDead = player.takeDamage(damage);

    if (isDead) {
      this.gameOver(false);
    }
  }

  onEnemyKilled(enemy) {
    this.exp += enemy.exp;
    this.gold += enemy.gold;
    this.score += enemy.type === 'boss' ? 1000 : 100;

    this.updateUI();

    while (this.exp >= this.expToNextLevel) {
      this.levelUp();
    }

    const aliveCount = this.enemies.filter(e => !e.isDead).length;
    if (aliveCount === 0) {
      this.levelComplete();
    }
  }

  levelUp() {
    this.exp -= this.expToNextLevel;
    this.level++;
    this.expToNextLevel = Math.floor(this.expToNextLevel * 1.5);

    this.player.maxHealth += 20;
    this.player.health = this.player.maxHealth;
    this.player.maxMana += 10;
    this.player.mana = this.player.maxMana;
    this.player.attack += 5;
    this.player.defense += 2;

    this.showLevelUpEffect();

    this.updateUI();
  }

  showLevelUpEffect() {
    const levelUpText = this.add.text(
      this.player.x,
      this.player.y - 80,
      '升级!',
      {
        font: 'bold 48px Microsoft YaHei',
        fill: '#ffcc00',
        stroke: '#8b4513',
        strokeThickness: 6
      }
    ).setOrigin(0.5);

    this.tweens.add({
      targets: levelUpText,
      y: levelUpText.y - 100,
      alpha: 0,
      scale: 1.5,
      duration: 1500,
      onComplete: () => {
        levelUpText.destroy();
      }
    });

    this.player.setTint(0xffff00);
    this.time.delayedCall(500, () => {
      this.player.clearTint();
    });
  }

  updateUI() {
    this.playerHealthBar.setMaxValue(this.player.maxHealth);
    this.playerHealthBar.setValue(this.player.health);

    this.playerManaBar.setMaxValue(this.player.maxMana);
    this.playerManaBar.setValue(this.player.mana);

    this.expBar.setMaxValue(this.expToNextLevel);
    this.expBar.setValue(this.exp);

    this.levelText.setText(`Lv.${this.level}`);
    this.goldText.setText(`💰 ${this.gold}`);
    this.scoreText.setText(`分数: ${this.score}`);
  }

  levelComplete() {
    this.isPaused = true;

    const overlay = this.add.rectangle(
      this.scale.width / 2, this.scale.height / 2,
      this.scale.width, this.scale.height,
      0x000000, 0.7
    ).setScrollFactor(0);

    const title = this.add.text(
      this.scale.width / 2, this.scale.height / 2 - 100,
      '关卡完成!',
      {
        font: 'bold 64px Microsoft YaHei',
        fill: '#ffcc00',
        stroke: '#8b4513',
        strokeThickness: 6
      }
    ).setOrigin(0.5).setScrollFactor(0);

    const statsText = this.add.text(
      this.scale.width / 2, this.scale.height / 2,
      `获得金币: ${this.gold}\n当前分数: ${this.score}`,
      {
        font: 'bold 28px Microsoft YaHei',
        fill: '#ffffff',
        align: 'center'
      }
    ).setOrigin(0.5).setScrollFactor(0);

    const continueBtn = this.add.text(
      this.scale.width / 2, this.scale.height / 2 + 100,
      '点击继续',
      {
        font: 'bold 32px Microsoft YaHei',
        fill: '#ffffff',
        backgroundColor: '#4CAF50',
        padding: { x: 30, y: 15 }
      }
    ).setOrigin(0.5).setScrollFactor(0).setInteractive();

    continueBtn.on('pointerdown', () => {
      this.scene.restart();
    });
  }

  gameOver(win) {
    this.isPaused = true;

    const overlay = this.add.rectangle(
      this.scale.width / 2, this.scale.height / 2,
      this.scale.width, this.scale.height,
      0x000000, 0.8
    ).setScrollFactor(0);

    const title = this.add.text(
      this.scale.width / 2, this.scale.height / 2 - 100,
      win ? '胜利!' : '游戏结束',
      {
        font: 'bold 64px Microsoft YaHei',
        fill: win ? '#ffcc00' : '#ff4444',
        stroke: '#000000',
        strokeThickness: 6
      }
    ).setOrigin(0.5).setScrollFactor(0);

    const finalScore = this.add.text(
      this.scale.width / 2, this.scale.height / 2,
      `最终分数: ${this.score}`,
      {
        font: 'bold 32px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5).setScrollFactor(0);

    const restartBtn = this.add.text(
      this.scale.width / 2, this.scale.height / 2 + 80,
      '重新开始',
      {
        font: 'bold 28px Microsoft YaHei',
        fill: '#ffffff',
        backgroundColor: '#2196F3',
        padding: { x: 30, y: 15 }
      }
    ).setOrigin(0.5).setScrollFactor(0).setInteractive();

    const menuBtn = this.add.text(
      this.scale.width / 2, this.scale.height / 2 + 160,
      '返回主菜单',
      {
        font: 'bold 24px Microsoft YaHei',
        fill: '#ffffff',
        backgroundColor: '#666666',
        padding: { x: 25, y: 12 }
      }
    ).setOrigin(0.5).setScrollFactor(0).setInteractive();

    restartBtn.on('pointerdown', () => {
      this.scene.restart();
    });

    menuBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
  }

  togglePause() {
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.pauseOverlay = this.add.rectangle(
        this.scale.width / 2, this.scale.height / 2,
        this.scale.width, this.scale.height,
        0x000000, 0.6
      ).setScrollFactor(0);

      this.pauseText = this.add.text(
        this.scale.width / 2, this.scale.height / 2,
        '游戏暂停\n按 ESC 继续',
        {
          font: 'bold 36px Microsoft YaHei',
          fill: '#ffffff',
          align: 'center'
        }
      ).setOrigin(0.5).setScrollFactor(0);
    } else {
      if (this.pauseOverlay) {
        this.pauseOverlay.destroy();
        this.pauseText.destroy();
      }
    }
  }

  update(time, delta) {
    if (this.isPaused) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
        this.togglePause();
      }
      return;
    }

    this.updatePlayerInput();
    this.updatePlayer();
    this.updateEnemies(delta);
    this.updateUI();
    this.skillBar.update();

    this.bg.tilePositionX = this.cameras.main.scrollX * 0.3;

    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      this.togglePause();
    }
  }

  updatePlayerInput() {
    if (this.keys.left.isDown) {
      this.player.move('left');
    } else if (this.keys.right.isDown) {
      this.player.move('right');
    } else {
      this.player.move('none');
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      this.player.jump();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) {
      this.handlePlayerAttack();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.K)) {
      this.handlePlayerSkill(1);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.L)) {
      this.handlePlayerSkill(2);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.U)) {
      this.handlePlayerSkill(3);
    }
  }

  updatePlayer() {
    this.player.update();
  }

  updateEnemies(delta) {
    this.enemies.forEach(enemy => {
      if (!enemy.isDead) {
        enemy.updateAI(this.player, delta);
      }
    });
  }
}
