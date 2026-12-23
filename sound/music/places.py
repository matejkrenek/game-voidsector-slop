# Music of quiet places: shop, dock, upgrades and deep space. Run: python3 places.py <folder> [song ...]
from band import *

def shop():   # elevator bossa nova
    s = Score('shop', 124, 'Fmaj9 Dm9 Gm9 C9 Am7 D7b9 Gm9 C9 Bbmaj9 Eb9 Am7 D7b9 Gm9 C9 Fmaj9 C9 ' * 2)
    s.comp('pad', piano, 'x.....5.........', 57, vol=.11, only='upper')
    s.comp('arp', nylon, '..x..x..x...x...x..x..x...x..x..', 55, vol=.16, long=.8, strum=.12, only='upper')
    s.line('bass', upright, '1.....1.5.....5.', 29)
    s.tune('lead', vibes, 'a4/6 c5/2 e5/6 d5/2 | c5/8 a4/4 f4/4 | bb4/6 d5/2 f5/6 e5/2 | d5/10 r/2 c5/2 d5/2 | e5/6 g5/2 e5/4 c5/4 | eb5/6 d5/2 c5/4 f#4/4 | g4/4 bb4/4 d5/4 f5/4 | e5/12 r/4 | '
           'f5/6 a5/2 f5/4 d5/4 | db5/6 f5/2 g5/8 | e5/6 g5/2 e5/4 c5/4 | a4/6 c5/2 eb5/8 | d5/4 bb4/4 g4/4 a4/4 | bb4/6 d5/2 e5/4 g5/4 | a5/12 g5/4 | e5/4 d5/4 c5/4 r/4', vol=.24, keep=.2, times=2)
    s.tune('lead', flute, 'r/4 c5/2 e5/2 g5/4 e5/4 | f5/6 e5/2 d5/8 | r/4 bb4/2 d5/2 f5/4 a5/4 | g5/6 e5/2 d5/8 | r/4 c5/2 e5/2 g5/4 b5/4 | a5/6 f#5/2 eb5/8 | d5/2 f5/2 a5/4 bb5/8 | g5/12 r/4 | '
           'r/2 d5/2 f5/2 a5/2 c6/8 | bb5/6 g5/2 f5/8 | e5/2 g5/2 c6/4 b5/4 g5/4 | f#5/6 a5/2 c6/4 a5/4 | bb5/4 a5/4 g5/4 d5/4 | e5/6 g5/2 bb5/8 | a5/14 r/2 | r/16', 16, vol=.13, keep=.2, times=2)
    s.groove(KIT, soft='x.....4.x.....4.', rim='x..x..x...x..x..', shaker='x35x35x3x35x35x3', brush='....5.......5...')
    return s

def docked():   # safe in the dock
    s = Score('docked', 92, 'Dmaj9 F#m7 Gmaj9 A6 Bm9 F#m7 Gmaj9 A6 Gmaj9 A6 F#m7 Bm9 Em9 A9 Dmaj9 Dmaj9')
    s.comp('pad', strings, 'x...............', 54, vol=.07); s.comp('pad', piano, 'x.....6...4.....', 57, vol=.1, only='upper')
    s.line('bass', upright, '1.....1...5.8...', 31)
    s.run('arp', pluck, '0.2.4.3.5.4.2.3.', 62, vol=.13)
    s.tune('lead', whistle, 'f#5/8 e5/4 d5/4 | a4/4 c#5/8 r/4 | b4/4 d5/4 f#5/8 | e5/12 r/4 | d5/6 f#5/2 a5/8 | c#5/4 e5/4 f#5/8 | f#5/4 d5/4 b4/4 d5/4 | c#5/12 r/4 | '
           'b5/8 a5/4 f#5/4 | e5/8 f#5/4 e5/4 | c#5/8 e5/4 a5/4 | f#5/12 r/4 | g5/6 f#5/2 e5/4 d5/4 | e5/4 c#5/4 b4/4 g4/4 | a4/4 d5/4 e5/4 f#5/4 | a5/10 r/6', vol=.16)
    s.groove(KIT, swing=.35, soft='x.....5...x.....', brush='....x.......x...', hat='x.4.x.4.x.4.x.45'); s.duck(['pad'], .25)
    return s

