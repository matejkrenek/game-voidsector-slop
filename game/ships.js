// Ships to fly. gun = the main weapon, ability = what E does (weapons.js), start = modules from the beginning,
// hangars = how many hangars the station needs, cost = price in raw materials
export const SHIPS = {
  viper: { name: 'Viper', text: 'Quick, honest, good at everything.', hangars: 0, cost: {}, hull: 100, shield: 30, speed: 165, accel: 520, mining: 40, hold: 60, ability: 'nova', start: {},
    gun: { name: 'Pulse cannon', dmg: 10, rate: 5.2, count: 1, spread: 0.05, speed: 430, life: 0.75, size: 3, pierce: 0, sound: 'laser', color: '#7dffa0' } },
  driller: { name: 'Driller', text: 'The beam cuts rock and hulls alike.', hangars: 1, cost: { iron: 120, crystal: 20 }, hull: 110, shield: 30, speed: 150, accel: 480, mining: 78, burn: 1, hold: 75, ability: 'nova', start: { drill: 1 },
    gun: { name: 'Pulse cannon', dmg: 8, rate: 4, count: 1, spread: 0.05, speed: 430, life: 0.7, size: 3, pierce: 0, sound: 'laser', color: '#ffc766' } },
  phantom: { name: 'Phantom', text: 'Fragile. The dash cuts through enemies.', hangars: 1, cost: { iron: 90, crystal: 45 }, hull: 70, shield: 30, speed: 205, accel: 760, mining: 32, hold: 45, ability: 'blades', ram: 40, start: { engine: 1 },
    gun: { name: 'Needler', dmg: 5.5, rate: 11, count: 1, spread: 0.12, speed: 520, life: 0.55, size: 2, pierce: 1, sound: 'needle', color: '#ff9de0' } },
  hauler: { name: 'Hauler', text: 'A huge hold, a weak gun and two wingmen.', hangars: 2, cost: { iron: 200, crystal: 60, plasma: 10 }, hull: 120, shield: 30, speed: 145, accel: 440, mining: 44, hold: 140, ability: 'swarm', start: { drones: 2 },
    gun: { name: 'Pulse cannon', dmg: 7, rate: 4.2, count: 1, spread: 0.05, speed: 430, life: 0.7, size: 3, pierce: 0, sound: 'laser', color: '#a8ff7a' } },
  titan: { name: 'Titan', text: 'Slow armor with a scatter cannon.', hangars: 2, cost: { iron: 220, crystal: 60, plasma: 20, dark: 3 }, hull: 170, shield: 50, speed: 132, accel: 420, mining: 46, hold: 70, ability: 'fortress', start: { plating: 1 },
    gun: { name: 'Scattergun', dmg: 8, rate: 1.9, count: 6, spread: 0.42, speed: 390, life: 0.42, size: 3, pierce: 0, sound: 'scatter', color: '#ff9a5c' } }
};
