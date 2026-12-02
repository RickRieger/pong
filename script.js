// Pong, as a playable game.
//
// The 2021 exercise moved the computer paddle up and down and (with the
// 2026 fix) bounced the ball off the walls. In 2026 the instructor's four
// reach tasks were added to turn it into a game: the ball bounces off the
// paddles, a missed ball scores a point and is served again, the computer
// paddle follows the ball, and you control the left paddle.

// Size of the game area (in px)
const GAME_AREA_WIDTH = 700;
const GAME_AREA_HEIGHT = 500;

// Size of the paddles (in px)
const PADDLE_HEIGHT = 100;
const PADDLE_WIDTH = 20;

// Size of the ball (in px)
const BALL_SIZE = 20;

// Speeds are in pixels per SECOND, and each frame moves things by
// speed * (seconds since the last frame). That way the game runs at the
// same speed on 60 Hz and 120 Hz screens.
const PLAYER_SPEED = 450;
const COMPUTER_MAX_SPEED = 290;   // slower than a fast ball, so it can be beaten
const SERVE_SPEED = 330;
const MAX_BALL_SPEED = 850;
const SPEED_UP_PER_HIT = 1.06;    // the ball gets 6% faster on every paddle hit
const MAX_BOUNCE_ANGLE = Math.PI / 3;   // 60 degrees, at the very end of a paddle
const WINNING_SCORE = 7;
const PAUSE_AFTER_POINT = 900;    // milliseconds

// Elements
const gameArea = document.querySelector('.game-area');
const playerPaddle = document.querySelector('.player-paddle');
const computerPaddle = document.querySelector('.computer-paddle');
const ball = document.querySelector('.ball');
const message = document.querySelector('.message');
const playerScoreText = document.querySelector('.player-score');
const computerScoreText = document.querySelector('.computer-score');

// Game state
const PADDLE_START = (GAME_AREA_HEIGHT - PADDLE_HEIGHT) / 2;
let playerPaddleYPosition = PADDLE_START;
let computerPaddleYPosition = PADDLE_START;
let ballXPosition = 0;
let ballYPosition = 0;
let ballXVelocity = 0;
let ballYVelocity = 0;
let playerScore = 0;
let computerScore = 0;

// 'ready' (waiting to start), 'playing', 'paused', 'point' (short pause
// after a score) or 'over'
let state = 'ready';

// Which movement keys are held down, and where the mouse or finger is
// (null when it hasn't moved over the game area)
const keysDown = new Set();
let pointerY = null;

// ----- Helpers -----

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function centerBall() {
    ballXPosition = (GAME_AREA_WIDTH - BALL_SIZE) / 2;
    ballYPosition = (GAME_AREA_HEIGHT - BALL_SIZE) / 2;
    ballXVelocity = 0;
    ballYVelocity = 0;
}

// Send the ball from the middle toward one side (+1 = right, -1 = left)
// at a random angle up to 30 degrees, so no two serves are the same.
function serve(direction) {
    centerBall();
    const angle = (Math.random() * 2 - 1) * (Math.PI / 6);
    ballXVelocity = direction * SERVE_SPEED * Math.cos(angle);
    ballYVelocity = SERVE_SPEED * Math.sin(angle);
    state = 'playing';
    message.textContent = '';
}

function showScores() {
    playerScoreText.textContent = playerScore;
    computerScoreText.textContent = computerScore;
}

function startNewGame() {
    playerScore = 0;
    computerScore = 0;
    showScores();
    serve(Math.random() < 0.5 ? -1 : 1);
}

// The ball hit a paddle. Where it hit decides the new angle: the middle
// sends it straight back, the ends send it off at up to 60 degrees.
// That's what lets you aim.
function bounceOffPaddle(paddleYPosition, direction) {
    const ballCenter = ballYPosition + BALL_SIZE / 2;
    const paddleCenter = paddleYPosition + PADDLE_HEIGHT / 2;
    const offset = clamp((ballCenter - paddleCenter) / ((PADDLE_HEIGHT + BALL_SIZE) / 2), -1, 1);
    const angle = offset * MAX_BOUNCE_ANGLE;
    const speed = Math.min(Math.hypot(ballXVelocity, ballYVelocity) * SPEED_UP_PER_HIT, MAX_BALL_SPEED);
    ballXVelocity = direction * speed * Math.cos(angle);
    ballYVelocity = speed * Math.sin(angle);
}

