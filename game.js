// Game Configuration
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 800;
canvas.height = 600;

// Game State
let gameRunning = false;
let score = 0;
let lives = 3;
let highScore = localStorage.getItem("highScore") || 0;

// Player Object
const player = {
  x: canvas.width / 2 - 25,
  y: canvas.height - 80,
  width: 50,
  height: 60,
  speed: 5,
  moveLeft: false,
  moveRight: false,
};

// Arrays for game objects
let bullets = [];
let bugs = [];
let particles = [];

// Game Settings
const bulletSpeed = 7;
const bugSpeed = 2;
const bugSpawnRate = 0.02;
const maxBugs = 8;

// Initialize
updateScoreDisplay();

// Event Listeners
document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);
canvas.addEventListener("click", shootBullet);
document.getElementById("restartBtn").addEventListener("click", restartGame);

function handleKeyDown(e) {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    player.moveLeft = true;
  }
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    player.moveRight = true;
  }
  if (e.key === " " || e.key === "Spacebar") {
    e.preventDefault();
    shootBullet();
  }
}

function handleKeyUp(e) {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    player.moveLeft = false;
  }
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    player.moveRight = false;
  }
}

function shootBullet() {
  if (!gameRunning) return;

  bullets.push({
    x: player.x + player.width / 2 - 3,
    y: player.y,
    width: 6,
    height: 15,
    speed: bulletSpeed,
  });
}

function spawnBug() {
  if (bugs.length < maxBugs && Math.random() < bugSpawnRate) {
    bugs.push({
      x: Math.random() * (canvas.width - 40),
      y: -50,
      width: 40,
      height: 40,
      speed: bugSpeed + Math.random() * 1.5,
      health: 1,
    });
  }
}

function updatePlayer() {
  if (player.moveLeft && player.x > 0) {
    player.x -= player.speed;
  }
  if (player.moveRight && player.x < canvas.width - player.width) {
    player.x += player.speed;
  }
}

function updateBullets() {
  bullets = bullets.filter((bullet) => {
    bullet.y -= bullet.speed;
    return bullet.y > -bullet.height;
  });
}

function updateBugs() {
  bugs = bugs.filter((bug) => {
    bug.y += bug.speed;

    // Check if bug reached bottom
    if (bug.y > canvas.height) {
      lives--;
      updateScoreDisplay();
      if (lives <= 0) {
        gameOver();
      }
      return false;
    }
    return true;
  });
}

function checkCollisions() {
  bullets.forEach((bullet, bulletIndex) => {
    bugs.forEach((bug, bugIndex) => {
      if (
        bullet.x < bug.x + bug.width &&
        bullet.x + bullet.width > bug.x &&
        bullet.y < bug.y + bug.height &&
        bullet.y + bullet.height > bug.y
      ) {
        // Collision detected
        createParticles(bug.x + bug.width / 2, bug.y + bug.height / 2);
        bugs.splice(bugIndex, 1);
        bullets.splice(bulletIndex, 1);
        score += 10;
        updateScoreDisplay();
      }
    });
  });
}

function createParticles(x, y) {
  for (let i = 0; i < 8; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      life: 30,
      color: `hsl(${Math.random() * 60 + 30}, 100%, 50%)`,
    });
  }
}

function updateParticles() {
  particles = particles.filter((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life--;
    return particle.life > 0;
  });
}

function drawPlayer() {
  // Draw player as a simple character (placeholder for image)
  ctx.fillStyle = "#4CAF50";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Head
  ctx.fillStyle = "#FFE0BD";
  ctx.beginPath();
  ctx.arc(player.x + player.width / 2, player.y + 15, 12, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#000";
  ctx.fillRect(player.x + player.width / 2 - 6, player.y + 12, 3, 3);
  ctx.fillRect(player.x + player.width / 2 + 3, player.y + 12, 3, 3);

  // Gun
  ctx.fillStyle = "#333";
  ctx.fillRect(player.x + player.width / 2 - 4, player.y + 28, 8, 15);
}

function drawBullets() {
  ctx.fillStyle = "#FFD700";
  bullets.forEach((bullet) => {
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

    // Bullet glow effect
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#FFD700";
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    ctx.shadowBlur = 0;
  });
}

function drawBugs() {
  bugs.forEach((bug) => {
    // Draw bug as placeholder (will be replaced with image)
    ctx.fillStyle = "#FF4444";
    ctx.beginPath();
    ctx.ellipse(
      bug.x + bug.width / 2,
      bug.y + bug.height / 2,
      bug.width / 2,
      bug.height / 2,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Antennae
    ctx.strokeStyle = "#CC0000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bug.x + 10, bug.y + 5);
    ctx.lineTo(bug.x + 5, bug.y - 5);
    ctx.moveTo(bug.x + 30, bug.y + 5);
    ctx.lineTo(bug.x + 35, bug.y - 5);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = "#FFF";
    ctx.beginPath();
    ctx.arc(bug.x + 15, bug.y + 15, 4, 0, Math.PI * 2);
    ctx.arc(bug.x + 25, bug.y + 15, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(bug.x + 15, bug.y + 15, 2, 0, Math.PI * 2);
    ctx.arc(bug.x + 25, bug.y + 15, 2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawParticles() {
  particles.forEach((particle) => {
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = particle.life / 30;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function updateScoreDisplay() {
  document.getElementById("score").textContent = score;
  document.getElementById("lives").textContent = lives;
  document.getElementById("highScore").textContent = highScore;
}

function gameOver() {
  gameRunning = false;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highScore", highScore);
    updateScoreDisplay();
  }

  document.getElementById("finalScore").textContent = score;
  document.getElementById("gameOver").classList.add("show");
}

function restartGame() {
  document.getElementById("gameOver").classList.remove("show");

  // Reset game state
  score = 0;
  lives = 3;
  bullets = [];
  bugs = [];
  particles = [];
  player.x = canvas.width / 2 - 25;

  updateScoreDisplay();
  gameRunning = true;
  gameLoop();
}

function gameLoop() {
  if (!gameRunning) return;

  // Clear canvas
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw starfield background
  ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
  for (let i = 0; i < 50; i++) {
    const x = (i * 123) % canvas.width;
    const y = (i * 456 + Date.now() * 0.05) % canvas.height;
    ctx.fillRect(x, y, 2, 2);
  }

  // Update game state
  updatePlayer();
  updateBullets();
  updateBugs();
  updateParticles();
  checkCollisions();
  spawnBug();

  // Draw everything
  drawParticles();
  drawBugs();
  drawBullets();
  drawPlayer();

  requestAnimationFrame(gameLoop);
}

// Start game
gameRunning = true;
gameLoop();
