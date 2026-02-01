import React, { useRef, useEffect, useState, useCallback } from "react";
import "./Game.css";

const Game = () => {
  const canvasRef = useRef(null);
  const playerImageRef = useRef(null);
  const bugImageRef = useRef(null);
  const bannerImageRef = useRef(null);
  const [gameRunning, setGameRunning] = useState(true);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem("highScore")) || 0;
  });
  const [showGameOver, setShowGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const gameStateRef = useRef({
    player: {
      x: 80,
      y: 270,
      width: 90,
      height: 115,
      speed: 6,
      moveUp: false,
      moveDown: false,
      moveLeft: false,
      moveRight: false,
    },
    bullets: [],
    bugs: [],
    particles: [],
    animationId: null,
    bulletSpeed: 10,
    bugSpeed: 2,
    bugSpawnRate: 0.02,
    maxBugs: 5,
    backgroundX: 0,
    backgroundSpeed: 1,
  });

  const handleKeyDown = useCallback((e) => {
    const state = gameStateRef.current;

    // Pause/Resume with P or Escape
    if (e.key === "p" || e.key === "P" || e.key === "Escape") {
      setIsPaused((prev) => !prev);
      return;
    }

    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      state.player.moveUp = true;
    }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      state.player.moveDown = true;
    }
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      state.player.moveLeft = true;
    }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      state.player.moveRight = true;
    }
  }, []);

  const handleKeyUp = useCallback((e) => {
    const state = gameStateRef.current;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      state.player.moveUp = false;
    }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      state.player.moveDown = false;
    }
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      state.player.moveLeft = false;
    }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      state.player.moveRight = false;
    }
  }, []);

  const shootBullet = useCallback(() => {
    if (!gameRunning) return;
    const state = gameStateRef.current;
    const bulletType = Math.random() < 0.5 ? "egg" : "poop"; // Randomly choose
    state.bullets.push({
      x: state.player.x + state.player.width,
      y: state.player.y + state.player.height / 2 - 9,
      width: 18,
      height: 12,
      speed: state.bulletSpeed,
      type: bulletType,
    });
  }, [gameRunning]);

  const handleCanvasClick = useCallback(() => {
    shootBullet();
  }, [shootBullet]);

  const spawnBug = useCallback(() => {
    const state = gameStateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (
      state.bugs.length < state.maxBugs &&
      Math.random() < state.bugSpawnRate
    ) {
      const groundY = canvas.height / 2 - 75; // Middle of screen
      const roadTop = groundY + 10;
      const roadHeight = 150;

      // Define 3 lanes for bugs to spawn in
      const lanes = [
        roadTop + 20,
        roadTop + roadHeight / 2 - 45,
        roadTop + roadHeight - 130,
      ];
      const laneY = lanes[Math.floor(Math.random() * lanes.length)];

      state.bugs.push({
        x: canvas.width + 50,
        y: laneY,
        width: 90,
        height: 150,
        speed: state.bugSpeed + Math.random() * 1,
        health: 2,
        maxHealth: 2,
      });
    }
  }, []);

  const createParticles = useCallback((x, y) => {
    const state = gameStateRef.current;
    // Create egg smash effect with egg colors (yellow, white, orange)
    for (let i = 0; i < 15; i++) {
      const colors = [
        "#FFEB3B",
        "#FFF9C4",
        "#FFD54F",
        "#FFF",
        "#FFE082",
        "#FFCA28",
      ];
      state.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 40,
        size: Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }, []);

  const updatePlayer = useCallback(() => {
    const state = gameStateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const groundY = canvas.height / 2 - 75; // Middle of screen
    const roadHeight = 150;
    const roadTop = groundY + 5;
    const roadBottom = groundY + roadHeight - 5;

    if (state.player.moveUp && state.player.y > roadTop) {
      state.player.y -= state.player.speed;
    }
    if (
      state.player.moveDown &&
      state.player.y < roadBottom - state.player.height
    ) {
      state.player.y += state.player.speed;
    }
    if (state.player.moveLeft && state.player.x > 10) {
      state.player.x -= state.player.speed;
    }
    if (
      state.player.moveRight &&
      state.player.x < canvas.width * 0.65 - state.player.width
    ) {
      state.player.x += state.player.speed;
    }
  }, []);

  const updateBullets = useCallback(() => {
    const state = gameStateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    state.bullets = state.bullets.filter((bullet) => {
      bullet.x += bullet.speed;
      return bullet.x < canvas.width + bullet.width;
    });
  }, []);

  const updateBugs = useCallback(() => {
    const state = gameStateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    state.bugs = state.bugs.filter((bug) => {
      bug.x -= bug.speed;

      if (bug.x < -bug.width) {
        setLives((prev) => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameRunning(false);
            setShowGameOver(true);
            if (score > highScore) {
              const newHighScore = score;
              setHighScore(newHighScore);
              localStorage.setItem("highScore", newHighScore);
            }
          }
          return newLives;
        });
        return false;
      }
      return true;
    });
  }, [score, highScore]);

  const checkCollisions = useCallback(() => {
    const state = gameStateRef.current;

    state.bullets.forEach((bullet, bulletIndex) => {
      state.bugs.forEach((bug, bugIndex) => {
        if (
          bullet.x < bug.x + bug.width &&
          bullet.x + bullet.width > bug.x &&
          bullet.y < bug.y + bug.height &&
          bullet.y + bullet.height > bug.y
        ) {
          // Check if it's a headshot (upper 30% of bug)
          const headArea = bug.y + bug.height * 0.3;
          const isHeadshot = bullet.y + bullet.height / 2 < headArea;

          if (isHeadshot) {
            // Instant kill on headshot
            bug.health = 0;
            setScore((prev) => prev + 20); // Bonus points for headshot
          } else {
            // Body shot - reduce health
            bug.health -= 1;
            setScore((prev) => prev + 5);
          }

          // Remove bullet
          state.bullets.splice(bulletIndex, 1);

          // Remove bug if health is 0 or less
          if (bug.health <= 0) {
            createParticles(bug.x + bug.width / 2, bug.y + bug.height / 2);
            state.bugs.splice(bugIndex, 1);
          }
        }
      });
    });
  }, [createParticles]);

  const updateParticles = useCallback(() => {
    const state = gameStateRef.current;
    state.particles = state.particles.filter((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life--;
      return particle.life > 0;
    });
  }, []);

  const drawPlayer = useCallback((ctx) => {
    const state = gameStateRef.current;
    const player = state.player;

    // Draw player image if loaded, otherwise draw placeholder
    if (playerImageRef.current && playerImageRef.current.complete) {
      ctx.save();
      // Flip horizontally
      ctx.translate(player.x + player.width, player.y);
      ctx.scale(-1, 1);
      ctx.drawImage(playerImageRef.current, 0, 0, player.width, player.height);
      ctx.restore();
    } else {
      // Fallback placeholder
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
    }
  }, []);

  const drawBullets = useCallback((ctx) => {
    const state = gameStateRef.current;

    state.bullets.forEach((bullet) => {
      if (bullet.type === "poop") {
        // Draw poop emoji
        ctx.save();
        ctx.font = `${bullet.width * 1.5}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          "💩",
          bullet.x + bullet.width / 2,
          bullet.y + bullet.height / 2,
        );
        ctx.restore();
      } else {
        // Draw egg shape
        ctx.save();
        ctx.translate(
          bullet.x + bullet.width / 2,
          bullet.y + bullet.height / 2,
        );

        // Egg shell (white/cream)
        ctx.fillStyle = "#FFF8DC";
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          bullet.width / 2,
          bullet.height / 2,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        // Egg outline
        ctx.strokeStyle = "#FFE4B5";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Slight shine effect
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.beginPath();
        ctx.ellipse(
          -1,
          -2,
          bullet.width / 5,
          bullet.height / 4,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        ctx.restore();
      }
    });
  }, []);

  const drawBugs = useCallback((ctx) => {
    const state = gameStateRef.current;

    state.bugs.forEach((bug) => {
      // Draw bug image if loaded, otherwise draw placeholder
      if (bugImageRef.current && bugImageRef.current.complete) {
        ctx.drawImage(bugImageRef.current, bug.x, bug.y, bug.width, bug.height);
      } else {
        // Fallback placeholder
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
      }

      // Draw health bar above bug
      const barWidth = bug.width;
      const barHeight = 6;
      const barX = bug.x;
      const barY = bug.y - 12;

      // Background (red)
      ctx.fillStyle = "#FF0000";
      ctx.fillRect(barX, barY, barWidth, barHeight);

      // Health (green)
      const healthWidth = (bug.health / bug.maxHealth) * barWidth;
      ctx.fillStyle = bug.health === bug.maxHealth ? "#00FF00" : "#FFD700";
      ctx.fillRect(barX, barY, healthWidth, barHeight);

      // Border
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barWidth, barHeight);
    });
  }, []);

  const drawParticles = useCallback((ctx) => {
    const state = gameStateRef.current;

    state.particles.forEach((particle) => {
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = particle.life / 40;
      ctx.beginPath();
      // Use varying sizes for egg smash effect
      ctx.arc(particle.x, particle.y, particle.size || 3, 0, Math.PI * 2);
      ctx.fill();

      // Add some streaky effect for yolk
      if (particle.color.includes("#FFE") || particle.color.includes("#FFD")) {
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(
          particle.x + particle.vx * 0.5,
          particle.y + particle.vy * 0.5,
        );
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  }, []);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameRunning) return;

    const ctx = canvas.getContext("2d");
    const state = gameStateRef.current;

    // Sky gradient
    const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    skyGradient.addColorStop(0, "#87CEEB");
    skyGradient.addColorStop(0.7, "#E0F6FF");
    skyGradient.addColorStop(1, "#B0C4DE");
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Dhaka cityscape background
    const groundY = canvas.height / 2 - 75; // Middle of screen
    const roadHeight = 150;

    // Animate background scroll
    state.backgroundX -= state.backgroundSpeed;
    if (state.backgroundX < -canvas.width) {
      state.backgroundX = 0;
    }

    // Buildings above road (Dhaka style)
    const buildingsTop = [
      { x: 0, w: 80, h: 120, color: "#8B4513" },
      { x: 90, w: 60, h: 100, color: "#A0522D" },
      { x: 160, w: 100, h: 150, color: "#CD853F" },
      { x: 270, w: 70, h: 90, color: "#D2691E" },
      { x: 350, w: 90, h: 130, color: "#8B7355" },
      { x: 450, w: 80, h: 110, color: "#A0826D" },
      { x: 540, w: 110, h: 140, color: "#8B6914" },
      { x: 660, w: 75, h: 95, color: "#CD950C" },
      { x: 745, w: 85, h: 125, color: "#8B7355" },
    ];

    // Draw buildings above road (scrolling)
    buildingsTop.forEach((building, index) => {
      const x1 = building.x + state.backgroundX;
      const x2 = building.x + state.backgroundX + canvas.width;

      [x1, x2].forEach((x) => {
        ctx.fillStyle = building.color;
        ctx.fillRect(x, groundY - building.h, building.w, building.h);

        // Windows
        ctx.fillStyle = "rgba(255, 255, 200, 0.6)";
        for (let wy = groundY - building.h + 20; wy < groundY - 20; wy += 30) {
          for (let wx = x + 10; wx < x + building.w - 10; wx += 20) {
            ctx.fillRect(wx, wy, 8, 12);
          }
        }

        // Building outline
        ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, groundY - building.h, building.w, building.h);

        // Draw banner attached to building (every 3rd building)
        if (
          bannerImageRef.current &&
          bannerImageRef.current.complete &&
          index % 3 === 0
        ) {
          // Calculate dimensions maintaining original aspect ratio
          const bannerBaseWidth = building.w * 2.5;
          const aspectRatio =
            bannerImageRef.current.height / bannerImageRef.current.width;
          const bannerWidth = bannerBaseWidth;
          const bannerHeight = bannerBaseWidth * aspectRatio;
          const bannerX = x - (bannerWidth - building.w) / 2;
          const bannerY = groundY - building.h / 2 - bannerHeight / 2;

          ctx.drawImage(
            bannerImageRef.current,
            bannerX,
            bannerY,
            bannerWidth,
            bannerHeight,
          );
        }
      });
    });

    // Road/Street
    ctx.fillStyle = "#696969";
    ctx.fillRect(0, groundY, canvas.width, roadHeight);

    // Street lines
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 3;
    ctx.setLineDash([20, 15]);
    ctx.beginPath();
    ctx.moveTo(0, groundY + roadHeight / 2);
    ctx.lineTo(canvas.width, groundY + roadHeight / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Grass below road
    const grassGradient = ctx.createLinearGradient(
      0,
      groundY + roadHeight,
      0,
      canvas.height,
    );
    grassGradient.addColorStop(0, "#4CAF50");
    grassGradient.addColorStop(0.5, "#45A049");
    grassGradient.addColorStop(1, "#388E3C");
    ctx.fillStyle = grassGradient;
    ctx.fillRect(
      0,
      groundY + roadHeight,
      canvas.width,
      canvas.height - (groundY + roadHeight),
    );

    // Add grass texture with random dark green patches
    ctx.fillStyle = "rgba(46, 125, 50, 0.3)";
    for (let i = 0; i < 100; i++) {
      const x = (i * 73 + state.backgroundX * 0.5) % canvas.width;
      const y =
        groundY +
        roadHeight +
        ((i * 47) % (canvas.height - groundY - roadHeight));
      const size = 10 + (i % 15);
      ctx.fillRect(x, y, size, size);
    }

    // Add grass blades
    ctx.strokeStyle = "#2E7D32";
    ctx.lineWidth = 2;
    for (let i = 0; i < 150; i++) {
      const x = (i * 53 + state.backgroundX * 0.3) % canvas.width;
      const y =
        groundY +
        roadHeight +
        ((i * 37) % (canvas.height - groundY - roadHeight));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y - 8);
      ctx.stroke();
    }

    // Update game state (only if not paused)
    if (!isPaused) {
      updatePlayer();
      updateBullets();
      updateBugs();
      updateParticles();
      checkCollisions();
      spawnBug();
    }

    // Draw everything
    drawParticles(ctx);
    drawBugs(ctx);
    drawBullets(ctx);
    drawPlayer(ctx);

    // Draw pause overlay
    if (isPaused) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#FFF";
      ctx.font = "bold 48px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);

      ctx.font = "24px Arial";
      ctx.fillText(
        "Press P or ESC to resume",
        canvas.width / 2,
        canvas.height / 2 + 50,
      );
    }

    gameStateRef.current.animationId = requestAnimationFrame(gameLoop);
  }, [
    gameRunning,
    isPaused,
    updatePlayer,
    updateBullets,
    updateBugs,
    updateParticles,
    checkCollisions,
    spawnBug,
    drawParticles,
    drawBugs,
    drawBullets,
    drawPlayer,
  ]);

  const restartGame = () => {
    setShowGameOver(false);
    setScore(0);
    setLives(3);
    setGameRunning(true);

    const state = gameStateRef.current;
    state.player.x = 80;
    state.player.y = 270;
    state.bullets = [];
    state.bugs = [];
    state.particles = [];
    state.backgroundX = 0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = 800;
      canvas.height = 600;
    }

    // Load player image
    const img = new Image();
    img.src = "/images/player.png";
    img.onload = () => {
      playerImageRef.current = img;
    };

    // Load bug image
    const bugImg = new Image();
    bugImg.src = "/images/bug.png";
    bugImg.onload = () => {
      bugImageRef.current = bugImg;
    };

    // Load banner image
    const bannerImg = new Image();
    bannerImg.src = "/images/banner.png";
    bannerImg.onload = () => {
      bannerImageRef.current = bannerImg;
    };
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  useEffect(() => {
    if (gameRunning) {
      gameLoop();
    }

    return () => {
      if (gameStateRef.current.animationId) {
        cancelAnimationFrame(gameStateRef.current.animationId);
      }
    };
  }, [gameRunning, gameLoop]);

  return (
    <div className="game-container">
      <div className="score-board">
        <div className="score">
          Score: <span>{score}</span>
        </div>
        <div className="lives">
          Lives: <span>{lives}</span>
        </div>
        <div className="high-score">
          High Score: <span>{highScore}</span>
        </div>
        <button
          onClick={() => setIsPaused(!isPaused)}
          style={{
            padding: "8px 20px",
            fontSize: "16px",
            fontWeight: "bold",
            backgroundColor: isPaused ? "#4CAF50" : "#FF9800",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
      </div>

      <canvas ref={canvasRef} id="gameCanvas" onClick={handleCanvasClick} />

      {showGameOver && (
        <div className="game-over show">
          <h2>Game Over!</h2>
          <p>
            Your Score: <span>{score}</span>
          </p>
          <button onClick={restartGame}>Play Again</button>
        </div>
      )}

      <div className="controls">
        <p>
          Controls: Arrow Keys or WASD to move around | Click to shoot | P or
          ESC to pause
        </p>
      </div>
    </div>
  );
};

export default Game;
