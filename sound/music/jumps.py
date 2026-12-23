# Music of light speed (ships/light.js), cut to its times: a bar is as long as the charging, 1.4 s. Run: python3 jumps.py <folder> [song ...]
from band import *
from scenes import bow

BAR = 1.4; BPM = 240 / BAR
STOP = .35   # seconds of braking at the end of the flight, the arrival sounds after them

def rush(sec, f0, f1):   # air that gets louder and brighter up to its end
    n = int(sec * SR); k = secs(n) / sec; x = noise.normal(0, 1, n); parts = [f0 * (f1 / f0) ** (i / 5) for i in range(6)]
    return sum(band(x, f, 1.2) * np.maximum(0, 1 - abs(k * 5 - i)) for i, f in enumerate(parts)) * k ** 1.6 * np.minimum(1, (1 - k) / .01)
def climb(m, sec, up):   # a tone that slides up by so many semitones
    n = int(sec * SR); k = secs(n) / sec; p = np.cumsum(hz(m) * 2 ** (up * k ** 1.5 / 12)) / SR; x = sum(np.sin(2 * np.pi * j * p) / j for j in range(1, 12))
    return (low(x, 700) * (1 - k) + low(x, 4200) * k) * k ** .8 * np.minimum(1, (1 - k) / .012) * .5

def light():   # bar 0 the drive charges, bar 1 the start; a flight of four seconds hears the first phrase, bars 1 to 3. A longer one goes on, and the charging comes back as a break: bar 15 lets everything ring out for it
    s = Score('light', BPM, 'Esus F G Am C F G Am Em Dm F C G F G Am'); fly, wide = range(1, 15), (*range(5, 9), 13, 14)
    s.comp('pad', choir, 'x...............', 57, [0], vol=.09); s.comp('pad', strings, 'x.......x.......', 57, [15], vol=.1); s.comp('pad', choir, 'x...............', 62, fly, vol=.15); s.comp('pad', strings, 'x...............', 57, fly, vol=.13); s.comp('pad', bright, 'x..x..x...x.....', 62, fly, vol=.09, long=.8)
    s.put('pad', 0, rush(BAR - .04, 300, 7000), 0, 1.3)
    s.line('bass', reese, '1.1.1.1.11111111', 28, [0], vol=.36); s.line('bass', reese, '1..1..1.1..1..8.', 28, fly, vol=.5); s.line('bass', upright, '1.......1.......', 28, fly, vol=.4)
    s.put('bass', 0, climb(40, BAR - .04, 12), 0, .5)
    s.run('arp', pluck, '0.1.2.3.01234567', 64, [0], vol=.3, times=2); s.run('arp', bow, '0123212301232123', 57, fly, vol=.22, times=1); s.run('arp', pluck, '0.2.4.2.5.4.2.4.', 69, fly, vol=.17, times=3)
    s.run('arp', bell, '0.......2.......', 69, wide, vol=.12, long=4, times=2)
    theme = 'c5/6 e5/2 a5/8 | b5/6 a5/2 g5/8 | c6/12 b5/2 a5/2 | g5/8 e5/8'
    for text, at in ((theme, 1), ('a5/6 c6/2 e6/8 | d6/6 c6/2 b5/8 | c6/8 e6/8 | b5/16', 5), ('a5/8 f5/8 | c6/8 a5/8 | g5/6 e5/2 c6/8 | b5/12 d6/4', 9), ('c6/6 e6/2 a5/8 | b5/6 c6/2 d6/8 | e6/8 r/8', 13)):
        s.tune('lead', horn, text, at, vol=.3, shift=-12, times=2, keep=.2); s.tune('lead', whistle, text, at, vol=.17, times=3); s.tune('lead', strings, text, at, vol=.13, times=1)
    for i in range(14): s.hit(KIT, 'snare', 0, at=i, vol=.08 + .05 * i)
    s.groove(KIT, [0], .8, low='x.......x...x.x.'); s.put('drums', 0, CRASH[:int((BAR - .04) * SR)][::-1], .2, .5)
    s.hit(KIT, 'hard', 1, 5, 9, 13, vol=.9); s.hit(KIT, 'taiko', 1, 5, 9, 13, vol=1); s.hit(KIT, 'crash', 1, 5, 9, 13, vol=1)
    s.groove(KIT, fly, 1, kick='x.........x.....', snare='....x..3.3..x..4', hat='6464646464646464', ride='x...x...x...x...', taiko='......x.......x.')
    s.duck(['pad'], .35, 8, 9)
    return s

def arrival():   # the ship brakes, stops, and it is quiet again. It is heard once from its start and gives way to the usual music (game/mood.js)
    s = Score('arrival', BPM, ' '.join(['C'] * 8)); at = STOP / s.step
    s.put('pad', 0, rush(STOP, 5000, 500) * .8, 0, .5)
    for i, name in enumerate(('c3', 'g3', 'd4', 'e4', 'b4')):
        n = int(6.5 * SR); fade = np.exp(-secs(n) * .28)
        s.put('pad', at, strings(midi(name), 5.7)[:n] * fade[:n], (i - 2) / 3, .13); s.put('pad', at, choir(midi(name) + 12 * (i < 2), 5.9)[:n] * fade[:n], (2 - i) / 3, .12)
    s.put('bass', at, drone(36, 1.5)[:int(5.5 * SR)], 0, .2); s.put('bass', at, upright(24, 2.5), 0, .6); s.put('bass', at, upright(36, 2.5), 0, .4)
    for i, name in enumerate(('g5', 'e5', 'd5', 'b4', 'g4', 'e4')): s.echo('arp', at + i * 3 + i * i * .5, bell(midi(name), .8), -.4 + i * .16, .2 * .85 ** i, 3, .35, 3)
    s.echo('lead', at, horn(midi('g4'), 1.6), 0, .3, 4, .2, 2); s.echo('lead', at + 1, whistle(midi('e5'), 2.2) * np.exp(-secs(int(2.45 * SR)) * .8), 0, .15, 4, .35, 4)
    s.put('drums', at, KIT['taiko'][0], 0, 1); s.put('drums', at, KIT['hard'][0], 0, .7); s.put('drums', at, CRASH, .1, .3); s.put('drums', at + 8, KIT['low'][0], -.2, .3)
    return s

LEVELS = {'light': ({'pad': -25, 'bass': -23, 'arp': -26, 'lead': -23, 'drums': -21}, {'pad': (2.4, .3), 'arp': (1.6, .2), 'lead': (2.6, .3), 'bass': (.5, .05), 'drums': (1.2, .16)}),
          'arrival': ({'pad': -27, 'bass': -29, 'arp': -31, 'lead': -31, 'drums': -34}, {'pad': (4.5, .5), 'arp': (4, .5), 'lead': (3.5, .4), 'bass': (1.5, .12), 'drums': (3, .35)})}
if __name__ == '__main__': main([light, arrival], LEVELS)
