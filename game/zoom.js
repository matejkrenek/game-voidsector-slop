// How close the player looks at the flight: the wheel, or + and -. It is remembered with the settings (settings.view, 0 far to 1 close, in the middle as usual).
// Films, the dock, talks and the build mode have a zoom of their own, after them the camera comes back to this one. Over a planet the wheel changes the height instead (visit.js)
import { setSetting, settings } from '../ui/data.js';

const FAR = 0.5, CLOSE = 2, STEPS = 8;   // the limits, and how many steps are between them; the usual zoom is one of them

// free() = the player has the ship in hand, idle() = nobody else moves the camera
export function createZoom({ camera, input }, { free, idle }) {
  const api = {
    get value() { return FAR * (CLOSE / FAR) ** settings.view; },
    // Once in a step of the flight
    update() {
      const by = free() ? Math.sign(-input.wheel) || input.hit('closer') - input.hit('farther') : 0;   // one step at a time, a touchpad sends many turns at once
      const at = Math.max(0, Math.min(STEPS, Math.round(settings.view * STEPS) + by)) / STEPS;
      if (by && at !== settings.view) setSetting('view', at);
      if (idle()) camera.zoomTo(api.value);
    }
  };
  return api;
}
