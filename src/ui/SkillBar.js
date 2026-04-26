import Phaser from 'phaser';

export default class SkillBar extends Phaser.GameObjects.Container {
  constructor(scene, x, y, skillCount = 4) {
    super(scene, x, y);
    scene.add.existing(this);

    this.skillCount = skillCount;
    this.skills = [];
    this.cooldowns = [];
    this.keyHints = ['J', 'K', 'L', 'U'];

    this.createSkillBar();
  }

  createSkillBar() {
    const skillSize = 60;
    const spacing = 10;

    for (let i = 0; i < this.skillCount; i++) {
      const skillX = i * (skillSize + spacing);

      const bg = this.scene.add.rectangle(
        skillX, 0, skillSize, skillSize, 0x222222
      );
      bg.setOrigin(0, 0.5);
      bg.setStrokeStyle(2, 0x666666);
      this.add(bg);

      const icon = this.scene.add.rectangle(
        skillX + 4, 0, skillSize - 8, skillSize - 8,
        this.getSkillColor(i)
      );
      icon.setOrigin(0, 0.5);
      this.add(icon);

      const keyText = this.scene.add.text(
        skillX + skillSize / 2,
        skillSize / 2 - 5,
        this.keyHints[i] || '',
        {
          font: 'bold 12px Microsoft YaHei',
          fill: '#ffffff',
          stroke: '#000000',
          strokeThickness: 2
        }
      ).setOrigin(0.5);
      this.add(keyText);

      const cooldownOverlay = this.scene.add.rectangle(
        skillX + 4, 0, skillSize - 8, skillSize - 8,
        0x000000, 0.7
      );
      cooldownOverlay.setOrigin(0, 0.5);
      cooldownOverlay.visible = false;
      this.add(cooldownOverlay);

      const cooldownText = this.scene.add.text(
        skillX + skillSize / 2, 0,
        '',
        {
          font: 'bold 20px Microsoft YaHei',
          fill: '#ffffff',
          stroke: '#000000',
          strokeThickness: 2
        }
      ).setOrigin(0.5);
      cooldownText.visible = false;
      this.add(cooldownText);

      this.skills.push({
        bg,
        icon,
        keyText,
        cooldownOverlay,
        cooldownText
      });

      this.cooldowns.push({
        isOnCooldown: false,
        startTime: 0,
        duration: 0
      });
    }
  }

  getSkillColor(index) {
    const colors = [0xff6600, 0x0066ff, 0x00ff66, 0xff00ff];
    return colors[index] || 0x666666;
  }

  useSkill(index, cooldownTime) {
    if (index < 0 || index >= this.skillCount) return false;
    if (this.cooldowns[index].isOnCooldown) return false;

    this.cooldowns[index] = {
      isOnCooldown: true,
      startTime: Date.now(),
      duration: cooldownTime
    };

    this.showSkillUsed(index);
    return true;
  }

  showSkillUsed(index) {
    const skill = this.skills[index];
    if (!skill) return;

    this.scene.tweens.add({
      targets: skill.icon,
      scale: 1.2,
      duration: 100,
      yoyo: true,
      repeat: 0
    });
  }

  update() {
    const now = Date.now();

    for (let i = 0; i < this.skillCount; i++) {
      const cooldown = this.cooldowns[i];
      const skill = this.skills[i];

      if (cooldown.isOnCooldown) {
        const elapsed = now - cooldown.startTime;
        const remaining = Math.max(0, cooldown.duration - elapsed);

        if (remaining <= 0) {
          cooldown.isOnCooldown = false;
          skill.cooldownOverlay.visible = false;
          skill.cooldownText.visible = false;
        } else {
          skill.cooldownOverlay.visible = true;
          skill.cooldownText.visible = true;
          skill.cooldownText.setText(Math.ceil(remaining / 1000).toString());

          const percentage = remaining / cooldown.duration;
          skill.cooldownOverlay.displayHeight = (skill.icon.displayHeight) * percentage;
          skill.cooldownOverlay.setOrigin(0, 1);
          skill.cooldownOverlay.y = skill.icon.y + skill.icon.displayHeight / 2;
        }
      }
    }
  }

  isOnCooldown(index) {
    if (index < 0 || index >= this.skillCount) return true;
    return this.cooldowns[index].isOnCooldown;
  }

  setSkillIcon(index, texture, frame = null) {
    if (index < 0 || index >= this.skillCount) return;
    const skill = this.skills[index];
    if (skill.icon && skill.icon.setTexture) {
      skill.icon.setTexture(texture, frame);
    }
  }
}
