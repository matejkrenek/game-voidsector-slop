// PROTOTYPE. What sections of a wreck give, by the zone the wreck lies in: [[id of a good, how many]]. Not a table of the Database yet
export const BEAM = 2;   // the mining beam it takes
export const LOOT = {
  wing:   [[['plate', 1]], [['plate', 2]], [['alloy', 2]], [['alloy', 2]], [['frame', 1]], [['armour', 1]]],
  gun:    [[['lens', 1]], [['circuit', 1]], [['circuit', 1]], [['optics', 1]], [['optics', 1]], [['optics', 1]]],
  engine: [[['plate', 1]], [['cell', 2]], [['cell', 2]], [['rod', 2]], [['rod', 3]], [['rod', 3]]],
  gear:   [[['lens', 1]], [['circuit', 1]], [['circuit', 1]], [['optics', 1]], [['optics', 1]], [['processor', 1]]],
  hull:   [[['plate', 2]], [['plate', 3]], [['frame', 1]], [['frame', 1]], [['frame', 1]], [['armour', 1]]],
  core:   [[['cell', 2]], [['frame', 1]], [['rod', 4]], [['reactor', 1]], [['reactor', 1], ['processor', 1]], [['phase', 1]]]
};
export const NAMES = { wing: 'Křídlo', gun: 'Zbraň', engine: 'Motor', gear: 'Přístroj', hull: 'Trup', core: 'Reaktor' };
