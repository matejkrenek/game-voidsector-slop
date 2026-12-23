# Six boss songs, each in another style. Run: python3 bosses.py <folder> [song ...]
from band import *
part = lambda first, bars=8: range(first, first + bars)

def hive():   # drum and bass, a swarm around the ship
    s = Score('hive', 172, 'Em Em F F Em Em G F ' * 2 + 'Am Am F F C C B7 B7 Em F Em F Em F G B7')
    s.comp('pad', strings, 'x...............', 52, vol=.09); s.comp('pad', bright, 'x..x......x.....', 64, part(16), vol=.1)
    s.line('bass', reese, '1.....1.2...1...1.....8...1.5.2.', 28)
    s.run('arp', clav, '0120120120120121', 64, [*part(0), *part(8), *part(24)], vol=.13, long=1, gap=2, times=2); s.run('arp', pluck, '0.2.4.2.', 64, part(16), vol=.16)
    s.tune('lead', chip, 'e5/2 f5/2 e5/2 b4/2 r/8 | e5/2 f5/2 g5/2 f5/2 e5/4 r/4 | f5/2 g5/2 f5/2 c5/2 r/8 | a5/4 g5/2 f5/2 c5/4 r/4 | e5/2 f5/2 e5/2 b4/2 r/8 | b5/6 a5/2 g5/4 f5/4 | g5/4 b5/4 d6/8 | c6/4 a5/4 f5/8 | '
           'r/16 | r/16 | r/16 | r/16 | e5/2 f5/2 e5/2 b4/2 r/8 | b5/6 a5/2 g5/4 f5/4 | g5/4 b5/4 d6/8 | c6/4 a5/4 f5/8', vol=.13, keep=.3, times=3)
    s.tune('lead', whistle, 'c6/12 b5/4 | a5/12 r/4 | a5/8 c6/8 | f5/8 g5/4 a5/4 | g5/12 e5/4 | c6/16 | b5/8 d#6/8 | f#6/12 r/4', 16, vol=.2)
    trill = lambda a, b, c: f'{a}/1 {b}/1 {c}/1 {b}/1 ' * 4
    e, f = trill('e6', 'b5', 'g5'), trill('f6', 'c6', 'a5')
    s.tune('lead', chip, '|'.join([e, f, e, f, e, f, trill('g6', 'd6', 'b5'), trill('f#6', 'd#6', 'b5')]), 24, vol=.13, keep=.3, times=2)
    s.groove(KIT, kick='x.........x.....x.x.......x.....', snare='....x..3.3..x..3....x..3.3..x.44', hat='x.4.x.4.x.4.x.4.', ride='x...x...x...x...')
    s.hit(KIT, 'crash', 0, 8, 16, 24); s.duck(['pad'], .3, 16, 8)
    return s

def leviathan():   # slow and heavy, something rises from the dark
    s = Score('leviathan', 80, 'Dm Dm Eb Dm Dm Dm Ab Gm Bb Bb Eb Eb Gm A Dm A')
    s.comp('pad', choir, 'x...............', 50, vol=.12); s.comp('pad', strings, 'x.......x.......', 45, vol=.06)
    s.line('bass', growl, '1.......1...2.1.1.......8..5..4.', 26)
    s.run('arp', bright, '0...0...0..0..0.', 50, vol=.16, long=1.4, gap=4, times=3); s.run('arp', bell, '4...............', 62, range(0, 16, 2), vol=.16)
    s.tune('lead', horn, 'd4/8 a4/8 | f4/12 e4/4 | eb4/8 g4/8 | d4/16 | d4/8 a4/8 | c5/8 a4/8 | ab4/8 c5/8 | bb4/12 g4/4 | d5/16 | f5/12 d5/4 | eb5/8 g5/8 | bb5/12 g5/4 | g5/8 d5/8 | e5/8 c#5/8 | d5/16 | c#5/8 e5/8', vol=.2)
    s.groove(KIT, taiko='x.....7...x.....x.....7...x.7.7.', big='........x...............x.......', low='..............56............5678', pipe='....4.......4...', hat='4...4...4...4.4.')
    s.hit(KIT, 'crash', 0, 4, 8, 12); s.hit(KIT, 'anvil', 3, 7, 11, 15, at=12)
    return s