function overlapsPaddle(paddleYPosition) {
    return ballYPosition + BALL_SIZE >= paddleYPosition &&
        ballYPosition <= paddleYPosition + PADDLE_HEIGHT;
}

function scorePoint(scorer) {
    if (scorer === 'player') {
        playerScore++;
    } else {
        computerScore++;
    }
    showScores();
    centerBall();

    if (playerScore === WINNING_SCORE || computerScore === WINNING_SCORE) {
        state = 'over';
        const result = playerScore > computerScore ? 'You win!' : 'The computer wins.';
        message.textContent = `${result} ${playerScore}–${computerScore}. Press any key or tap to play again.`;
        return;
    }

    // Short pause, then serve toward whoever just lost the point
    state = 'point';
    message.textContent = scorer === 'player' ? 'Your point!' : "Computer's point";
    setTimeout(function () {
        if (state === 'point') {
            serve(scorer === 'player' ? 1 : -1);
        }
    }, PAUSE_AFTER_POINT);
}

// ----- Each frame -----

function movePlayerPaddle(seconds) {
    if (pointerY !== null) {
        // Mouse or finger: center the paddle on it
        playerPaddleYPosition = pointerY - PADDLE_HEIGHT / 2;
    }
    if (keysDown.has('up')) {
        playerPaddleYPosition -= PLAYER_SPEED * seconds;
    }
    if (keysDown.has('down')) {
        playerPaddleYPosition += PLAYER_SPEED * seconds;
    }
    playerPaddleYPosition = clamp(playerPaddleYPosition, 0, GAME_AREA_HEIGHT - PADDLE_HEIGHT);
}

// The computer follows the ball while it's coming toward it, and drifts
// back to the middle while it's going away. Its top speed is limited,
// so a fast, steep shot can get past it.
function moveComputerPaddle(seconds) {
    const target = ballXVelocity > 0
        ? ballYPosition + BALL_SIZE / 2 - PADDLE_HEIGHT / 2
        : PADDLE_START;
    const distance = target - computerPaddleYPosition;
    const step = COMPUTER_MAX_SPEED * seconds;
    computerPaddleYPosition += clamp(distance, -step, step);
    computerPaddleYPosition = clamp(computerPaddleYPosition, 0, GAME_AREA_HEIGHT - PADDLE_HEIGHT);
}

function moveBall(seconds) {
    const previousX = ballXPosition;
    ballXPosition += ballXVelocity * seconds;
    ballYPosition += ballYVelocity * seconds;

    // Bounce off the top and bottom walls: keep the ball inside the area,
    // and point its y-velocity back inward
    if (ballYPosition <= 0) {
        ballYPosition = 0;
        ballYVelocity = Math.abs(ballYVelocity);
    } else if (ballYPosition >= GAME_AREA_HEIGHT - BALL_SIZE) {
        ballYPosition = GAME_AREA_HEIGHT - BALL_SIZE;
        ballYVelocity = -Math.abs(ballYVelocity);
    }

    // Left paddle: the ball's left edge crossed the paddle's front this frame.
    // Checking the crossing (not just the position) means a fast ball can't
    // skip through the paddle between two frames.
    const playerFront = PADDLE_WIDTH;
    if (ballXVelocity < 0 && previousX >= playerFront && ballXPosition < playerFront &&
        overlapsPaddle(playerPaddleYPosition)) {
        ballXPosition = playerFront;
        bounceOffPaddle(playerPaddleYPosition, 1);
    }

    // Right paddle: the ball's right edge crossed the paddle's front
    const computerFront = GAME_AREA_WIDTH - PADDLE_WIDTH - BALL_SIZE;
    if (ballXVelocity > 0 && previousX <= computerFront && ballXPosition > computerFront &&
        overlapsPaddle(computerPaddleYPosition)) {
        ballXPosition = computerFront;
        bounceOffPaddle(computerPaddleYPosition, -1);
    }

    // Past a paddle and out of the area: a point for the other side
    if (ballXPosition < -BALL_SIZE) {
        scorePoint('computer');
    } else if (ballXPosition > GAME_AREA_WIDTH) {
        scorePoint('player');
    }
}

