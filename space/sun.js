// A sun painted by the graphics card: too large for a sprite and never still. Its surface boils and turns, spots and cracks drift over it, flames run along its edge, loops of plasma rise from it and its corona fades into space. All in whole pixels and a few tones, as the rest of the game.
// Colours and shapes are from its row (data/suns.js). And the heat over the picture when a ship burns
import { makeShader } from 'engine';

const NOISE = `
float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float cloud(vec3 p) { float s = 0.0, w = 0.5; for (int i = 0; i < 4; i++) { s += noise(p) * w; p = p * 2.03 + 17.1; w *= 0.5; } return s / 0.9375; }`;

makeShader({
  id: 'sun',
  code: `${NOISE}
uniform float R, reach, time, grain, spots, cracks, flares, core, seed; uniform vec3 dark, color, hot, corona;
const float TONES = 9.0;
// From the darkest to white, in tones made of whole pixels
vec3 ramp(float v, vec2 p) {
  v = clamp(floor(clamp(v, 0.0, 1.0) * TONES + bayer(p)) / TONES, 0.0, 1.0);
  return v < 0.45 ? mix(dark, color, v / 0.45) : v < 0.85 ? mix(color, hot, (v - 0.45) / 0.4) : mix(hot, vec3(1.0), (v - 0.85) / 0.15 * 0.7);
}
vec4 paint(vec2 p) {
  p = floor(p) + 0.5;
  float d = length(p), up = d - R;
  vec2 way = p / max(d, 1.0);
  float lick = cloud(vec3(way * R / 60.0 + (noise(vec3(p / 30.0, time * 0.6)) - 0.5) * 0.9, time * 0.35 + seed)), tongue = pow(lick, 2.4) * (55.0 + 90.0 * flares) + (noise(vec3(p / 13.0 - way * time * 2.2, time * 0.8)) - 0.5) * 30.0;   // flames along the edge
  if (up < 0.0) {
    float z = sqrt(max(0.0, 1.0 - d * d / (R * R))), turn = time * 9.0 / R;
    vec3 n = vec3(p / R * (1.0 + 0.18 * (1.0 - z)), z * 0.4);   // rounder at the edge, but never smeared there
    n.xz = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * n.xz;
    vec3 q = n * R / (62.0 * grain) + seed;
    vec3 bend = vec3(cloud(q * 0.45 + time * 0.05), cloud(q * 0.45 + 40.0 - time * 0.04), cloud(q * 0.45 + 80.0));
    float boil = cloud(q + bend * 3.2 + vec3(0.0, 0.0, time * 0.16)), wide = noise(n * R / (330.0 * grain) + seed + 9.0 + time * 0.012), vein = 1.0 - abs(cloud(q * 0.55 + bend * 1.6 + 7.0) * 2.0 - 1.0);
    float v = 0.12 + 0.62 * smoothstep(0.22, 0.78, boil) + 0.22 * (wide - 0.4);
    float spot = smoothstep(0.62, 0.8, noise(n * R / (150.0 * grain) + seed * 2.0 + 31.0)) * spots;
    v = mix(v, 0.02, spot);
    v *= 0.5 + 0.5 * pow(z, 0.45);
    v *= core;
    v += cracks * smoothstep(0.86, 0.985, vein) * (0.55 + 0.4 * sin(time * 0.7 + wide * 20.0)) * (0.35 + 0.65 * z);
    v += exp(up / 16.0) * 0.42 + exp(up / 70.0) * 0.14;   // the edge shines
    return vec4(ramp(v, p), 1.0);
  }
  float t = clamp(up / reach, 0.0, 1.0);
  float rays = cloud(vec3(way * 5.0, seed + time * 0.03)) * 0.65 + cloud(vec3(way * 17.0, seed + 5.0 + up / 900.0 - time * 0.12)) * 0.5;
  float light = pow(1.0 - t, 3.2) * (0.16 + 0.5 * rays) + exp(-up / 42.0) * 0.45;
  float flame = smoothstep(up, up + 20.0, tongue) * exp(-up / 90.0);
  // Loops of plasma: each rises, hangs there and falls back, then another one somewhere else
  float loop = 0.0;
  for (int i = 0; i < 9; i++) {
    float k = float(i), life = time / (16.0 + 5.0 * hash(vec3(k, seed, 1.0))) + hash(vec3(k, seed, 2.0)), at = floor(life), now = life - at;
    if (hash(vec3(k, at, seed)) > flares) continue;
    float a = hash(vec3(at, k, seed + 3.0)) * 6.2832, size = 60.0 + 170.0 * hash(vec3(k, at, seed + 4.0)), rise = sin(now * 3.14159);
    vec2 c = vec2(cos(a), sin(a)), s = vec2(dot(p, c) - R, dot(p, vec2(-c.y, c.x)));
    s.x /= max(0.05, rise) * (0.8 + 0.7 * hash(vec3(k, at, 6.0)));
    float r = length(s), wave = (noise(vec3(s / 22.0, time * 0.8 + k)) - 0.5) * 20.0, thick = 5.0 + 9.0 * rise;
    loop = max(loop, smoothstep(thick, 0.0, abs(r + wave - size)) * rise * (0.55 + 0.45 * noise(vec3(s / 9.0, time * 2.0))));
  }
  float all = light + flame * 0.7 + loop * 0.95;
  all = floor(all * 14.0 + bayer(p)) / 14.0;
  vec3 c = mix(corona, hot, clamp(max(flame * 0.8, loop * 0.85) + light * 0.5, 0.0, 1.0));
  return vec4(c * min(all, 1.0), clamp(loop * 0.7 + flame * 0.6, 0.0, 0.85));
}`
});

// Heat over the whole picture, from the edges: heat 0 to 1, beat = how much it throbs now. way = to the sun, there it is the strongest
makeShader({
  id: 'heat-haze',
  code: `${NOISE}
uniform float heat, beat, time; uniform vec2 way; uniform vec3 color;
vec4 paint(vec2 p) {
  vec2 q = p / half_;
  float edge = max(abs(q.x), abs(q.y)), waves = cloud(vec3(p.x / 34.0, p.y / 22.0 + time * 1.7, time * 0.35));
  float side = 0.55 + 0.45 * dot(normalize(p + 0.01), way), a = smoothstep(1.0 - 0.4 * heat, 1.45, edge + (waves - 0.5) * 0.4) * (0.4 + 0.6 * side) * heat * (0.7 + 0.45 * beat);
  a = floor(a * 10.0 + bayer(p)) / 10.0;
  return vec4(mix(color, vec3(1.0, 0.85, 0.6), a * 0.5) * a * 0.85, a * 0.25);
}`
});

// x, y = its middle
export const drawSun = (g, { row, x, y, r, heat, key }, time) => g.shade('sun', x, y, heat * 2, heat * 2, { R: r, reach: heat - r, time: time * row.churn, grain: row.grain, spots: row.spots, cracks: row.cracks, flares: row.flares, core: row.core, seed: [...key].reduce((n, c) => (n * 7 + c.charCodeAt(0)) % 97, 3), dark: row.dark, color: row.color, hot: row.hot, corona: row.corona });
