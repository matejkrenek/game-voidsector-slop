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

# All songs of an execution have the same plan, because every film is cut to it: bars of 3.33 s, four quiet ones, silence from the middle of the fifth, all in with the sixth
@sound
def box(m, sec):   # music box
    n = int(1.8 * SR); t = secs(n); f = hz(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 6) + .12 * np.sin(2 * np.pi * 6.2 * f * t) * np.exp(-t * 18)) * np.exp(-t * 3.2) * env(n, .002, .4)
@sound
def bugle(m, sec):   # lone trumpet, the tone opens with the breath
    n = int((sec + .2) * SR); p = vibrato(m, n, 5.2, .005, .8, .4); f = hz(m); x = sum(np.sin(2 * np.pi * k * p) / k ** .75 for k in range(1, 18) if k * f < 8000); a = np.minimum(1, secs(n) / .09)
    return (low(x, 900) * (1 - a) + low(x, 2600) * a) * env(n, .035, .2) * .5
@sound
def bow(m, sec):   # short stroke of low strings
    n = int(.34 * SR); return low(saw(hz(m), n, -8) + saw(hz(m), n, 7), 1700) * env(n, .012, .12, .5, 9) * .6

def requiem():   # the circle: a music box turns in three, a far voice, then organ and choir
    s = Score('requiem', 54, 'Cm Cm7 Abmaj7 Fm G7b9 Cm Ab Eb Bb Fm Dm7b5 G7', steps=12); quiet, full = range(4), range(5, 12)
    s.run('arp', box, '0.2.1.3.2.1.', 72, quiet, vol=.2, long=2, times=2); s.tune('arp', box, 'b5/2 ab5/2 f5/2 r/6', 4, vol=.2, times=2); s.run('arp', bell, '0...2...1...', 60, full, vol=.07, long=3, times=1)
    s.comp('pad', choir, 'x...........', 48, quiet, vol=.05); s.tune('pad', choir, 'g3/6 r/6', 4, vol=.06); s.tune('pad', choir, 'b3/6 r/6', 4, vol=.06)
    s.comp('pad', organ, 'x...........', 48, full, vol=.06); s.comp('pad', choir, 'x...........', 60, full, vol=.1)
    s.tune('bass', drone, 'c2/9 r/3 | bb1/9 r/3 | ab1/9 r/3 | f1/9 r/3 | g1/3 r/9', vol=.28, times=1); s.tune('bass', organ, 'c2/12 | ab1/12 | eb2/12 | bb1/12 | f2/12 | d2/12 | g1/9 r/3', 5, vol=.4, times=1); s.tune('bass', upright, 'c1/12 | ab1/12 | eb1/12 | bb1/12 | f1/12 | d1/12 | g1/9 r/3', 5, vol=.4, times=1)
    s.tune('lead', ghost, 'r/4 g4/8 | bb4/8 g4/4 | c5/8 ab4/4 | f4/4 ab4/4 c5/4 | b4/5 r/7', vol=.3, keep=.15, times=2)
    s.tune('lead', strings, 'eb5/8 d5/2 c5/2 | c5/8 ab4/4 | bb4/8 g4/4 | d5/8 f5/4 | f5/4 eb5/4 c5/4 | d5/4 c5/4 ab4/4 | b4/8 r/4', 5, vol=.2, keep=.15, times=2)
    s.tune('lead', cello, 'eb4/8 d4/2 c4/2 | c4/8 ab3/4 | bb3/8 g3/4 | d4/8 f4/4 | f4/4 eb4/4 c4/4 | d4/4 c4/4 ab3/4 | b3/8 r/4', 5, vol=.26, times=1)
    s.hit(KIT, 'taiko', 0, 1, 2, 3, vol=.35); s.hit(KIT, 'taiko', 4, at=0, vol=.6); s.hit(KIT, 'taiko', *full, vol=.9)
    for at in (4, 8): s.hit(KIT, 'low', *range(5, 11), at=at, vol=.4)
    s.hit(KIT, 'crash', 5, 9, vol=.7)
    return s