def upgrade():   # workshop: funk with tools
    s = Score('upgrade', 108, 'Em7 Em7 A9 A9 Em7 Em7 A9 B7 Cmaj7 D6 Em7 Em7 Cmaj7 D6 B7 B7')
    s.comp('pad', strings, 'x...............', 55, vol=.09)
    s.run('arp', clav, '0.31..2.0.3..12.', 60, vol=.2, long=1.1, times=2, keep=.3)
    s.line('bass', funk, '1..1..8.1.7.5.7.1..1..8.1...5.78', 28)
    s.tune('lead', whistle, 'e5/3 g5/3 a5/2 b5/6 r/2 | a5/2 g5/2 e5/4 r/8 | e5/3 g5/3 a5/2 c#6/6 r/2 | b5/2 a5/2 g5/4 r/8 | e5/3 g5/3 a5/2 b5/4 d6/4 | b5/3 a5/3 g5/2 e5/8 | c#5/3 e5/3 g5/2 a5/8 | b5/3 a5/3 f#5/2 d#5/8 | '
           'e5/6 g5/2 b5/8 | a5/6 f#5/2 d5/8 | e5/3 g5/3 b5/2 e6/8 | d6/3 b5/3 g5/2 e5/8 | c6/6 b5/2 g5/8 | a5/6 b5/2 d6/8 | d#6/6 b5/2 a5/8 | f#5/4 a5/4 b5/4 r/4', vol=.16)
    s.groove(KIT, kick='x..x..x...x.....', clap='....x.......x...', hat='x.5.x.5.x.5.x.55', anvil='..............x.......x.........', pipe='......x....5....', tick='x...5...x...5.5.')
    return s

def deep():   # nothing around for light years, no rhythm except a heartbeat
    s = Score('deep', 60, 'Ddark D5 Dcold Ddark Bb5 Bbdark Dcold D5 Ebdark Eb5 Dcold Ddark Abcold Ab5 Adark Acold')
    for b in range(0, s.bars, 2):
        r, c = s.chords[b]
        for i, k in enumerate(c): s.put('pad', b * 16 + i * 3, strings(50 + (r - 50) % 12 + k, 9), [-.7, .6, -.3, .4][i % 4], .1)
        for k in (0, 7): s.put('bass', b * 16, drone(26 + (r - 26) % 12 + k, 7.5), 0, .3 if k else .5)
    t = np.arange(s.n) / SR; wind = s.rng.normal(0, 1, s.n + SR); wind = band(low(wind, 900), 420, 1)
    f = np.linspace(0, 1, SR); wind[:SR] = wind[:SR] * np.sqrt(f) + wind[s.n:] * np.sqrt(1 - f); wind = wind[:s.n]   # the end fades into the beginning
    for c, turn in ((0, 0), (1, .3)): s.stems['pad'][:, c] += wind * (.35 + .3 * np.sin(2 * np.pi * (3 * t / t[-1] + turn))) * .5
    for b in range(1, s.bars, 2):
        for at, v in ((0, 1), (1.6, .7), (16, .8), (17.6, .55)): s.put('bass', b * 16 + at - 8, KIT['taiko'][0], 0, .45 * v)
    for b, at, name in ((0, 6, 'a5'), (2, 10, 'ab5'), (4, 4, 'f5'), (5, 13, 'd6'), (7, 6, 'a5'), (8, 12, 'bb5'), (10, 8, 'eb6'), (12, 2, 'd6'), (13, 12, 'ab5'), (15, 4, 'c#6')): s.echo('arp', b * 16 + at, ping(midi(name), 1), -.4, .22, 5, .5, 6)
    for b, at, f in ((3, 3, 95), (6, 9, 140), (9, 14, 80), (11, 5, 120), (14, 10, 100)):   # the hull groans
        n = int(2.6 * SR); u = secs(n); p = np.cumsum(f * (1 + .25 * np.sin(2 * np.pi * .35 * u) + .02 * low(s.rng.normal(0, 12, n), 14))) / SR
        s.echo('arp', b * 16 + at, low(np.tanh(2 * np.sin(2 * np.pi * p + 2 * np.sin(2 * np.pi * 1.41 * p))), 700) * env(n, .9, 1.4), .5, .1, 6, .4, 3)
    s.tune('lead', ghost, 'r/16 | r/8 a5/8 | bb5/16 | r/16 | r/4 f5/12 | e5/16 | r/16 | r/8 d6/8 | c#6/16 | r/16 | r/8 g#5/8 | a5/16 | r/16 | r/4 d6/6 eb6/6 | c#6/16 | r/16', vol=.14, gap=6)
    return s

LEVELS = {   # song: levels of its stems in dB, room of its stems, where they differ from the usual
    'shop': ({'lead': -25, 'arp': -28, 'drums': -28}, {'pad': (1.2, .2), 'arp': (1, .15), 'lead': (1.4, .25), 'drums': (.5, .1)}),
    'docked': ({'drums': -27}, {}), 'upgrade': ({'arp': -28, 'drums': -24}, {'arp': (.8, .15)}),
    'deep': ({'pad': -24, 'bass': -22, 'arp': -30, 'lead': -28}, {'pad': (6, .6), 'arp': (6, .6), 'lead': (6, .7), 'bass': (3, .15)})
}
if __name__ == '__main__': main([shop, docked, upgrade, deep], LEVELS)
