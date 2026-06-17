// ======================================================
// HAND TRACKING STATE
// ======================================================

let detector = null;
let video = null;

let isDetecting = false;

let sendHandsCallback = null;

// smoothing memory

let previousHands = [];

// ======================================================
// SETUP
// ======================================================

async function setupHandTracking(
  videoElement,
  sendHands
) {
  video = videoElement;

  sendHandsCallback =
    sendHands;

  try {
    // Request webcam

    const stream =
      await navigator.mediaDevices.getUserMedia(
        {
          video: {
            width: 640,
            height: 480,
          },
        }
      );

    video.srcObject =
      stream;

    await video.play();

    // Load model

    const model =
      window.handPoseDetection
        .SupportedModels
        .MediaPipeHands;

    const detectorConfig =
      {
        runtime:
          "mediapipe",

        solutionPath:
          "https://cdn.jsdelivr.net/npm/@mediapipe/hands",

        maxHands: 2,

        modelType:
          "full",
      };

    detector =
      await window.handPoseDetection.createDetector(
        model,
        detectorConfig
      );

    console.log(
      "Hand tracking ready"
    );

    return true;
  } catch (error) {
    console.error(
      error
    );

    alert(
      "Camera access is required to play."
    );

    return false;
  }
}

// ======================================================
// START
// ======================================================

function startDetection() {
  if (
    !detector ||
    !video
  ) {
    console.error(
      "Hand tracking not initialized."
    );

    return;
  }

  isDetecting = true;

  detectHands();
}

// ======================================================
// STOP
// ======================================================

function stopDetection() {
  isDetecting = false;
}

// ======================================================
// SMOOTHING
// ======================================================

function smoothValue(
  oldValue,
  newValue,
  amount = 0.7
) {
  return (
    oldValue * amount +
    newValue *
      (1 - amount)
  );
}

// ======================================================
// DETECT HANDS
// ======================================================

async function detectHands() {
  if (!isDetecting)
    return;

  try {
    const hands =
      await detector.estimateHands(
        video
      );

    const handPositions =
      hands.map(
        (
          hand,
          index
        ) => {
          const palmBase =
            [
              0,
              5,
              9,
              13,
              17,
            ].map(
              (i) =>
                hand
                  .keypoints[
                  i
                ]
            );

          const avgX =
            palmBase.reduce(
              (
                sum,
                kp
              ) =>
                sum +
                kp.x,
              0
            ) /
            palmBase.length;

          const avgY =
            palmBase.reduce(
              (
                sum,
                kp
              ) =>
                sum +
                kp.y,
              0
            ) /
            palmBase.length;

          let x =
            640 - avgX;

          let y = avgY;

          // smoothing

          if (
            previousHands[
              index
            ]
          ) {
            x =
              smoothValue(
                previousHands[
                  index
                ].x,
                x
              );

            y =
              smoothValue(
                previousHands[
                  index
                ].y,
                y
              );
          }

          return {
            x,
            y,
          };
        }
      );

    previousHands =
      handPositions;

    if (
      sendHandsCallback
    ) {
      sendHandsCallback(
        handPositions
      );
    }
  } catch (
    error
  ) {
    console.error(
      "Hand detection error:",
      error
    );
  }

  requestAnimationFrame(
    detectHands
  );
}

// ======================================================
// EXPORTS
// ======================================================

window.handTracking =
  {
    setupHandTracking,
    startDetection,
    stopDetection,
  };