def mercy():   # let go: a hopeful tune on guitar and flute that begins to run, afterwards the same tune in minor
    s = Score('mercy', 144, 'D Bm7 G A A7 Bm G D A Em G F#7', steps=32); full = range(5, 12)
    s.run('arp', nylon, '0...1...2...3...4...3...2...1...', 50, range(3), vol=.24, long=5, times=2); s.run('arp', nylon, '0.1.2.3.2.1.2.3.' * 2, 50, [3], vol=.24, long=3, times=1); s.run('arp', nylon, '0.1.2.3.4.3.2.1.................', 50, [4], vol=.26, long=3, times=1)
    s.run('arp', felt, '0.......2.......1.......2.......', 59, full, vol=.22, long=8, times=1)
    s.comp('pad', strings, 'x' + '.' * 31, 57, range(1, 4), vol=.06); s.tune('pad', strings, 'c#4/12 r/20', 4, vol=.06); s.tune('pad', strings, 'g4/12 r/20', 4, vol=.06); s.comp('pad', strings, 'x' + '.' * 31, 54, full, vol=.11); s.comp('pad', choir, 'x' + '.' * 31, 62, range(5, 11), vol=.05)
    s.tune('bass', upright, 'd2/32 | b1/32 | g1/32', vol=.45, times=1); s.line('bass', bow, '1.1.1.1.1.1.1.1.5.5.5.5.8.8.8.8.', 33, [3], vol=.4); s.line('bass', bow, '1.1.1.1.1.1.1.1.................', 33, [4], vol=.45)
    s.tune('bass', cello, 'b1/32 | g2/32 | d2/32 | a1/32 | e2/32 | g2/32 | f#2/24 r/8', 5, vol=.45, times=1); s.tune('bass', upright, 'b1/32 | g1/32 | d1/32 | a1/32 | e1/32 | g1/32 | f#1/24 r/8', 5, vol=.4, times=1)
    s.tune('lead', flute, 'r/8 a4/8 d5/8 e5/8 | f#5/16 e5/8 d5/8 | b4/12 d5/4 g5/16 | f#5/8 e5/8 c#5/8 e5/8 | a5/13 r/19', vol=.26, gap=6, keep=.2, times=2)
    s.tune('lead', cello, 'r/8 f#4/8 b4/8 c#5/8 | d5/16 c#5/8 b4/8 | a4/12 d5/4 f#5/16 | e5/16 c#5/8 a4/8 | g4/12 b4/4 e5/16 | d5/16 b4/8 g4/8 | a#4/20 r/12', 5, vol=.32, gap=6, keep=.12, times=2)
    for i in range(16): s.hit(KIT, 'soft', 3, at=i * 2, vol=.3 + .035 * i)
    for i in range(8): s.hit(KIT, 'taiko', 4, at=i * 2, vol=.25 + .06 * i)
    s.hit(KIT, 'taiko', 5, vol=1); s.hit(KIT, 'taiko', 7, 9, vol=.6); s.hit(KIT, 'low', *range(6, 11), at=16, vol=.35); s.hit(KIT, 'crash', 5, vol=.6)
    return s

