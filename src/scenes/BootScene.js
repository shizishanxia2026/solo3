import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.image('logo', 'https://labs.phaser.io/assets/sprites/phaser3-logo.png');
  }

  create() {
    this.add.text(this.scale.width / 2, this.scale.height / 2, '加载中...', {
      font: '32px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    this.time.delayedCall(1000, () => {
      this.scene.start('PreloadScene');
    });
  }
}
