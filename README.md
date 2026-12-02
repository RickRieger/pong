# Pong

### 🔗 Live site: **[rickrieger.github.io/pong](https://rickrieger.github.io/pong/)**

My first **animation** exercise at the **Code Immersives** bootcamp in New York City (**March 2021**). It was forked from the instructor's repo. The starter page had a computer paddle sliding down the right side. The task was to make the green ball bounce around the game area, using the paddle's code as a model. The instructor's original instructions are kept unchanged under [Original assignment](#original-assignment-from-the-instructor) below.

## What it practices

**The animation loop.** A browser game doesn't move anything smoothly by itself. It redraws the scene many times a second, moving each piece a few pixels each time:

```js
function loop() {
    update();                              // move everything one step
    window.requestAnimationFrame(loop);    // ask to run again before the next screen refresh
}
window.requestAnimationFrame(loop);
```

Every piece has a **position** and a **velocity** (pixels per frame). Each `update()` adds the velocity to the position, then writes the position to the element's `style.left` / `style.top`. The game area is `position: relative` and the ball is `position: absolute`, so those values are measured from the game area's top-left corner.

**Bouncing is just flipping the sign of the velocity.** When the ball reaches a wall, its velocity toward that wall turns into the same speed away from it:

```js
} else if (ballXPosition >= GAME_AREA_WIDTH - BALL_SIZE) {   // right wall
    ballXPosition = GAME_AREA_WIDTH - BALL_SIZE;               // don't let it sink into the wall
    ballXVelocity = -Math.abs(ballXVelocity);                  // head left
}
```

The far wall is at `GAME_AREA_WIDTH - BALL_SIZE` (680, not 700) because `left` is the ball's **left** edge. The ball touches the right wall when its left edge is one ball-width away.

`-Math.abs(...)` ("always negative") is used instead of `* -1` ("flip") on purpose. If the ball is ever past the wall for two frames in a row, `* -1` would flip it back toward the wall and it would get stuck jittering there. `Math.abs` always points the velocity away from the wall it hit.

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

**Not done:** the four reach tasks (paddle collisions, scoring resets, a ball-tracking computer paddle and keyboard control) were optional, and I didn't attempt them in 2021, so they aren't added here. Also, as in the starter, speeds are in pixels **per frame**, so the game runs faster on a 120 Hz or 144 Hz screen than on a 60 Hz one.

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
