// ======================================================
// CONFIGURATION
// ======================================================

const config = {
  ballRadius: 20,
  handRadius: 55,
  countdownTime: 3,
};

// ======================================================
// DIFFICULTY SETTINGS
// ======================================================

const difficultyConfig = {
    easy: {
    gravity: 0.22,
    maxBalls: 2,
    spawnInterval: 40,
    speedMultiplier: 1.004,
  },

  medium: {
    gravity: 0.28,
    maxBalls: 3,
    spawnInterval: 25,
    speedMultiplier: 1.006,
  },

  hard: {
    gravity: 0.35,
    maxBalls: 5,
    spawnInterval: 15,
    speedMultiplier: 1.008,
  },
};

// ======================================================
// GAME STATE
// ======================================================

let gameState = {
  balls: [],
  hands: [],

  score: 0,
  highScore: 0,

  gameOver: false,

  startTime: null,

  animationId: null,

  countdown: 0,
  isCountingDown: false,

  difficulty: "easy",

  lastBallSpawn: 0,
};

// ======================================================
// CANVAS
// ======================================================

const canvas =
  document.getElementById("gameCanvas");

const ctx =
  canvas.getContext("2d");

// Background canvas

const bgCanvas =
  document.getElementById("bgCanvas");

const bgCtx =
  bgCanvas.getContext("2d");

bgCanvas.width = window.innerWidth;
bgCanvas.height = window.innerHeight;

// ======================================================
// UI
// ======================================================

const overlay =
  document.getElementById("overlay");

const startButton =
  document.getElementById("startButton");

const scoreDisplay =
  document.getElementById("score");

const highScoreDisplay =
  document.getElementById("highScore");

const overlayMessage =
  document.getElementById("overlayMessage");

const loadingOverlay =
  document.getElementById("loadingOverlay");

const loadingStatus =
  document.getElementById("loadingStatus");

const difficultyDisplay =
  document.getElementById(
    "difficultyDisplay"
  );

// ======================================================
// HIGH SCORE
// ======================================================

function loadHighScore() {
  const key =
    `airJuggler_${
      gameState.difficulty
    }`;

  gameState.highScore =
    Number(
      localStorage.getItem(key)
    ) || 0;

  highScoreDisplay.textContent =
    gameState.highScore;
}

function saveHighScore() {
  const key =
    `airJuggler_${
      gameState.difficulty
    }`;

  if (
    gameState.score >
    gameState.highScore
  ) {
    gameState.highScore =
      gameState.score;

    localStorage.setItem(
      key,
      gameState.highScore
    );

    highScoreDisplay.textContent =
      gameState.highScore;
  }
}

// ======================================================
// BALL CREATION
// ======================================================

function createBall(
  x = canvas.width / 2,
  y = 100
) {
  return {
    x,
    y,

    vx:
      (Math.random() - 0.5) * 8,

    vy: -2, // was 0

    radius:
      config.ballRadius,

    trail: [],

    rotation: 0,
  };
}

function initBalls() {
  gameState.balls = [];

  gameState.balls.push(
    createBall()
  );

  gameState.lastBallSpawn = 0;
}

// ======================================================
// THEME HELPERS
// ======================================================

function getTheme() {
  const cls =
    document.body.className;

  return cls.replace(
    "theme-",
    ""
  );
}

function getBallColor() {
  const theme = getTheme();

  switch (theme) {
    case "ocean":
      return "#7de7ff";

    case "fire":
      return "#ff8844";

    case "sakura":
      return "#ffb7c5";

    case "cyberpunk":
      return "#f0ff00";

    default:
      return "#ffffff";
  }
}

// ======================================================
// BALL TRAILS
// ======================================================

function updateTrail(ball) {
  ball.trail.push({
    x: ball.x,
    y: ball.y,
  });

  if (
    ball.trail.length > 12
  ) {
    ball.trail.shift();
  }
}