def foundry():   # industrial techno, a machine the size of a town
    s = Score('foundry', 132, 'Fm Fm Fm Fm Gb Gb Fm Fm Db Db Ab Ab Bbm Bbm C C Fm Fm Gb Gb Fm Fm Ebm C')
    s.comp('pad', strings, 'x...............', 53, vol=.09); s.comp('pad', bright, '..x...x...x..x..', 60, part(8), vol=.12)
    s.line('bass', acid, '.118.112.118.215', 29)
    s.run('arp', chip8, '0.1.2.0.1.2.3.1.', 65, vol=.12, long=1, gap=3); s.run('arp', bell, '2...............', 65, range(0, 24, 2), vol=.1, times=2)
    s.tune('lead', scream, 'r/16 | r/16 | f4/12 ab4/4 | f4/12 r/4 | gb4/8 db5/8 | bb4/16 | c5/8 ab4/8 | f4/12 r/4 | ab4/6 f4/6 db5/4 | f5/16 | c5/6 ab4/6 eb5/4 | ab4/16 | bb4/6 f4/6 db5/4 | f5/8 bb5/8 | g5/6 e5/6 c5/4 | e5/8 g5/8 | '
           'c5/3 f5/3 ab5/2 c5/3 f5/3 ab5/2 | c5/3 f5/3 ab5/2 c6/8 | db5/3 gb5/3 bb5/2 db5/3 gb5/3 bb5/2 | db5/3 gb5/3 bb5/2 db6/8 | c5/3 f5/3 ab5/2 c5/3 f5/3 ab5/2 | c5/3 f5/3 ab5/2 c6/8 | eb5/3 gb5/3 bb5/2 eb6/8 | e5/3 g5/3 c6/2 e6/8', vol=.12, keep=.3, times=3)
    s.groove(KIT, hard='x...x...x...x...', clap='....x.......x...', open='..x...x...x...x.', hat='x4x4x4x4x4x4x4x4', anvil='...x......x........x.....x....x.', pipe='......x.....5..x')
    s.hit(KIT, 'crash', 0, 8, 16); s.duck(['pad', 'arp'], .55, 4, 11)
    return s

def cathedral():   # gothic waltz for an organ and a choir
    s = Score('cathedral', 150, 'Gm D7 Gm Cm Gm Am7b5 D7 D7 Gm F Bb Eb Cm Gm D7 Gm Eb Bb Cm Gm Eb F D7 D7 Gm Cm F Bb Eb Am7b5 D7 D7', 12)
    s.comp('pad', choir, 'x...........', 55, vol=.12); s.comp('pad', organ, 'x...........', 50, vol=.06)
    s.line('bass', growl, '1...1...5.1.', 31, vol=.35); s.line('bass', organ, '1...........', 31, vol=.35)
    s.run('arp', organ, '0.1.2.3.2.1.', 62, vol=.13, long=1.7, times=2); s.run('arp', bell, '2...........', 67, range(0, 32, 4), vol=.2, times=2)
    s.tune('lead', strings, 'g5/8 a5/4 | f#5/8 d5/4 | bb5/8 a5/2 g5/2 | c6/8 eb5/4 | d6/8 bb5/4 | c6/4 a5/4 eb5/4 | d5/4 f#5/4 a5/4 | c6/8 r/4 | bb5/8 d6/4 | c6/8 a5/4 | bb5/4 f5/4 bb5/4 | g5/8 eb5/4 | c5/4 eb5/4 g5/4 | bb5/8 g5/4 | f#5/4 a5/4 f#5/4 | g5/12 | '
           'g5/12 | f5/8 d5/4 | eb5/12 | d5/8 bb4/4 | eb5/4 g5/4 bb5/4 | a5/8 c6/4 | d6/12 | c6/4 a5/4 f#5/4', vol=.24)
    s.tune('lead', bright, 'g5/2 bb5/2 d6/2 g6/2 d6/2 bb5/2 | c6/2 g5/2 eb5/2 g5/2 c6/2 eb6/2 | f5/2 a5/2 c6/2 f6/2 c6/2 a5/2 | d6/2 bb5/2 f5/2 bb5/2 d6/2 f6/2 | eb5/2 g5/2 bb5/2 eb6/2 bb5/2 g5/2 | c6/2 a5/2 eb5/2 a5/2 c6/2 eb6/2 | d6/2 c6/2 a5/2 f#5/2 a5/2 c6/2 | d6/8 r/4', 24, vol=.24, times=3)
    s.groove(KIT, taiko='x.........5.', snare='....5...5.33', hat='x.4.x.4.x.4.'); s.groove(KIT, part(16, 16), kick='x...x...x...', big='........x...')
    s.hit(KIT, 'crash', 0, 8, 16, 24)
    return s

