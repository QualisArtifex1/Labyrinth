# Labyrinth

Guide a steel ball through a wooden maze by tilting the playing surface. Follow the dotted line to the checkered flag. Cross a number to light it up. Green numbers mark checkpoints. After a fall, lights beyond the last checkpoint go out.

Open [index.html](index.html), click **Download raw file**, and open it in a modern browser with WebGL 2. The game includes its own textures and runs offline.

## Controls

- Drag the front wheel for left and right tilt, or the side wheel for forward and back. Each wheel holds its angle when released.
- Drag the board to adjust both axes. Arrow keys and WASD also adjust the tilt.
- Press Space to level the board or R to restart.
- On a phone, open the game over HTTPS, hold the device in a comfortable position and tap **Phone tilt**. Allow motion access if prompted. Tap **Recenter** to reset the neutral position.

| Course | Holes | Checkpoints |
| --- | ---: | ---: |
| Classic | 19 | 3 |
| Hard | 22 | 2 |
| Expert | 25 | 1 |
| Master | 28 | 0 |

On Hard, Expert and Master, steer around alternating holes and brake before turns. Best times are stored locally for each course. The redesigned boards have separate records from the original layouts.

## Build

Run `npm ci` followed by `npm run build` to regenerate the standalone `index.html`. The game logic and Classic board are in `game.js`, `courses.mjs` builds the upper boards from `levels.json`, and the interface is in `index.tpl`.

Run `node --test courses.test.mjs` to check the upper courses for route clearance and hazard placement.

The game bundles [Three.js](https://threejs.org/). See [its MIT license](THREE-LICENSE.txt).
