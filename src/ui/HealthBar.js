import Phaser from 'phaser';

export default class HealthBar extends Phaser.GameObjects.Container {
  constructor(scene, x, y, config = {}) {
    super(scene, x, y);
    scene.add.existing(this);

    this.width = config.width || 200;
    this.height = config.height || 24;
    this.maxValue = config.maxValue || 100;
    this.currentValue = config.currentValue || this.maxValue;
    this.showText = config.showText !== false;
    this.backgroundColor = config.backgroundColor || 0x333333;
    this.barColor = config.barColor || 0x00ff00;
    this.borderColor = config.borderColor || 0xffffff;
    this.label = config.label || '';

    this.createBar();
  }

  createBar() {
    this.bgRect = this.scene.add.rectangle(
      0, 0,
      this.width, this.height,
      this.backgroundColor
    );
    this.bgRect.setOrigin(0, 0.5);
    this.bgRect.setStrokeStyle(2, this.borderColor);
    this.add(this.bgRect);

    this.bar = this.scene.add.rectangle(
      0, 0,
      this.width - 4, this.height - 4,
      this.barColor
    );
    this.bar.setOrigin(0, 0.5);
    this.add(this.bar);

    if (this.showText) {
      this.valueText = this.scene.add.text(
        this.width / 2, 0,
        `${this.currentValue}/${this.maxValue}`,
        {
          font: 'bold 14px Microsoft YaHei',
          fill: '#ffffff',
          stroke: '#000000',
          strokeThickness: 2
        }
      ).setOrigin(0.5);
      this.add(this.valueText);

      if (this.label) {
        this.labelText = this.scene.add.text(
          -10, 0,
          this.label,
          {
            font: 'bold 14px Microsoft YaHei',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 2
          }
        ).setOrigin(1, 0.5);
        this.add(this.labelText);
      }
    }
  }

  setMaxValue(value) {
    this.maxValue = value;
    this.updateBar();
  }

  setValue(value) {
    this.currentValue = Math.max(0, Math.min(this.maxValue, value));
    this.updateBar();
  }

  setBarColor(color) {
    this.barColor = color;
    this.bar.fillColor = color;
  }

  updateBar() {
    const percentage = this.currentValue / this.maxValue;
    const newWidth = (this.width - 4) * percentage;

    this.scene.tweens.add({
      targets: this.bar,
      displayWidth: newWidth,
      duration: 200,
      ease: 'Linear'
    });

    if (this.showText && this.valueText) {
      this.valueText.setText(`${Math.ceil(this.currentValue)}/${this.maxValue}`);
    }

    this.updateColor();
  }

  updateColor() {
    const percentage = this.currentValue / this.maxValue;
    if (percentage <= 0.25) {
      this.setBarColor(0xff0000);
    } else if (percentage <= 0.5) {
      this.setBarColor(0xffaa00);
    } else {
      this.setBarColor(0x00ff00);
    }
  }

  getValue() {
    return this.currentValue;
  }

  getPercentage() {
    return this.currentValue / this.maxValue;
  }
}