def march():   # between the rows: field drums and a lone trumpet, then the whole brass
    s = Score('march', 72, 'Gm Gm Eb Cm D7 Gm Eb Bb F Cm Gm D'); quiet, full = range(4), range(5, 12)
    s.comp('pad', strings, 'x...............', 43, quiet, vol=.07); s.tune('pad', strings, 'd3/7 r/9', 4, vol=.08); s.tune('pad', strings, 'c4/7 r/9', 4, vol=.08); s.comp('pad', horn, 'x...........x...', 50, full, vol=.09, spread=.7); s.comp('pad', choir, 'x...............', 62, range(5, 11), vol=.05)
    s.line('bass', upright, '1...5...1...5...', 31, quiet, vol=.45); s.tune('bass', upright, 'd1/4 r/12', 4, vol=.5, times=1); s.tune('bass', horn, 'g1/16 | eb2/16 | bb1/16 | f1/16 | c2/16 | g1/16 | d2/10 r/6', 5, vol=.4, times=1); s.line('bass', upright, '1.......5.......', 31, full, vol=.45)
    s.tune('arp', bell, 'g3/16 | r/16 | eb3/16 | r/16 | d3/4 r/12 | g3/16 | eb3/16 | bb3/16 | f3/16 | c3/16 | g3/16 | r/16', vol=.3, times=1)
    s.tune('lead', bugle, 'r/4 d4/3 d4/1 g4/8 | bb4/6 a4/2 g4/8 | g4/3 bb4/1 eb5/8 d5/4 | c5/6 bb4/2 a4/4 g4/4 | f#4/7 r/9 | d5/12 c5/2 bb4/2 | bb4/8 g4/8 | f5/10 d5/2 bb4/4 | c5/12 a4/4 | eb5/8 d5/4 c5/4 | d5/8 bb4/4 g4/4 | a4/10 r/6', vol=.3, keep=.22, times=3)
    s.tune('lead', horn, 'bb3/12 a3/2 g3/2 | g3/8 eb3/8 | d4/10 bb3/2 g3/4 | a3/12 f3/4 | c4/8 bb3/4 a3/4 | bb3/8 g3/4 d3/4 | f#3/10 r/6', 5, vol=.2, pan=-.3, times=1)
    for b, v in zip(range(4), (.3, .38, .46, .56)): s.groove(KIT, [b], v, snare='x..4x.4.x..4x445', soft='x.......x.......')
    for i in range(32): s.hit(KIT, 'snare', 4, at=i * .25, vol=.12 + .016 * i)   # the roll, then nothing
    s.groove(KIT, range(5, 11), .5, snare='x..4x.4.x..4x445'); s.hit(KIT, 'taiko', *full, vol=.8); s.hit(KIT, 'low', *range(5, 11), at=8, vol=.5); s.hit(KIT, 'crash', 5, 8, vol=.7)
    return s

def descent():   # the dive: cold machines and a far voice, then guitars at half the speed
    s = Score('descent', 144, 'Em C Am B7 B7 Em C G D Am C B7', steps=32); quiet, full = range(4), range(5, 12)
    s.run('arp', pluck, '0.2.1.2.3.2.1.2.' * 2, 52, range(1, 4), vol=.16, long=2, times=2); s.run('arp', pluck, '0.2.1.2.3.2.1.2.................', 52, [4], vol=.16, long=2, times=1); s.run('arp', pluck, '0.2.1.2.3.2.1.2.4.2.1.2.3.2.1.2.', 64, full, vol=.13, long=2, times=2)
    s.comp('pad', strings, 'x' + '.' * 31, 52, quiet, vol=.06); s.comp('pad', guitar, 'x.......................x.......', 40, full, vol=.05, spread=.8); s.comp('pad', strings, 'x' + '.' * 31, 64, full, vol=.07)
    s.tune('bass', drone, 'e1/24 r/8 | c2/24 r/8 | a1/24 r/8 | b1/24 r/8 | b1/6 r/26', vol=.3, times=1); s.line('bass', reese, '1...1...1...1...1...1...1...1...', 28, range(2, 4), vol=.22); s.line('bass', reese, '1.1.1.1.1.1.1.1.................', 28, [4], vol=.24)
    s.tune('bass', reese, 'e1/24 e1/8 | c1/24 c1/8 | g1/24 g1/8 | d1/24 d1/8 | a1/24 a1/8 | c1/24 c1/8 | b1/20 r/12', 5, vol=.5, times=1)
    s.tune('lead', ghost, 'r/8 e4/24 | g4/16 e4/16 | a4/16 c5/16 | b4/16 f#4/16 | d#5/12 r/20', vol=.3, gap=6, keep=.25, times=3)
    s.tune('lead', scream, 'e5/20 d5/4 b4/8 | c5/16 e5/8 g5/8 | b5/16 a5/8 g5/8 | f#5/16 d5/16 | e5/12 c5/4 a4/16 | g5/16 e5/8 c5/8 | d#5/20 r/12', 5, vol=.2, gap=6, keep=.25, times=3)
    s.groove(KIT, [2], .5, soft='x.......'); s.groove(KIT, [3], .7, soft='x...x...', hat='..5.')
    for i in range(16): s.hit(KIT, 'tom', 4, at=i, vol=.25 + .045 * i)
    s.groove(KIT, range(5, 11), .9, hard='x.........x.............x.......', big='................x...............', hat='x...5...'); s.hit(KIT, 'hard', 11, vol=.9); s.hit(KIT, 'taiko', 5, 9, vol=.9); s.hit(KIT, 'crash', 5, 7, 9, vol=.7)
    return s

