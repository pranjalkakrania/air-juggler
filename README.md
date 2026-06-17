# Air Juggler

A webcam-controlled juggling game powered by real-time hand tracking — no mouse, no keyboard, just your hands in front of the camera.

Built using **TensorFlow.js** and **MediaPipe Hands** to detect 21 landmarks on each hand directly in the browser, and uses that data to let you catch and bounce a falling ball using your palms.

## Live Demo

Play it here: [_Air Juggler_](https://pranjalkakrania.github.io/air-juggler/)

## How to Play

1. Open the game and click **Start Game**
2. Allow camera access when prompted
3. Move your hands in front of the webcam to keep the ball bouncing in the air
4. The longer you survive, the faster and more numerous the balls get
5. Try to beat your high score

## Features

- Real-time hand tracking using your webcam — detects both hands and tracks palm position at roughly 30 FPS
- Four visual themes (Ocean, Fire, Sakura, Cyberpunk), each with its own color palette, background effects, and ball styling
- Three difficulty levels (Easy, Medium, Hard) controlling gravity, ball spawn rate, and speed scaling
- Progressive difficulty — balls speed up the longer you survive, and additional balls spawn over time
- High score tracking saved locally per difficulty using `localStorage`
- Smoothed hand tracking to reduce jitter in detected hand position
- Fully client-side — no backend, no server, nothing leaves your browser. Your webcam feed is never uploaded anywhere.

## Tech Stack

| Tool | Purpose |
|---|---|
| HTML5 Canvas | Renders the game, video feed, and visual effects |
| JavaScript (Vanilla) | Game logic, physics, state management |
| TensorFlow.js | Runs the machine learning model directly in the browser |
| MediaPipe Hands | Pre-trained hand-tracking model (21 landmarks per hand) by Google |
| CSS3 | Theming system using CSS custom properties (variables) |
| Web APIs | `getUserMedia` for webcam access, `localStorage` for high scores |

## How the Hand Tracking Works

1. The browser requests access to the webcam via the `getUserMedia` API.
2. Each video frame is passed through the MediaPipe Hands model, loaded via TensorFlow.js.
3. The model returns 21 (x, y, z) landmark coordinates per detected hand — fingertips, joints, wrist, and so on.
4. The game averages five key landmarks (wrist and the base of each finger) to estimate the palm center.
5. That palm position is mirrored horizontally, so the controls feel natural like a mirror, and smoothed across frames to reduce jitter.
6. The game loop uses these coordinates to detect collisions between the hand and the ball.

No traditional rule-based computer vision, such as skin-color detection, is used. The model has learned what a hand looks like from being trained on a large dataset of labeled hand images, and predicts landmark positions on each new frame.

## Running Locally

This project has no build step or dependencies to install. It is plain HTML, CSS, and JavaScript, with TensorFlow.js and MediaPipe loaded via CDN.

Note: opening `index.html` by double-clicking it will not work, because TensorFlow.js fails to load from a `file://` path due to browser security restrictions. The project must be served over a local server.

**With VS Code:**
1. Install the Live Server extension
2. Right-click `index.html` and select "Open with Live Server"

**With Python:**
```bash
python -m http.server 5500
```
Then open `http://localhost:5500` in a browser.

## Project Structure

```
air-juggler/
├── index.html        Page structure, theme switcher, library imports
├── style.css          Styling and theme system (CSS variables)
├── game.js            Game loop, physics, rendering, scoring
└── handTracking.js    Webcam access, model loading, hand detection
```

## Credits

This project began as a guided build from a [Codedex tutorial](https://www.codedex.io/projects/make-a-webcam-controlled-game-with-tensorflowjs) on using TensorFlow.js for hand tracking. It was then extended with a full theming system, difficulty levels, progressive ball speed and spawning, high score persistence, and additional visual polish.

## License

This project is open source and available under the MIT License.