function drawTrail(ball) {
  ball.trail.forEach(
    (point, index) => {
      const alpha =
        index /
        ball.trail.length;

      ctx.fillStyle =
        `rgba(
          255,
          255,
          255,
          ${alpha * 0.15}
        )`;

      ctx.beginPath();

      ctx.arc(
        point.x,
        point.y,
        ball.radius * alpha,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }
  );
}

// ======================================================
// PREMIUM BALL RENDERING
// ======================================================

function drawBall(ball) {
  drawTrail(ball);

  const color =
    getBallColor();

  ctx.save();

  ctx.shadowBlur = 25;

  ctx.shadowColor = color;

  const gradient =
    ctx.createRadialGradient(
      ball.x - 5,
      ball.y - 5,
      2,

      ball.x,
      ball.y,
      ball.radius
    );

  gradient.addColorStop(
    0,
    "#ffffff"
  );

  gradient.addColorStop(
    0.3,
    color
  );

  gradient.addColorStop(
    1,
    "#222"
  );

  ctx.fillStyle =
    gradient;

  ctx.beginPath();

  ctx.arc(
    ball.x,
    ball.y,
    ball.radius,
    0,
    Math.PI * 2
  );

  ctx.fill();

  ctx.strokeStyle =
    "rgba(255,255,255,0.6)";

  ctx.lineWidth = 2;

  ctx.stroke();

  ctx.restore();
}

// ======================================================
// BALL PHYSICS
// ======================================================

function updateBalls() {
  const diff =
    difficultyConfig[
      gameState.difficulty
    ];

  gameState.balls.forEach(
    (ball) => {
      // gravity

      ball.vy += diff.gravity;

      // progressive speed increase

      ball.vx *=
        diff.speedMultiplier;

      ball.vy *=
        diff.speedMultiplier;

      // clamp velocity

      ball.vx = Math.max(
        -18,
        Math.min(18, ball.vx)
      );

      ball.vy = Math.max(
        -24,
        Math.min(24, ball.vy)
      );

      // update position

      ball.x += ball.vx;
      ball.y += ball.vy;

      updateTrail(ball);

      // side walls

      if (
        ball.x - ball.radius <
          0 ||
        ball.x + ball.radius >
          canvas.width
      ) {
        ball.vx *= -1;

        if (
          ball.x <
          canvas.width / 2
        ) {
          ball.x =
            ball.radius;
        } else {
          ball.x =
            canvas.width -
            ball.radius;
        }
      }

      // top bounce

      if (
        ball.y - ball.radius <
        0
      ) {
        ball.y =
          ball.radius;

        ball.vy *= -0.8;
      }

      ball.rotation +=
        ball.vx * 0.02;
    }
  );
}

// ======================================================
// MULTIPLE BALLS
// ======================================================

function handleBallSpawning() {
  const diff =
    difficultyConfig[
      gameState.difficulty
    ];

  if (
    gameState.score === 0
  ) {
    return;
  }

  if (
    gameState.score -
      gameState.lastBallSpawn >=
      diff.spawnInterval &&
    gameState.balls.length <
      diff.maxBalls
  ) {
    gameState.lastBallSpawn =
      gameState.score;

    gameState.balls.push(
      createBall(
        Math.random() *
          (canvas.width - 100) +
          50,
        120
      )
    );
  }
}

// ======================================================
// COLLISIONS
// ======================================================

function checkCollisions() {
  gameState.balls.forEach(
    (ball) => {
      gameState.hands.forEach(
        (hand) => {
          const dx =
            ball.x - hand.x;

          const dy =
            ball.y - hand.y;

          const distance =
            Math.sqrt(
              dx * dx +
                dy * dy
            );

          if (
            distance <
            ball.radius +
              config.handRadius
          ) {
            const angle =
              Math.atan2(
                dy,
                dx
              );

            const speed =
              Math.max(
                8,
                Math.abs(
                  ball.vy
                )
              );

            // bounce upward

            ball.vy = -speed * 1.35;

            // horizontal response

            ball.vx +=
              dx * 0.03;

            // cap x velocity

            ball.vx =
              Math.max(
                -10,
                Math.min(
                  10,
                  ball.vx
                )
              );

            // move outside hand

            ball.x =
              hand.x +
              Math.cos(
                angle
              ) *
                (ball.radius +
                  config.handRadius);

            ball.y =
              hand.y +
              Math.sin(
                angle
              ) *
                (ball.radius +
                  config.handRadius);
          }
        }
      );
    }
  );
}

// ======================================================
// GAME OVER
// ======================================================

function checkGameOver() {
  return gameState.balls.some(
    (ball) =>
      ball.y -
        ball.radius >
      canvas.height
  );
}

// ======================================================
// SCORE
// ======================================================

function updateScore() {
  if (
    gameState.startTime &&
    !gameState.gameOver
  ) {
    gameState.score =
      Math.floor(
        (Date.now() -
          gameState.startTime) /
          1000
      );

    scoreDisplay.textContent =
      gameState.score;

    handleBallSpawning();
  }
}

// ======================================================
// HAND RENDERING
// ======================================================

function drawHands() {
  gameState.hands.forEach(
    (hand) => {
      const theme =
        getTheme();

      let color =
        "#66ccff";

      if (
        theme === "fire"
      )
        color =
          "#ff8844";

      if (
        theme === "sakura"
      )
        color =
          "#ffb7c5";

      if (
        theme ===
        "cyberpunk"
      )
        color =
          "#f0ff00";

      ctx.save();

      ctx.shadowBlur = 25;

      ctx.shadowColor =
        color;

      ctx.strokeStyle =
        color;

      ctx.lineWidth = 3;

      ctx.beginPath();

      ctx.arc(
        hand.x,
        hand.y,
        config.handRadius,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.fillStyle =
        color + "33";

      ctx.fill();

      ctx.beginPath();

      ctx.fillStyle =
        "#ffffff";

      ctx.arc(
        hand.x,
        hand.y,
        7,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
    }
  );
}

// ======================================================
// BACKGROUND EFFECTS
// ======================================================

let particles = [];

function initBgCanvas() {
  bgCanvas.width =
    window.innerWidth;

  bgCanvas.height =
    window.innerHeight;

  particles = [];

  for (
    let i = 0;
    i < 60;
    i++
  ) {
    particles.push({
      x:
        Math.random() *
        bgCanvas.width,

      y:
        Math.random() *
        bgCanvas.height,

      r:
        Math.random() * 3 +
        1,

      speed:
        Math.random() *
          0.5 +
        0.2,
    });
  }
}

window.initBgCanvas =
  initBgCanvas;

initBgCanvas();

function drawBackground() {
  bgCtx.clearRect(
    0,
    0,
    bgCanvas.width,
    bgCanvas.height
  );

  const theme =
    getTheme();

  particles.forEach(
    (p) => {
      p.y -= p.speed;

      if (p.y < 0) {
        p.y =
          bgCanvas.height;
      }

      let color =
        "rgba(255,255,255,0.08)";

      if (
        theme ===
        "ocean"
      ) {
        color =
          "rgba(100,220,255,0.08)";
      }

      if (
        theme ===
        "fire"
      ) {
        color =
          "rgba(255,120,80,0.08)";
      }

      if (
        theme ===
        "sakura"
      ) {
        color =
          "rgba(255,180,200,0.08)";
      }

      if (
        theme ===
        "cyberpunk"
      ) {
        color =
          "rgba(240,255,0,0.08)";
      }

      bgCtx.fillStyle =
        color;

      bgCtx.beginPath();

      bgCtx.arc(
        p.x,
        p.y,
        p.r,
        0,
        Math.PI * 2
      );

      bgCtx.fill();
    }
  );
}
// ======================================================
// RENDER
// ======================================================

function render() {
  drawBackground();

  const webcam =
    document.getElementById(
      "webcam"
    );

  if (
    webcam &&
    webcam.readyState ===
      webcam.HAVE_ENOUGH_DATA
  ) {
    ctx.save();

    ctx.scale(-1, 1);

    ctx.drawImage(
      webcam,
      -canvas.width,
      0,
      canvas.width,
      canvas.height
    );

    ctx.restore();

    // theme tint

    const theme =
      getTheme();

    let overlay =
      "rgba(0,0,0,0.25)";

    if (
      theme === "ocean"
    ) {
      overlay =
        "rgba(0,40,80,0.25)";
    }

    if (
      theme === "fire"
    ) {
      overlay =
        "rgba(80,20,0,0.25)";
    }

    if (
      theme === "sakura"
    ) {
      overlay =
        "rgba(255,220,230,0.08)";
    }

    if (
      theme ===
      "cyberpunk"
    ) {
      overlay =
        "rgba(40,0,60,0.25)";
    }

    ctx.fillStyle =
      overlay;

    ctx.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
    );
  } else {
    ctx.fillStyle = "#000";
    ctx.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
    );
  }

  // draw game objects

  gameState.balls.forEach(
    drawBall
  );

  drawHands();

  // countdown

  if (
    gameState.isCountingDown
  ) {
    ctx.fillStyle =
      "rgba(0,0,0,0.55)";

    ctx.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    ctx.fillStyle =
      "#ffffff";

    ctx.font =
      "bold 80px Poppins";

    ctx.textAlign =
      "center";

    ctx.textBaseline =
      "middle";

    ctx.fillText(
      Math.ceil(
        gameState.countdown
      ),
      canvas.width / 2,
      canvas.height / 2
    );
  }
}

// ======================================================
// GAME LOOP
// ======================================================

function gameLoop() {
  if (
    gameState.gameOver
  ) {
    return;
  }

  if (gameState.isCountingDown) {
  if (!gameState.countdownStart) {
    gameState.countdownStart = Date.now();
  }

  const elapsed =
    (Date.now() - gameState.countdownStart) / 1000;

  gameState.countdown =
    config.countdownTime - elapsed;

  if (gameState.countdown <= 0) {
    gameState.isCountingDown = false;
    gameState.startTime = Date.now();
    gameState.countdownStart = null;
  }
} else {
    updateBalls();

    checkCollisions();

    updateScore();

    if (
      checkGameOver()
    ) {
      endGame();
      return;
    }
  }

  render();

  gameState.animationId =
    requestAnimationFrame(
      gameLoop
    );
}

// ======================================================
// START GAME
// ======================================================

async function startGame() {
  gameState.gameOver =
    false;

  gameState.score = 0;

  gameState.startTime =
    null;

  gameState.hands = [];

  gameState.countdown =
    config.countdownTime;

  gameState.isCountingDown =
    true;

  gameState.difficulty =
    window.selectedDifficulty ||
    "easy";

  difficultyDisplay.textContent =
    gameState.difficulty.toUpperCase();

  loadHighScore();

  initBalls();

  if (
    !window
      .handTrackingInitialized
  ) {
    loadingOverlay.classList.remove(
      "hidden"
    );

    loadingStatus.textContent =
      "Requesting camera access...";

    const webcam =
      document.getElementById(
        "webcam"
      );

    loadingStatus.textContent =
      "Loading AI model...";

    const success =
      await window.handTracking.setupHandTracking(
        webcam,
        function (
          hands
        ) {
          gameState.hands =
            hands;
        }
      );

    loadingOverlay.classList.add(
      "hidden"
    );

    if (!success) {
      overlayMessage.innerHTML =
        `
          <div class="overlay-title">
            Camera Required
          </div>
        `;

      overlay.classList.remove(
        "hidden"
      );

      return;
    }

    window.handTracking.startDetection();

    window.handTrackingInitialized =
      true;
  }

  overlay.classList.add(
    "hidden"
  );

  gameLoop();
}

// ======================================================
// END GAME
// ======================================================

function endGame() {
  gameState.gameOver =
    true;

  cancelAnimationFrame(
    gameState.animationId
  );

  saveHighScore();

  let emoji = "💪";

  if (
    gameState.score >= 60
  ) {
    emoji = "👑";
  } else if (
    gameState.score >= 30
  ) {
    emoji = "🔥";
  } else if (
    gameState.score >= 15
  ) {
    emoji = "👏";
  }

  overlayMessage.innerHTML =
    `
    <div class="overlay-icon">
      ${emoji}
    </div>

    <div class="overlay-title">
      Game Over
    </div>

    <div class="overlay-sub">
      You survived
      <strong>
        ${gameState.score}s
      </strong>
      <br><br>
      Best:
      <strong>
        ${gameState.highScore}s
      </strong>
    </div>
  `;

  startButton.textContent =
    "Play Again";

  overlay.classList.remove(
    "hidden"
  );
}

// ======================================================
// EVENTS
// ======================================================

startButton.addEventListener(
  "click",
  startGame
);

window.addEventListener(
  "resize",
  () => {
    bgCanvas.width =
      window.innerWidth;

    bgCanvas.height =
      window.innerHeight;
  }
);

// ======================================================
// TENSORFLOW LOADING
// ======================================================

function checkTensorFlowLoaded() {
  if (
    typeof tf !==
      "undefined" &&
    typeof handPoseDetection !==
      "undefined"
  ) {
    loadingOverlay.classList.add(
      "hidden"
    );
  } else {
    setTimeout(
      checkTensorFlowLoaded,
      100
    );
  }
}

if (
  document.readyState ===
  "loading"
) {
  document.addEventListener(
    "DOMContentLoaded",
    checkTensorFlowLoaded
  );
} else {
  checkTensorFlowLoaded();
}

// ======================================================
// INITIALIZE
// ======================================================

loadHighScore();

render();