# The opening (game/opening.js) and the main menu have one theme: the scouts and their way home
THEME = 'd4/6 e4/2 f4/4 a4/4 | c5/10 bb4/2 a4/4 | g4/6 a4/2 bb4/4 d5/4 | a4/12 r/4'
CALL = 'f5/6 g5/2 a5/8 | d5/8 f5/4 bb5/4 | a5/12 g5/2 f5/2 | g5/10 e5/4 c5/2'
HOME = 'bb5/8 a5/4 g5/4 | f5/8 a5/4 d5/4 | bb4/4 d5/4 f5/4 g5/4 | a5/12 r/4'
def brass(s, stem, text, start, vol): s.tune(stem, horn, text, start, vol=vol, times=2, keep=.2); s.tune(stem, horn, text, start, vol=vol * .7, pan=-.35, shift=-12, times=1)

def exile():   # the opening, 18 bars of 3 s: a squad on its way, the black hole, the jump that tears it apart, silence, the red doubles, the decision, the title
    s = Score('exile', 80, 'Dm F Gm Am Bb Gm A7 Dm Bb A7 Dm Dm Eb A7 Bb C D D'); squad, hole, jump, late = range(4), range(4, 7), range(7, 10), range(14, 16)
    s.comp('pad', strings, 'x...............', 50, squad, vol=.07); s.comp('pad', strings, 'x...............', 50, hole, vol=.09); s.comp('pad', choir, 'x...............', 60, hole, vol=.06); s.comp('pad', choir, 'x...............', 62, jump, vol=.14); s.comp('pad', strings, 'x.......x.......', 62, jump, vol=.1)
    s.tune('pad', ghost, 'a4/16 | r/4 f4/12', 10, vol=.1, times=2); s.comp('pad', choir, 'x...............', 50, range(12, 14), vol=.1); s.comp('pad', strings, 'x...............', 57, late, vol=.12); s.comp('pad', choir, 'x...............', 62, late, vol=.13)
    s.tune('pad', strings, 'd4/16 | d4/8 r/8', 16, vol=.12, times=1); s.tune('pad', strings, 'f#4/16 | f#4/8 r/8', 16, vol=.1, times=1); s.tune('pad', choir, 'a4/16 | a4/8 r/8', 16, vol=.16, times=1); s.tune('pad', choir, 'd5/16 | d5/8 r/8', 16, vol=.14, times=1)
    s.tune('bass', drone, 'd2/16 | f1/16 | g1/16 | a1/16 | bb1/16 | g1/16 | a1/14 r/2', vol=.26, times=1); s.line('bass', upright, '1...............', 26, squad, vol=.4)
    s.line('bass', bow, '1.1.1.1.1.1.1.1.', 38, [4], vol=.4); s.line('bass', bow, '1.115.1.1.115.8.', 38, [5], vol=.5); s.line('bass', bow, '1111111111111111', 33, [6], vol=.5); s.line('bass', bow, '1.115.118.115.11', 33, jump, vol=.6); s.line('bass', reese, '1...............', 26, jump, vol=.35)
    s.tune('bass', drone, 'd1/16 | d1/14 r/2 | eb1/16 | a1/14 r/2', 10, vol=.34, times=1); s.line('bass', reese, '1.......1.......', 26, range(12, 14), vol=.3); s.line('bass', bow, '1.115.1.1.115.8.', 38, late, vol=.6); s.line('bass', upright, '1.......1.......', 26, late, vol=.5); s.tune('bass', horn, 'd2/16 | d2/8 r/8', 16, vol=.45, times=1); s.tune('bass', drone, 'd1/16 | d1/10 r/6', 16, vol=.4, times=1)
    s.run('arp', felt, '0...1...2...1...', 62, squad, vol=.13, long=6, times=2); s.run('arp', bow, '0.1.2.1.0.1.2.1.', 57, [4], vol=.16, times=1); s.run('arp', bow, '0121012101210121', 57, [5], vol=.2, times=1); s.run('arp', bow, '0121232101212321', 57, [6], vol=.25, times=1); s.run('arp', bow, '0123212301232123', 62, jump, vol=.3, times=1)
    s.tune('arp', felt, 'r/8 d5/8 | a4/8 f4/8', 10, vol=.3, times=4, gap=4, keep=.5); s.run('arp', bell, '0.......1.......', 50, range(12, 14), vol=.16, long=6, times=1); s.run('arp', bow, '0121232101212321', 62, late, vol=.26, times=1); s.tune('arp', bell, 'd4/16 | r/16', 16, vol=.3, times=1)
    s.tune('lead', horn, THEME, vol=.2, times=3, keep=.25); s.tune('lead', horn, 'd5/6 c5/2 bb4/8 | bb4/6 a4/2 g4/8 | c#5/6 e5/4 g5/6', 4, vol=.2, times=2); s.tune('lead', horn, 'bb2/16 | g2/16 | a2/16', 4, vol=.3, times=1)
    brass(s, 'lead', 'f5/6 g5/2 a5/8 | d5/8 f5/4 bb5/4 | a5/4 g5/4 e5/4 c#5/4', 7, .3); s.tune('lead', strings, 'f5/6 g5/2 a5/8 | d5/8 f5/4 bb5/4 | a5/4 g5/4 e5/4 c#5/4', 7, vol=.16, times=2)
    s.tune('lead', cello, 'r/16 | d4/6 e4/2 f4/8', 10, vol=.32, times=3, keep=.2); s.tune('lead', horn, 'eb3/6 eb3/2 g3/8 | a2/6 a2/2 c#3/8', 12, vol=.36, times=1); s.tune('lead', horn, 'bb2/16 | e3/16', 12, vol=.26, pan=.3, times=1)
    brass(s, 'lead', 'd4/6 e4/2 f4/4 bb4/4 | c5/6 d5/2 e5/4 g5/4 | f#5/16 | f#5/8 r/8', 14, .32); s.tune('lead', strings, 'd5/6 e5/2 f5/4 bb5/4 | c6/6 d6/2 e6/4 g6/4 | f#6/16 | f#6/8 r/8', 14, vol=.12, times=2)
    s.hit(KIT, 'taiko', 0, 2, vol=.35); s.hit(KIT, 'taiko', 4, vol=.7); s.hit(KIT, 'low', 4, at=8, vol=.5); s.groove(KIT, [5], .8, taiko='x.....x.x...x...'); s.groove(KIT, [6], .8, taiko='x...x...x.x.x.xx', low='..x...x...x...x.')
    for i in range(32): s.hit(KIT, 'snare', 6, at=i * .5, vol=.06 + .012 * i)
    s.groove(KIT, jump, 1, taiko='x..x..x.x..x..x.', low='....x.......x.x.', snare='x..4x.4.x..4x445'); s.hit(KIT, 'crash', 7, 8, 9, vol=.7)
    s.hit(KIT, 'hard', 10, vol=1); s.hit(KIT, 'taiko', 10, vol=1.1); s.hit(KIT, 'crash', 10, vol=.9)   # torn apart, then nothing
    for b in (12, 13):
        for at, v in ((0, 1), (1.7, .6), (8, 1), (9.7, .6)): s.hit(KIT, 'taiko', b, at=at, vol=.7 * v)
    for i in range(16): s.hit(KIT, 'snare', 13, at=8 + i * .5, vol=.1 + .03 * i)
    s.groove(KIT, late, 1, taiko='x..x..x.x..x..x.', low='....x.......x.x.', snare='x..4x.4.x..4x445'); s.hit(KIT, 'crash', 14, 15, 16, vol=.8); s.hit(KIT, 'taiko', 16, vol=1.1); s.hit(KIT, 'hard', 16, vol=.9); s.hit(KIT, 'low', 16, at=8, vol=.5)
    return s

