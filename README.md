# Fingertip Garden

Grow a garden with your bare hands. Point your webcam at yourself, extend your fingers, and tall stems rise from the bottom of the screen to bloom at each fingertip. Butterflies drift between the flowers, sparkles float up from the blooms, and you can record the whole thing as a video.

Everything runs in your browser. No install, no backend, no account.

<!-- Add your demo here -->
<!-- ![Demo](demo.gif) -->

## Features

- **Fingertip planting:** every extended fingertip grows a stem up to where your finger is, then blooms.
- **One flower per finger:**

  | Finger | Flower |
  |--------|--------|
  | Thumb | Sparkling gem |
  | Index | Cosmos |
  | Middle | Rose |
  | Ring | Sunflower |
  | Pinky | Lotus |

- **Realistic flowers:** petals are painted with gradients, veins, rose spirals and sunflower seed patterns, in four color variants per type.
- **Depth:** stems and flowers sit on different depth layers, so far ones are smaller and fainter (2.5D, not a true 3D scene).
- **Extras:** butterflies, floating sparkles, pastel stems with leaves, a fading caption, and soft chimes on a pentatonic scale.
- **Two hands:** up to 10 fingertips can plant at the same time.
- **Save a photo or record a video** (with sound) straight from the page.

## Controls

| Action | Gesture / button |
|--------|------------------|
| Plant a flower | Extend a finger and move it |
| Stop a finger planting | Curl that finger |
| Clear the garden slowly | Cross index and middle fingers (ring and pinky curled) and hold |
| Clear instantly | **Clear** button |
| Mute chimes | **Sound** button |
| Save a PNG | **Save photo** button |
| Record a video | **Record** button, then **Stop and save** |

## Run it locally

1. Download or clone this repo.
2. Serve the folder from localhost. Pick one:
   - **VS Code:** install the Live Server extension, then right-click `index.html` and choose *Open with Live Server*.
   - **Python:** run `python -m http.server 8000` in the folder and open `http://localhost:8000`.
3. Click **Start camera** and allow camera access.

Notes:

- The camera only works on `localhost` or `https`, so opening `index.html` by double-clicking will not work.
- You need an internet connection the first time, because the hand-tracking library and model load from CDNs.
- Use a recent Chrome or Edge for the best results. Recording saves `.mp4` where the browser supports it, otherwise `.webm`.
- Good lighting and holding your hand fairly close to the camera help tracking.

## Project structure

```
fingertip-garden/
├── index.html   # page structure
├── style.css    # styling
├── script.js    # hand tracking, drawing, gestures, sound, recording
└── README.md
```

## How it works

1. **Tracking:** [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) finds 21 landmarks per hand from the webcam feed.
2. **Finger state:** each finger counts as extended when its middle joint is nearly straight (a joint-angle check on the landmarks, not just distance).
3. **Planting:** a new stem is planted every ~34 px a fingertip moves. The stem is a curve from the bottom edge to the fingertip, animated as it grows, with the flower blooming at the end.
4. **Flowers:** each type is drawn once on an offscreen canvas at startup and reused as a sprite, which keeps hundreds of flowers fast.
5. **Rendering:** a plain 2D canvas is layered over the mirrored video. Recording and photos composite both layers.

## Tweak it

All of these are in `script.js`:

| What | Where |
|------|-------|
| Caption text | `CAPTION` near the top |
| Flower spacing | the `34` in `track()` |
| Finger sensitivity | the `-0.7` in `extended()` (stricter: `-0.8`, looser: `-0.6`) |
| Crossed-fingers sensitivity | the `0.4` in `crossed()` |
| Clearing speed | the `8` in `clearAcc += dt * 8` |
| Maximum flowers | `MAX` |
| Flower sizes and colors | `SIZE`, `VAR` and the `DRAW` functions |

## Privacy

Your webcam video stays on your device. It is processed locally in the browser and is never uploaded or stored anywhere.

## Roadmap

- True 3D flowers with lighting
- Smile-activated flower crown using face tracking
- Voice commands ("make it rain")
- Shareable garden links

## Built with

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision)
- HTML, CSS and vanilla JavaScript (Canvas 2D)

## License

MIT. Add a `LICENSE` file if you want to publish under it.

## Author

Built by **YOUR NAME**. If you make something with it, share it and tag me.
