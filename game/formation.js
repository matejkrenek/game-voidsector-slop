// The formation behind the player: a wedge that trails after the way the ship really flies, not after its nose, so turning on the spot moves nobody.
// Every pilot sees the player a moment late (lag), so they set off, turn and stop one after another
const WING = 6, SIDE = 46, BACK = 40, NEXT = 125, LARGE = 19;   // how many fly in one wedge, how far apart they are, how far behind is the next wedge, a leader with a larger radius than this gets more room
const MEMORY = 1.5, AHEAD = 0.65;   // seconds of the flight that are remembered; how much of the delay they make up for by a guess where the ship is now
const MOVING = 40, SWING = 1.8, FLIP = 2, SWAP = 0.8, KEEP = 45;   // speed from which a course is known, how fast the wedge swings after it (1/s), turning by more than this (rad) puts it straight to the other side; how often places are given out (s), how much nearer somebody else has to be to take one
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function createFormation(leader) {
  let past = [], course = leader.rot, next = 0;
  const now = time => ({ time, x: leader.x, y: leader.y, vx: leader.vx, vy: leader.vy, rot: leader.rot, course });
  // The player as somebody with this delay sees them
  function seen(lag) {
    const last = past[past.length - 1];
    if (!last) return now(0);
    for (let i = past.length - 1; i >= 0; i--) if (last.time - past[i].time >= lag) return past[i];
    return past[0];
  }
  // A place in the wedge: where it is and how it moves
  function spot(place, lag) {
    const s = seen(lag), k = place % WING, rank = Math.floor(k / 2) + 1, room = Math.max(0, (leader.r ?? 0) - LARGE), back = room + BACK * rank + NEXT * Math.floor(place / WING), side = (room + SIDE * rank) * (k % 2 ? 1 : -1), c = Math.cos(s.course), n = Math.sin(s.course), guess = lag * AHEAD;
    return { x: s.x + s.vx * guess - back * c - side * n, y: s.y + s.vy * guess - back * n + side * c, vx: s.vx, vy: s.vy, rot: s.rot, speed: Math.hypot(s.vx, s.vy) };
  }
  return {
    spot,
    reset(way = -Math.PI / 2) { past = []; course = way; next = 0; },
    // Once in a step, after the player has moved. crew = who flies in it, everybody gets the nearest free place
    update(dt, time, crew) {
      if (Math.hypot(leader.vx, leader.vy) > MOVING) {
        const to = Math.atan2(leader.vy, leader.vx), d = turnTo(course, to);
        course = Math.abs(d) > FLIP ? to : course + d * (1 - Math.exp(-dt * SWING));
      }
      past.push(now(time));
      while (time - past[0].time > MEMORY) past.shift();
      if (time < next && crew.every(a => a.place < crew.length)) return;
      next = time + SWAP;
      const left = new Set(crew);
      for (let place = 0; place < crew.length; place++) {
        const { x, y } = spot(place, 0);
        let best = null, least = Infinity;
        for (const a of left) { const d = Math.hypot(a.x - x, a.y - y) - (a.place === place ? KEEP : 0); if (d < least) { least = d; best = a; } }
        best.place = place; left.delete(best);
      }
    }
  };
}