def voyage():   # the main menu: the whole theme for brass, choir and war drums
    s = Score('voyage', 88, 'Dm F Gm Am Dm Bb F C Gm Dm Bb A7 Dm F Gm A7'); first, full, last = range(4), range(4, 12), range(12, 16)
    s.comp('pad', strings, 'x...............', 50, first, vol=.09); s.comp('pad', choir, 'x...............', 60, first, vol=.06); s.comp('pad', strings, 'x.......x.......', 57, full, vol=.1); s.comp('pad', choir, 'x...............', 62, full, vol=.13); s.comp('pad', strings, 'x...............', 50, last, vol=.09); s.comp('pad', choir, 'x...............', 57, last, vol=.09)
    s.line('bass', bow, '1.1.1.1.1.1.1.1.', 38, first, vol=.35); s.line('bass', bow, '1.115.1.1.115.8.', 38, full, vol=.5); s.line('bass', bow, '1.1.1.1.1.1.5.1.', 38, last, vol=.4); s.line('bass', upright, '1.......1.......', 26, vol=.45); s.line('bass', drone, '1...............', 26, vol=.22)
    s.run('arp', bow, '0.1.2.1.0.1.2.1.', 57, first, vol=.16, times=1); s.run('arp', bow, '0121232101212321', 62, full, vol=.24, times=1); s.run('arp', bow, '0.1.2.1.0.1.2.1.', 62, last, vol=.2, times=1); s.run('arp', bell, '0...............', 62, full, vol=.14, long=8, times=1)
    brass(s, 'lead', THEME, 0, .26); brass(s, 'lead', CALL, 4, .3); brass(s, 'lead', HOME, 8, .3); s.tune('lead', strings, CALL, 4, vol=.15, times=2); s.tune('lead', strings, HOME, 8, vol=.15, times=2); s.tune('lead', cello, THEME.rsplit('|', 1)[0] + '| a4/8 e4/4 c#4/4', 12, vol=.34, times=2, keep=.2)
    s.groove(KIT, first, .7, taiko='x.......x.....x.', low='......x.........'); s.groove(KIT, full, 1, taiko='x..x..x.x..x..x.', low='....x.......x.x.', snare='x..4x.4.x..4x445'); s.groove(KIT, last, .6, taiko='x.......x.......'); s.hit(KIT, 'crash', 0, 4, 8, 12, vol=.6)
    for i in range(32): s.hit(KIT, 'snare', 3, at=i * .5, vol=.05 + .012 * i)
    return s

