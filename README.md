# Pong

### 🔗 Play it: **[rickrieger.github.io/pong](https://rickrieger.github.io/pong/)**

My first **animation** exercise at the **Code Immersives** bootcamp in New York City (**March 2021**), finished in 2026 as a **playable game**. It was forked from the instructor's repo. The starter page had a computer paddle sliding down the right side. The 2021 task was to make the green ball bounce around the game area, using the paddle's code as a model. The instructor also listed four optional "reach tasks" that turn it into a real game. Those were added in 2026; the [cleanup log](#cleanup-log) says exactly what was written when. The instructor's original instructions are kept unchanged under [Original assignment](#original-assignment-from-the-instructor) below.

## How to play

You're the **left** paddle; the computer is on the right. Press any key or tap the game to start, and keep the ball from getting past you. **First to 7 points wins.**

| To | Do this |
| --- | --- |
| Move your paddle | <kbd>W</kbd> / <kbd>S</kbd> or <kbd>↑</kbd> / <kbd>↓</kbd>, move the mouse over the game, or drag on a touch screen |
| Aim | Hit the ball with the **end** of your paddle to send it off at a steep angle. The middle sends it straight back. |
| Pause | <kbd>Space</kbd> (it also pauses by itself when you switch tabs) |

The ball gets a little faster with every hit. The computer can't move as fast as a steep, fast ball, so that's how you beat it.

## What it practices

**The animation loop.** A browser game doesn't move anything smoothly by itself. It redraws the scene many times a second, moving each piece a little each time:

```js
function loop(now) {
    const seconds = (now - lastFrameTime) / 1000;   // time since the last frame
    lastFrameTime = now;
    update(seconds);                                 // move everything one step
    window.requestAnimationFrame(loop);              // run again before the next screen refresh
}
```

Every piece has a **position** and a **velocity**. Each `update()` adds `velocity × seconds` to the position, then writes the position to the element's `style.left` / `style.top`. The game area is `position: relative` and the pieces are `position: absolute`, so those values are measured from the game area's top-left corner.

Multiplying by `seconds` matters. Screens refresh 60, 120 or 144 times a second, so a game that moves "3 pixels per frame" runs twice as fast on a 120 Hz screen. In pixels **per second**, it's the same speed everywhere.

**Bouncing is just flipping the sign of the velocity.** At the top or bottom wall, the ball's speed toward the wall becomes the same speed away from it:

```js
} else if (ballYPosition >= GAME_AREA_HEIGHT - BALL_SIZE) {   // bottom wall
    ballYPosition = GAME_AREA_HEIGHT - BALL_SIZE;               // don't let it sink into the wall
    ballYVelocity = -Math.abs(ballYVelocity);                   // head up
}
```

The bottom wall is at `GAME_AREA_HEIGHT - BALL_SIZE` (480, not 500) because `top` is the ball's **top** edge. `-Math.abs(...)` ("always negative") is safer than `* -1` ("flip"). If the ball were ever past the wall for two frames in a row, `* -1` would flip it back toward the wall and it would get stuck jittering there.

**Paddles bounce the ball at an angle.** Where the ball hits the paddle sets the angle it leaves at, up to 60° at the very end. That's what lets you aim. The speed is split into x and y parts with `cos` and `sin`:

```js
const offset = (ballCenter - paddleCenter) / ((PADDLE_HEIGHT + BALL_SIZE) / 2);   // -1 (top) to 1 (bottom)
const angle = offset * MAX_BOUNCE_ANGLE;
ballXVelocity = direction * speed * Math.cos(angle);
ballYVelocity = speed * Math.sin(angle);
```

**Collisions check the path, not just the position.** A fast ball can move 40 pixels in one frame, which is more than a paddle is thick. So instead of asking "is the ball inside the paddle now?", the code asks "did the ball's edge **cross** the paddle's front since the last frame?" That way it can't skip through.

**One size for the code, any size on screen.** The game area is always 700 × 500 for the code. CSS sizes a frame to fit the screen, and a `transform: scale(...)` shrinks the game area to fill it. Mouse and touch positions are scaled back the other way, using the area's on-screen size from `getBoundingClientRect()`.

## Run it

It's a static page, so there's nothing to install: open `index.html` in a browser. It's published with **GitHub Pages** from the `master` branch. The code is in [`script.js`](script.js). The instructor's README calls it `main.js`, but `script.js` is the file the page loads.

## Cleanup log

### 2026-12-02

My one commit was titled "I did finish this work before solution presented." I made the **paddle** bounce: in the starter, it went off the bottom and reappeared at the top, and mine turned around at each end instead, at double speed. I added the ball and got it moving. But the ball itself **wrapped around** instead of bouncing, so the main task wasn't actually finished. I didn't try the reach tasks.

**1. The ball wrapped around instead of bouncing**

*Why:* I copied the starter's paddle trick, `%` (remainder), for the ball. `%` doesn't bounce anything. When the ball reached the right or bottom edge, the remainder dropped back to 0, so the ball **disappeared and reappeared** on the opposite side. It always moved down and to the right. Now it reverses at each wall, as the README's hints describe. **The bounce code was written in 2026**, and it's labeled that way in the code.

Before:

```js
ballXPosition = ballXPosition % (GAME_AREA_WIDTH - BALL_SIZE)
ballYPosition = ballYPosition % (GAME_AREA_HEIGHT - BALL_SIZE)
```

After (the y-direction is the same, with the top and bottom walls):

```js
if (ballXPosition <= 0) {
    ballXPosition = 0;
    ballXVelocity = Math.abs(ballXVelocity);
} else if (ballXPosition >= GAME_AREA_WIDTH - BALL_SIZE) {
    ballXPosition = GAME_AREA_WIDTH - BALL_SIZE;
    ballXVelocity = -Math.abs(ballXVelocity);
}
```

**2. Tidied `script.js`**

*Why:* a `console.log` printed the paddle's position on **every frame**, about 60 lines a second in the browser console. I also left commented-out experiments in the file. Both are removed. My paddle turnaround checked for the exact value `-2`, so it would have broken if the speed changed. It now uses the same `Math.abs` pattern as the ball.

Before:

```js
if (computerPaddleYVelocity === -2 && computerPaddleYPosition <= 0){
    computerPaddleYVelocity = 2;
}
else if (computerPaddleYPosition >= (GAME_AREA_HEIGHT - PADDLE_HEIGHT)){
    computerPaddleYVelocity = -2
}
```

After:

```js
if (computerPaddleYPosition <= 0) {
    computerPaddleYPosition = 0;
    computerPaddleYVelocity = Math.abs(computerPaddleYVelocity);
} else if (computerPaddleYPosition >= GAME_AREA_HEIGHT - PADDLE_HEIGHT) {
    computerPaddleYPosition = GAME_AREA_HEIGHT - PADDLE_HEIGHT;
    computerPaddleYVelocity = -Math.abs(computerPaddleYVelocity);
}
```

I ran the old and new code side by side for 3,000 frames. The paddle's position matched on every frame.

**3. The game fits on phones**

*Why:* the game area is a fixed 700 × 500 pixels, so on a phone it ran off the side of the screen and the page scrolled sideways. A small `fitToScreen` function sets CSS **`zoom`** on the game area to fit the window. It scales the area and everything in it, so the game's own coordinates (0 to 700) don't change. I checked at 360 pixels wide: no sideways scrolling, and the ball stays inside the area.

**4. Published it and added this README**

*Why:* the repo had no live site. It's now on GitHub Pages (link at the top). I checked in a browser that the ball bounces off all four walls and the paddle turns around at the top and bottom.

**5. Made it a playable game (the reach tasks)**

*Why:* after the cleanup, the ball bounced, but there was nothing to play. In 2026 I added the instructor's four optional reach tasks. **This is all 2026 code**; my 2021 version is in the history at commit `876d248`.

- **Paddle bounces.** The ball bounces off both paddles at an angle that depends on where it hits, and it gets 6% faster on every hit, up to a limit.
- **Scoring.** The side walls don't bounce any more. A ball that gets past a paddle scores a point for the other side, and it's served again from the middle toward whoever lost the point. There's a scoreboard, and the first to 7 wins.
- **A computer opponent.** The computer paddle now follows the ball while it's coming toward it, instead of sliding up and down. The reach task says it should "always deflect the ball," but then nobody could ever win. So it has a **top speed** that's slower than a fast, steep shot.
- **Your paddle.** The left paddle moves with <kbd>W</kbd> / <kbd>S</kbd>, the arrow keys, the mouse, or by dragging on a touch screen. Space pauses.

Two fixes came with it:

- **Same speed on every screen.** Speeds were in pixels per frame, so the game ran faster on 120 Hz and 144 Hz screens. They're now in pixels per second (see [What it practices](#what-it-practices)).
- **A sturdier phone fit.** The CSS `zoom` from item 3 ran only after the page loaded. On a phone, the 700-pixel game had already widened the page by then, so the game ended up off-center and cut off. Now CSS sizes a frame to fit the screen before anything loads, and the game area is scaled into it with a `transform`. On a short screen, such as a phone turned sideways, the controls text hides so the game can be bigger.

*How I checked it:* in the browser, I started a game with a click and moved the paddle with the mouse, the keys and a simulated finger drag. Then I drove the game frame by frame to check each rule: paddle bounces, edge angles, missed balls scoring, the win at 7, restart and pause. I also checked that a ball at top speed with long frames still can't pass through the computer paddle. In simulated matches, a computer-controlled "player" that tracks the ball perfectly beat the computer 7–0. One that reacts more slowly still won, but only after long, close games. Standing still loses 0–7 in under half a minute. I checked the layout at 375 × 812 (phone upright), 812 × 375 (phone sideways) and desktop: no scrolling, and the game stays the right shape.

---

## Original assignment (from the instructor)

### Pong!

> We're buliding the classic video game, Pong!

In this assignment, you will be working entirely within the `main.js` file. 

## Task

Open `index.html` and notice how the right paddle is moving automatically.

Your task is to bring the game one step closer to completion by making the green
ball bounce around the screen.

To do this, read through the code that makes the paddle on the right (referred to as the 'computer paddle')
move. Use this code as inspiriation for the code that you write to move the ball.

**Hints:**

* To make the ball bounce off of a left or right wall, reverse its x-velocity (multiply by -1)
* To make the ball bounce off of a top or bottom wall, reverse its y-velocity (multiply by -1)

## Reach tasks

* Make the ball bounce off the paddles
* Make the ball NOT bounce off the left and right walls, instead when the ball hits the left or right wall,
reset its position to somewhere in the middle
* Make the computer paddle (the right paddle) track the ball's position and always deflect the ball
* Make the left paddle's position controllable through keyboard presses. But how do you know when the user presses a key? You can read about that [here](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key)!
