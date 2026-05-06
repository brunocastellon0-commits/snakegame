const CELL = 20;
const COLS = 25;
const ROWS = 25;
const W = COLS * CELL;
const H = ROWS * CELL;

class SnakeScene extends Phaser.Scene {
  constructor() { super('Snake'); }

  create() {
    this.snake = [{ x: 12, y: 12 }];
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this.score = 0;
    this.gameOver = false;
    this.speed = 150;

    this.graphics = this.add.graphics();

    this.scoreText = this.add.text(W / 2, 15, 'Score: 0', {
      fontSize: '18px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);

    this.statusText = this.add.text(W / 2, H / 2, '', {
      fontSize: '22px', fontFamily: 'monospace', color: '#e74c3c'
    }).setOrigin(0.5).setDepth(1);

    this.spawnFood();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');

    this.time.addEvent({
      delay: this.speed,
      callback: this.step,
      callbackScope: this,
      loop: true
    });

    this.drawGrid();
  }

  drawGrid() {
    this.gridGraphics = this.add.graphics();
    this.gridGraphics.lineStyle(0.5, 0x333366, 1);
    for (let c = 0; c <= COLS; c++) {
      this.gridGraphics.moveTo(c * CELL, 30);
      this.gridGraphics.lineTo(c * CELL, H);
    }
    for (let r = 1; r <= ROWS; r++) {
      this.gridGraphics.moveTo(0, r * CELL);
      this.gridGraphics.lineTo(W, r * CELL);
    }
    this.gridGraphics.strokePath();
  }

  spawnFood() {
    let pos;
    do {
      pos = {
        x: Phaser.Math.Between(0, COLS - 1),
        y: Phaser.Math.Between(2, ROWS - 1)
      };
    } while (this.snake.some(s => s.x === pos.x && s.y === pos.y));
    this.food = pos;
  }

  step() {
    if (this.gameOver) return;

    // Leer dirección
    if (this.cursors.left.isDown  || this.wasd.A.isDown) this.tryDir(-1, 0);
    else if (this.cursors.right.isDown || this.wasd.D.isDown) this.tryDir(1, 0);
    else if (this.cursors.up.isDown   || this.wasd.W.isDown) this.tryDir(0, -1);
    else if (this.cursors.down.isDown  || this.wasd.S.isDown) this.tryDir(0, 1);

    this.dir = { ...this.nextDir };

    const head = {
      x: this.snake[0].x + this.dir.x,
      y: this.snake[0].y + this.dir.y
    };

    // Colisión con paredes
    if (head.x < 0 || head.x >= COLS || head.y < 2 || head.y >= ROWS) {
      return this.endGame();
    }

    // Colisión consigo misma
    if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
      return this.endGame();
    }

    this.snake.unshift(head);

    // Comer comida
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score++;
      this.scoreText.setText('Score: ' + this.score);
      this.spawnFood();
    } else {
      this.snake.pop();
    }

    this.draw();
  }

  tryDir(dx, dy) {
    // No permitir ir en dirección opuesta
    if (this.dir.x !== -dx || this.dir.y !== -dy) {
      this.nextDir = { x: dx, y: dy };
    }
  }

  draw() {
    this.graphics.clear();

    // Comida
    this.graphics.fillStyle(0xe74c3c);
    this.graphics.fillRect(
      this.food.x * CELL + 2,
      this.food.y * CELL + 2,
      CELL - 4, CELL - 4
    );

    // Serpiente
    this.snake.forEach((seg, i) => {
      const color = i === 0 ? 0x2ecc71 : 0x27ae60;
      this.graphics.fillStyle(color);
      this.graphics.fillRect(
        seg.x * CELL + 1,
        seg.y * CELL + 1,
        CELL - 2, CELL - 2
      );
    });
  }

  endGame() {
    this.gameOver = true;
    this.statusText.setText('Game Over!\nPresiona R para reiniciar');
    this.input.keyboard.once('keydown-R', () => {
      this.scene.restart();
    });
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: W,
  height: H,
  backgroundColor: '#1a1a2e',
  scene: SnakeScene
});