def blackout():   # the power of the ship is out (game/crash.js): it hits at once, because an outage may take two seconds. Racing low strings, brass that leans in, war drums
    s = Score('blackout', 126, 'Am Am Fm Fm Am Am E7b9 E7b9 Am F Dm Bb Am F E7b9 E7b9'); first, full, ends = range(8), range(8, 16), (6, 7, 14, 15)
    s.comp('pad', strings, 'x.......x.......', 50, first, vol=.09); s.comp('pad', strings, 'x.......x.......', 57, full, vol=.1); s.comp('pad', choir, 'x...............', 57, first, vol=.08); s.comp('pad', choir, 'x...............', 62, full, vol=.14)
    s.line('bass', bow, '1.112.1.1.114.2.', 33, vol=.5); s.line('bass', reese, '1...............', 28, first, vol=.4); s.line('bass', reese, '1.....1.....1...', 28, full, vol=.42); s.line('bass', drone, '1...............', 21, vol=.24)
    s.run('arp', bow, '0121012101210121', 57, first, vol=.24, times=1); s.run('arp', bow, '0123212301232123', 62, full, vol=.28, times=1); s.tune('arp', bell, 'a3/16 | r/16 | g#3/16 | r/16 | a3/16 | r/16 | b3/16 | r/16', vol=.2, times=1)
    brass(s, 'lead', 'a3/12 bb3/4 | a3/16 | c4/12 b3/4 | ab3/16 | a3/12 c4/4 | e4/12 d#4/4 | f4/16 | e4/8 g#4/8', 0, .3)
    brass(s, 'lead', 'a4/12 e4/4 | f4/8 c5/8 | d5/12 f5/4 | e5/8 d5/8 | c5/12 a4/4 | c5/8 f5/8 | f5/16 | e5/8 g#4/8', 8, .3); s.tune('lead', strings, 'a4/12 e4/4 | f4/8 c5/8 | d5/12 f5/4 | e5/8 d5/8 | c5/12 a4/4 | c5/8 f5/8 | f5/16 | e5/8 g#4/8', 8, vol=.14, times=2)
    s.hit(KIT, 'hard', 0, 8, vol=1); s.hit(KIT, 'taiko', *range(0, 16, 2), vol=1.1); s.hit(KIT, 'crash', 0, 8, vol=.5)
    s.groove(KIT, first, .85, taiko='x.....x...x.....', low='...x....x....x..', soft='x.x.....x.x.....'); s.groove(KIT, full, 1, taiko='x..x..x.x..x..x.', low='....x.......x.x.', big='....x.......x...')
    for b in ends:
        for i in range(16): s.hit(KIT, 'tom', b, at=i, vol=.2 + .02 * i + .2 * (b % 2))
    return s

