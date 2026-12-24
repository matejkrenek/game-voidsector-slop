// The map of the planet the ship flies over: the whole of its ground as a small picture with the ship in the middle, deposits (lodes.js) and fragments (finds.js) on it, and the place that has been found there (landmarks.js). To one that has not been found yet only an arrow points. The ground goes round, so the map does too and nothing on it is ever farther than its edge.
// The picture is painted as a chore while the ship is coming down (sketch in space/ground.js). An arena of a guardian has no map.
// The HUD reads data.chart, drawn by ui/chart.js: null | { x, y: where the ship is, marks: [{ x, y from the ship, r, id: of a material 'fragment' or 'landmark', left: 0 to 1 }], all in parts of the map, hint: angle from the ship to a place not found yet or null, picture: a canvas, null until it is painted }
import { canvasOf } from 'engine';
import { LOW } from '../space/ground.js';

const CELLS = 96, KEY = 'chart';   // pixels of the picture from edge to edge
const part = v => v - Math.floor(v), nearest = v => v - Math.round(v);   // the shorter way around

export function createChart({ data, chores }, pilot, visiting, lodes, finds, landmarks) {
  const ship = pilot.body;
  let picture = null;
  data.chart = null;
  return {
    // The ship is on its way to a planet
    begin() {
      const { sketch } = visiting;
      picture = data.chart = null;
      chores.add(function* () {
        const px = yield* sketch(CELLS), canvas = canvasOf(CELLS, CELLS);
        canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer), CELLS, CELLS), 0, 0);
        picture = canvas;
      }, { key: KEY, soon: true });
    },
    end() { chores.remove(KEY); picture = data.chart = null; },
    // After the ship has moved over the ground
    update() {
      const whole = visiting.size * LOW, size = visiting.low ? whole : visiting.size, x = ship.x / size, y = ship.y / size;
      const mark = (o, id, r = 0, left = 1) => ({ x: nearest(o.x / whole - x), y: nearest(o.y / whole - y), r: r / whole, id, left });
      const hidden = landmarks().hidden, to = hidden && mark(hidden);
      data.chart = {
        x: part(x), y: part(y), picture, hint: to ? Math.atan2(to.y, to.x) : null,
        marks: [...lodes.list.map(o => mark(o, o.material, o.r, o.left)), ...finds.pieces().map(o => mark(o, 'fragment')), ...landmarks().mark ? [mark(landmarks().mark, 'landmark')] : []]
      };
    }
  };
}
