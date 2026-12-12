# Lab 3 · Build a VR classroom with A-Frame

Video: **Emerging Tech 3 · VR and AR**

You build a 3D classroom in plain HTML, walk around it in Chrome, make an object you can click, then open it on your phone in VR. A-Frame loads from the internet, so there's nothing to install besides VS Code.

1. Make a folder called `vr-classroom`, open it in VS Code, and create `index.html`.
2. Paste [`step1.html`](step1.html) (the starter scene: five shapes), save, and open the file in Chrome. Drag the mouse to look around; use **W A S D** to walk.
3. Replace it with [`step2.html`](step2.html) (floor, walls, whiteboard, window, desks). Save and refresh.
4. Replace it with [`index.html`](index.html): a spinning box on a desk, your camera at 1.6 m with a cursor ring, and a click that swaps the box between blue and orange. Save and refresh, turn until the ring is on the box, and click.
5. To try it on your phone, push the folder to a new GitHub repository, then **Settings → Pages → Deploy from a branch → main → / (root) → Save**. Open `https://YOUR-USERNAME.github.io/vr-classroom/` on your phone and press **VR**.

| Axis | Direction | Example: `position="-1 0.5 -3"` |
|---|---|---|
| x | right (+) or left (−) | 1 m to the left |
| y | up; 0 is the floor, 1.6 m is eye height | half a metre up |
| z | toward you (+) or away from you (−) | 3 m in front of you |

The **AR** button only appears on phones whose browser supports WebXR AR. A phone headset (like Cardboard) gives each eye its own view.

## Your turn

- [ ] Measure your real classroom and use its real width and length for the floor and walls
- [ ] Add three objects: a teacher's table, a door, and a projector screen
- [ ] Add a second clickable object that does something different when clicked
- [ ] Submit your GitHub Pages link and a screenshot