def rescue():   # a ship without fuel is saved (game/rescue.js), 12 bars of 2.5 s: alone, a light far away, they are here, the robots at work, the pull with the whole theme, home
    s = Score('rescue', 96, 'Dm Dm Bb C Dm F Bb C Gm A7 D D'); alone, work, pull = range(2), range(3, 6), range(6, 10)
    s.comp('pad', strings, 'x...............', 50, alone, vol=.05); s.comp('pad', strings, 'x...............', 57, [2], vol=.11); s.comp('pad', choir, 'x...............', 58, [2], vol=.1); s.comp('pad', strings, 'x.......x.......', 57, work, vol=.09); s.comp('pad', choir, 'x...............', 62, [3], vol=.12)
    s.comp('pad', choir, 'x...............', 62, pull, vol=.14); s.comp('pad', strings, 'x.......x.......', 62, pull, vol=.1); s.comp('pad', strings, 'x...............', 57, range(10, 12), vol=.1); s.comp('pad', choir, 'x...............', 62, range(10, 12), vol=.1)
    s.tune('bass', drone, 'd2/16 | d2/16 | bb1/16 | c2/14 r/2', vol=.3, times=1); s.line('bass', bow, '1.1.1.1.1.1.1111', 33, [2], vol=.45); s.line('bass', bow, '1.115.1.1.115.8.', 38, range(3, 10), vol=.55); s.line('bass', upright, '1.......1.......', 26, range(3, 12), vol=.45); s.line('bass', reese, '1...............', 26, range(6, 10), vol=.32)
    s.tune('arp', ping, 'd5/16 | d5/16', vol=.3, times=4, gap=4, keep=.5); s.run('arp', bow, '0.1.2.1.0123123.', 57, [2], vol=.2, times=1); s.run('arp', bow, '0121232101212321', 62, range(3, 10), vol=.25, times=1); s.run('arp', bell, '3.1.2...3.4.2...', 62, work, vol=.1, long=2, times=2); s.run('arp', bell, '0.......2.......', 62, range(10, 12), vol=.18, long=8, times=2)
    s.tune('lead', cello, 'r/4 a3/6 d4/6 | f4/10 e4/6', vol=.26, times=3, keep=.25); s.tune('lead', horn, 'd3/4 f3/4 bb3/8 | e3/4 g3/4 c4/8', 2, vol=.36, times=2); s.tune('lead', horn, 'd4/6 e4/2 f4/4 a4/4 | c5/10 a4/6', 4, vol=.24, times=2)
    brass(s, 'lead', 'f5/6 g5/2 a5/8 | g5/6 e5/2 c5/8 | bb5/8 a5/4 g5/4 | a5/8 g5/4 e5/4', 6, .32); s.tune('lead', strings, 'f5/6 g5/2 a5/8 | g5/6 e5/2 c5/8 | bb5/8 a5/4 g5/4 | a5/8 g5/4 e5/4', 6, vol=.16, times=2); brass(s, 'lead', 'f#5/16 | a4/8 r/8', 10, .24)
    s.hit(KIT, 'taiko', 0, vol=.35); s.groove(KIT, [2], .7, taiko='x...x...x.x.x.xx', low='..x...x...x...x.')
    for i in range(32): s.hit(KIT, 'snare', 2, at=i * .5, vol=.05 + .014 * i)
    s.hit(KIT, 'hard', 3, 6, vol=.9); s.hit(KIT, 'crash', 3, 6, 8, 10, vol=.7); s.groove(KIT, work, .75, taiko='x.....x.x...x...', snare='x..4x.4.x..4x445'); s.groove(KIT, work, .35, anvil='....x.......x...'); s.groove(KIT, pull, 1, taiko='x..x..x.x..x..x.', low='....x.......x.x.', snare='x..4x.4.x..4x445')
    s.hit(KIT, 'taiko', 10, vol=1); s.hit(KIT, 'low', 10, at=8, vol=.5)
    return s