def twin():   # fast chip tune in seven, a broken copy of the player
    s = Score('twin', 168, 'Am Am F G Am Am Bb E ' * 2 + 'Dm Dm Am Am F F E E Am C G F Am C Bb E', 14)
    s.comp('pad', strings, 'x.............', 57, vol=.09)
    s.line('bass', funk, '1.8.1.8.1.8.8.', 33)
    s.run('arp', chip8, '01230123012342', 69, vol=.13, long=1, gap=2, times=2)
    s.tune('lead', chip, 'a5/2 e5/2 c5/2 e5/2 a5/2 b5/2 c6/2 | b5/2 a5/2 e5/4 r/6 | a5/2 f5/2 c5/2 f5/2 a5/2 c6/2 f6/2 | d6/2 b5/2 g5/4 r/6 | a5/2 e5/2 c5/2 e5/2 a5/2 b5/2 c6/2 | c6/2 b5/2 a5/4 e5/6 | bb5/2 f5/2 d5/2 f5/2 bb5/2 d6/2 f6/2 | e6/4 b5/4 g#5/6 | '
           'r/14 | r/14 | r/14 | r/14 | a5/2 e5/2 c5/2 e5/2 a5/2 b5/2 c6/2 | c6/2 b5/2 a5/4 e5/6 | bb5/2 f5/2 d5/2 f5/2 bb5/2 d6/2 f6/2 | e6/4 b5/4 g#5/6 | '
           'd6/8 a5/6 | f6/4 e6/4 d6/6 | c6/8 a5/6 | e6/14 | a5/4 c6/4 f6/6 | e6/4 d6/4 c6/6 | b5/8 g#5/6 | e5/4 g#5/4 b5/6 | '
           'a5/4 c6/4 e6/6 | g6/4 e6/4 c6/6 | d6/4 b5/4 g5/6 | a5/4 c6/4 f5/6 | a5/4 c6/4 e6/6 | g6/4 e6/4 g6/6 | f6/4 d6/4 bb5/6 | b5/4 e6/4 g#6/6', vol=.15, keep=.35, times=3)
    s.groove(KIT, kick='x...x...x..x..', snare='....x.....x.3.', hat='x.5.x.5.x.5.55'); s.groove(KIT, part(24), kick='..x...x.......', open='..x...x...x...')
    s.hit(KIT, 'crash', 0, 8, 16, 24)
    return s

def star():   # the last fight: guitars, strings and a heroic chorus
    s = Score('star', 150, 'Cm Cm Ab Bb Cm Cm Ab G ' * 2 + 'Ab Bb Cm Eb Ab Bb G G Fm Fm Cm Cm Ab Bb G G')
    s.comp('pad', strings, 'x...............', 55, vol=.09); s.comp('pad', choir, 'x...............', 60, part(16, 16), vol=.1)
    s.line('bass', reese, '1.111.111.111.11', 28)
    s.line('arp', guitar, '1.111.111.1.8.7.', 40, [*part(0), *part(8), *part(24)], vol=.2, long=.8); s.line('arp', guitar, '1.....1.....1...', 40, part(16), vol=.22, long=1)
    s.tune('lead', scream, 'r/16 | r/16 | r/16 | r/16 | r/16 | r/16 | c5/4 eb5/4 ab5/8 | g5/8 b4/4 d5/4 | c5/6 g5/6 f5/4 | eb5/12 d5/4 | c5/6 ab5/6 g5/4 | f5/12 d5/4 | c5/6 g5/6 c6/4 | eb6/8 d6/4 c6/4 | ab5/6 c6/6 eb6/4 | d6/12 b5/4 | '
           'c6/12 eb6/4 | d6/8 bb5/4 f5/4 | g5/12 c6/4 | bb5/8 g5/4 eb5/4 | ab5/6 c6/6 eb6/4 | f6/8 d6/8 | g6/16 | f6/4 d6/4 b5/4 g5/4 | '
           'ab5/8 c6/8 | f6/12 eb6/4 | eb6/8 c6/8 | g5/16 | ab5/4 c6/4 eb6/8 | f6/4 d6/4 bb5/8 | b5/4 d6/4 g6/8 | g5/2 b5/2 d6/2 f6/2 g6/4 r/4', vol=.14)
    s.groove(KIT, [*part(0), *part(8), *part(24)], kick='x.xxx.xxx.xxx.xx', snare='....x.......x...', hat='x...x...x...x...')
    s.groove(KIT, part(16), kick='x.....x.x.....x.', big='....x.......x...', ride='x.x.x.x.x.x.x.x.')
    s.groove(KIT, [7, 15, 23, 31], tom='..........xx....', low='............x.xx'); s.hit(KIT, 'crash', 0, 4, 8, 12, 16, 20, 24, 28)
    return s

dry = {'arp': (.9, .12)}
LEVELS = {
    'hive': ({'arp': -29}, dry), 'leviathan': ({'pad': -24, 'drums': -23}, {'drums': (2, .25), 'lead': (3, .4)}), 'foundry': ({'lead': -26}, {'drums': (1, .15)}),
    'cathedral': ({'pad': -24, 'arp': -28}, {'pad': (4, .5), 'arp': (3, .4), 'lead': (3.5, .4), 'drums': (2, .2)}), 'twin': ({'arp': -29}, dry), 'star': ({'arp': -25}, dry)
}
if __name__ == '__main__': main([hive, leviathan, foundry, cathedral, twin, star], LEVELS)
