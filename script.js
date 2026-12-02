// Size of the game area (in px)
const GAME_AREA_WIDTH = 700;
const GAME_AREA_HEIGHT = 500;

// Size of the paddles (in px)
const PADDLE_HEIGHT = 100;
const PADDLE_WIDTH = 20;

// Size of the ball (in px)
const BALL_SIZE = 20;

// Get the computer paddle and ball elements
const computerPaddle = document.querySelector('.computer-paddle');
const ball = document.querySelector('.ball');

// Initial computer paddle y-position and y-velocity (px per frame)
let computerPaddleYPosition = 0;
let computerPaddleYVelocity = 2;

// Initial ball position and velocity (px per frame)
let ballXPosition = 0;
let ballYPosition = 0;
let ballXVelocity = 3;
let ballYVelocity = 1;

// Update the pong world
function update() {
    // Move the computer paddle, and turn it around at the top and bottom
    computerPaddleYPosition = computerPaddleYPosition + computerPaddleYVelocity;
    if (computerPaddleYPosition <= 0) {
        computerPaddleYPosition = 0;
        computerPaddleYVelocity = Math.abs(computerPaddleYVelocity);
    } else if (computerPaddleYPosition >= GAME_AREA_HEIGHT - PADDLE_HEIGHT) {
        computerPaddleYPosition = GAME_AREA_HEIGHT - PADDLE_HEIGHT;
        computerPaddleYVelocity = -Math.abs(computerPaddleYVelocity);
    }

    // Move the ball
    ballXPosition = ballXPosition + ballXVelocity;
    ballYPosition = ballYPosition + ballYVelocity;

    // Bounce off the left and right walls: keep the ball inside the area,
    // and point its x-velocity back inward (bounce added in 2026)
    if (ballXPosition <= 0) {
        ballXPosition = 0;
        ballXVelocity = Math.abs(ballXVelocity);
    } else if (ballXPosition >= GAME_AREA_WIDTH - BALL_SIZE) {
        ballXPosition = GAME_AREA_WIDTH - BALL_SIZE;
        ballXVelocity = -Math.abs(ballXVelocity);
    }

    // Bounce off the top and bottom walls the same way, with the y-velocity
    if (ballYPosition <= 0) {
        ballYPosition = 0;
        ballYVelocity = Math.abs(ballYVelocity);
    } else if (ballYPosition >= GAME_AREA_HEIGHT - BALL_SIZE) {
        ballYPosition = GAME_AREA_HEIGHT - BALL_SIZE;
        ballYVelocity = -Math.abs(ballYVelocity);
    }

    // Apply the positions
    computerPaddle.style.top = `${computerPaddleYPosition}px`;
    ball.style.left = `${ballXPosition}px`;
    ball.style.top = `${ballYPosition}px`;
}

// Call the update() function everytime the browser is ready to re-render
function loop() {
    update();
    window.requestAnimationFrame(loop);
}
window.requestAnimationFrame(loop);

// Shrink the whole game to fit small screens such as phones (added in 2026).
// zoom scales the game area and everything in it, so the positions above
// stay in the game's own 700 x 500 pixels.
const gameArea = document.querySelector('.game-area');
function fitToScreen() {
    const scale = Math.min(
        1,
        (window.innerWidth - 32) / GAME_AREA_WIDTH,
        (window.innerHeight - 32) / GAME_AREA_HEIGHT
    );
    gameArea.style.zoom = scale;
}
fitToScreen();
window.addEventListener('resize', fitToScreen);