function draw() {
    playerPaddle.style.top = `${playerPaddleYPosition}px`;
    computerPaddle.style.top = `${computerPaddleYPosition}px`;
    ball.style.left = `${ballXPosition}px`;
    ball.style.top = `${ballYPosition}px`;
    // Hide the ball while it waits in the middle, so it doesn't cover the message
    ball.style.visibility = state === 'playing' || state === 'paused' ? 'visible' : 'hidden';
}

// Update the pong world
function update(seconds) {
    if (state === 'paused') {
        draw();
        return;
    }
    // Your paddle can move between points and before the game starts
    movePlayerPaddle(seconds);
    if (state === 'playing') {
        moveComputerPaddle(seconds);
        moveBall(seconds);
    }
    draw();
}

// Call update() every time the browser is ready to re-render, with the
// time since the last frame. It's capped at 1/20 of a second so the ball
// doesn't jump after the tab has been in the background.
let lastFrameTime = null;
function loop(now) {
    const seconds = lastFrameTime === null ? 0 : Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    update(seconds);
    window.requestAnimationFrame(loop);
}

// ----- Controls -----

// Start, restart, or resume the game
function startOrResume() {
    if (state === 'ready' || state === 'over') {
        startNewGame();
    } else if (state === 'paused') {
        state = 'playing';
        message.textContent = '';
    }
}

function togglePause() {
    if (state === 'playing') {
        state = 'paused';
        message.textContent = 'Paused. Press Space or tap to continue.';
    } else if (state === 'paused') {
        startOrResume();
    }
}

const KEY_DIRECTIONS = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };

function handleKeyDown(event) {
    const direction = KEY_DIRECTIONS[event.key];
    if (direction) {
        keysDown.add(direction);
        pointerY = null;   // the keyboard takes over from the mouse
        event.preventDefault();   // arrow keys shouldn't scroll the page
    }
    if (event.key === ' ') {
        event.preventDefault();
        if (state === 'playing' || state === 'paused') {
            togglePause();
            return;
        }
    }
    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }
    startOrResume();
}

function handleKeyUp(event) {
    const direction = KEY_DIRECTIONS[event.key];
    if (direction) {
        keysDown.delete(direction);
    }
}

// Turn the pointer's screen position into the game's own coordinates.
// The game may be zoomed to fit the screen, so scale by the area's
// on-screen height.
function handlePointerMove(event) {
    const rect = gameArea.getBoundingClientRect();
    pointerY = (event.clientY - rect.top) * (GAME_AREA_HEIGHT / rect.height);
}

function handlePointerDown(event) {
    handlePointerMove(event);
    if (state === 'paused') {
        togglePause();
    } else {
        startOrResume();
    }
}

// Pause automatically when you switch to another tab
function handleVisibilityChange() {
    if (document.hidden && state === 'playing') {
        togglePause();
    }
}

document.addEventListener('keydown', handleKeyDown);
document.addEventListener('keyup', handleKeyUp);
gameArea.addEventListener('pointermove', handlePointerMove);
gameArea.addEventListener('pointerdown', handlePointerDown);
document.addEventListener('visibilitychange', handleVisibilityChange);

// ----- Fit to the screen -----

// CSS sizes the frame to fit the screen. The game area inside is scaled
// to fill it, so all the positions above stay in the game's own
// 700 x 500 pixels on any screen.
const gameFrame = document.querySelector('.game-frame');
function fitToScreen() {
    const scale = gameFrame.clientWidth / GAME_AREA_WIDTH;
    gameArea.style.transform = `scale(${scale})`;
}
fitToScreen();
new ResizeObserver(fitToScreen).observe(gameFrame);

// ----- Start -----

centerBall();
message.textContent = 'Press any key or tap to start';
draw();
window.requestAnimationFrame(loop);