LEVELS = {'betrayal': ({'pad': -27, 'bass': -25, 'arp': -29, 'lead': -22, 'drums': -27}, {'pad': (4.5, .5), 'arp': (4, .45), 'lead': (3.5, .4), 'bass': (2, .15), 'drums': (3, .35)}),
          'requiem': ({'pad': -26, 'bass': -26, 'arp': -29, 'lead': -23, 'drums': -27}, {'pad': (5, .55), 'arp': (4, .5), 'lead': (4.5, .5), 'bass': (2, .15), 'drums': (3.5, .4)}),
          'mercy': ({'pad': -27, 'bass': -26, 'arp': -27, 'lead': -23, 'drums': -28}, {'pad': (4, .45), 'arp': (2.6, .3), 'lead': (3.2, .4), 'bass': (1.2, .12), 'drums': (2.6, .3)}),
          'march': ({'pad': -27, 'bass': -26, 'arp': -29, 'lead': -23, 'drums': -25}, {'pad': (3.5, .4), 'arp': (4.5, .45), 'lead': (4, .45), 'bass': (1.5, .12), 'drums': (1.8, .25)}),
          'descent': ({'pad': -27, 'bass': -24, 'arp': -28, 'lead': -25, 'drums': -24}, {'pad': (3, .3), 'arp': (3, .4), 'lead': (3.5, .4), 'bass': (.6, .06), 'drums': (1.4, .2)}),
          'exile': ({'pad': -26, 'bass': -25, 'arp': -28, 'lead': -23, 'drums': -24}, {'pad': (4.5, .5), 'arp': (3, .3), 'lead': (3.8, .4), 'bass': (2, .15), 'drums': (3, .35)}),
          'voyage': ({'pad': -26, 'bass': -25, 'arp': -28, 'lead': -23, 'drums': -24}, {'pad': (4.5, .5), 'arp': (3, .3), 'lead': (3.8, .4), 'bass': (2, .15), 'drums': (3, .35)}),
          'rescue': ({'pad': -26, 'bass': -24, 'arp': -27, 'lead': -23, 'drums': -23}, {'pad': (4, .45), 'arp': (2.4, .3), 'lead': (3.4, .4), 'bass': (1.4, .12), 'drums': (2.4, .3)}),
          'blackout': ({'pad': -27, 'bass': -23, 'arp': -26, 'lead': -23, 'drums': -22}, {'pad': (3.5, .4), 'arp': (1.6, .22), 'lead': (3, .35), 'bass': (.9, .1), 'drums': (1.8, .25)})}
if __name__ == '__main__': main([betrayal, requiem, mercy, march, descent, exile, voyage, blackout, rescue], LEVELS)
