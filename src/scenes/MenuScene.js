import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const background = this.add.image(this.scale.width / 2, this.scale.height / 2, 'background');
    background.setDisplaySize(this.scale.width, this.scale.height);

    const title = this.add.text(this.scale.width / 2, 150, '街机三国', {
      font: 'bold 72px Microsoft YaHei',
      fill: '#ffcc00',
      stroke: '#8b4513',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(this.scale.width / 2, 230, '横版动作闯关', {
      font: '28px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const startButton = this.add.text(this.scale.width / 2, 400, '开始游戏', {
      font: 'bold 36px Microsoft YaHei',
      fill: '#ffffff',
      backgroundColor: '#d32f2f',
      padding: { x: 40, y: 15 }
    }).setOrigin(0.5).setInteractive();

    startButton.on('pointerdown', () => {
      this.scene.start('GameScene');
    });

    startButton.on('pointerover', () => {
      startButton.setStyle({ fill: '#ffcc00', backgroundColor: '#b71c1c' });
    });

    startButton.on('pointerout', () => {
      startButton.setStyle({ fill: '#ffffff', backgroundColor: '#d32f2f' });
    });

    this.add.text(this.scale.width / 2, 500, '职业选择', {
      font: 'bold 28px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const warriorBtn = this.createCharacterButton(300, 580, '战士', '近战输出，高血量高防御', '#ff6b6b');
    const mageBtn = this.createCharacterButton(640, 580, '法师', '远程魔法，高爆发伤害', '#6b9fff');
    const archerBtn = this.createCharacterButton(980, 580, '弓箭手', '远程攻击，高机动性', '#6bff9f');

    warriorBtn.on('pointerdown', () => {
      this.game.selectedClass = 'warrior';
      this.scene.start('GameScene');
    });

    mageBtn.on('pointerdown', () => {
      this.game.selectedClass = 'mage';
      this.scene.start('GameScene');
    });

    archerBtn.on('pointerdown', () => {
      this.game.selectedClass = 'archer';
      this.scene.start('GameScene');
    });

    this.add.text(this.scale.width / 2, 680, '方向键移动 | 空格键跳跃 | J键攻击', {
      font: '16px Microsoft YaHei',
      fill: '#aaaaaa'
    }).setOrigin(0.5);
  }

  createCharacterButton(x, y, name, description, color) {
    const container = this.add.container(x, y);

    const box = this.add.rectangle(0, 0, 200, 100, Phaser.Display.Color.HexStringToColor(color).color, 0.8);
    box.setStrokeStyle(3, 0xffffff);

    const nameText = this.add.text(0, -20, name, {
      font: 'bold 24px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const descText = this.add.text(0, 10, description, {
      font: '14px Microsoft YaHei',
      fill: '#eeeeee',
      wordWrap: { width: 180 }
    }).setOrigin(0.5);

    container.add([box, nameText, descText]);
    container.setSize(200, 100);
    container.setInteractive();

    container.on('pointerover', () => {
      box.setFillStyle(Phaser.Display.Color.HexStringToColor(color).color, 1);
    });

    container.on('pointerout', () => {
      box.setFillStyle(Phaser.Display.Color.HexStringToColor(color).color, 0.8);
    });

    return container;
  }
}
