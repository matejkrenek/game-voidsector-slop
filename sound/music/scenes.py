# Music of film scenes, it starts with the scene. Run: python3 scenes.py <folder> [song ...]
from band import *

@sound
def cello(m, sec):   # solo string: slides into the note, vibrato comes later, the wood of the body rings
    n = int((sec + .35) * SR); t = secs(n); p = vibrato(m, n, 5.1, .0065, .7, .6); f = hz(m)
    x = sum(np.sin(2 * np.pi * k * p) / k ** .9 for k in range(1, 26) if k * f < 7500); swell = np.minimum(1, .55 + .45 * t / max(.4, sec * .45))
    body = low(x, 750) * .75 + sum(band(x, c, q) * a for c, q, a in ((230, 4, .5), (430, 5, .55), (980, 4, .4), (2300, 3, .22))); bow = band(noise.normal(0, 1, n), 2600, 1.2) * .035
    return (low(body, 3400) + bow) * swell * env(n, min(.16, sec / 3), .32) * .5
@sound
def felt(m, sec):   # soft piano with the hammer heard
    n = int((min(sec, 4) + 1.2) * SR); t = secs(n); f = hz(m)
    x = sum(np.sin(2 * np.pi * k * f * np.sqrt(1 + .0004 * k * k) * t) / k ** 1.7 * np.exp(-t * (.7 + .45 * k)) for k in range(1, 9) if k * f < 6000)
    return (x + low(noise.normal(0, 1, n), 500) * np.exp(-t * 70) * .25) * env(n, .006, .6)

def betrayal():   # an execution (game/execution.js): the lament of a cello, silence before the shot at the end of the fifth bar, everybody comes in with the sixth
    s = Score('betrayal', 72, 'Dm Dm7 Bbmaj7 Gm A7b9 Dm Bbmaj7 F C Gm Ebmaj7 A7'); quiet, full = range(4), range(5, 12)
    s.comp('pad', strings, 'x...............', 50, quiet, vol=.055); s.comp('pad', strings, 'x...............', 57, full, vol=.1); s.comp('pad', choir, 'x...............', 62, range(5, 11), vol=.085)
    s.tune('pad', strings, 'a4/8 r/8', 4, vol=.05); s.tune('pad', strings, 'bb4/8 r/8', 4, vol=.05)
    s.tune('bass', drone, 'd2/12 r/4 | c2/12 r/4 | bb1/12 r/4 | g1/12 r/4 | a1/4 r/12', vol=.3, times=1)
    s.tune('bass', cello, 'd2/16 | bb1/16 | a1/16 | c2/16 | g1/16 | eb2/16 | a1/12 r/4', 5, vol=.5, times=1); s.tune('bass', upright, 'd1/16 | bb1/16 | f1/16 | c2/16 | g1/16 | eb1/16 | a1/16', 5, vol=.5, times=1)
    s.run('arp', felt, '0.....1.2.....1.', 62, quiet, vol=.2, long=5, times=1); s.tune('arp', felt, 'c#5/8 r/8', 4, vol=.22, times=2)
    s.run('arp', felt, '0.1.2.3.4.3.2.1.', 57, full, vol=.17, long=4, times=1)
    s.tune('lead', cello, 'r/4 a3/8 d4/4 | f4/10 e4/2 d4/4 | d4/6 c4/2 bb3/8 | g3/4 bb3/4 d4/8 | c#4/7 r/9 | a4/12 g4/2 f4/2 | f4/6 e4/2 d4/8 | c5/8 a4/4 f4/4 | g4/10 f4/2 e4/4 | d4/4 g4/4 bb4/8 | bb4/4 g4/4 eb4/8 | c#4/8 e4/4 a3/4', vol=.32, keep=.12, times=2)
    s.tune('lead', cello, 'a5/12 g5/2 f5/2 | f5/6 e5/2 d5/8 | c6/8 a5/4 f5/4 | g5/10 f5/2 e5/4 | d5/4 g5/4 bb5/8 | bb5/4 g5/4 eb5/8', 5, vol=.13, pan=.35, keep=.2, times=2)
    for b in range(2, 5):   # a heart
        for at, v in ((0, 1), (1.7, .6), (8, 1), (9.7, .6)): s.hit(KIT, 'taiko', b, at=at, vol=.4 * v)
    for i in range(6): s.hit(KIT, 'taiko', 4, at=13 + i * .5, vol=.12 + .07 * i)
    s.hit(KIT, 'taiko', 5, 6, 7, 8, 9, 10, vol=.9); s.hit(KIT, 'low', 6, 7, 8, 9, 10, at=12, vol=.5); s.hit(KIT, 'crash', 5, 9, vol=.7)
    return s

LEVELS = {'betrayal': ({'pad': -27, 'bass': -25, 'arp': -29, 'lead': -22, 'drums': -27}, {'pad': (4.5, .5), 'arp': (4, .45), 'lead': (3.5, .4), 'bass': (2, .15), 'drums': (3, .35)})}
if __name__ == '__main__': main([betrayal], LEVELS)
