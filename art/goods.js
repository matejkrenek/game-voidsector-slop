// What the factory makes (data/goods.js), as it lies in the storage and flies to outlines. The main colour is replaced by that of the row in the Database, as with ores
const good = (id, name, main, dark, light, rows) => { const r = rows.split(' '); return { id: 'good-' + id, name, folder: 'Goods', main, colors: { Q: main, R: dark, S: light, H: '#1a2322', J: '#3a4a4c' }, w: r[0].length, h: r.length, rows: r }; };
export default [
  good('plate', 'Plate', '#e8a56c', '#815e45', '#f4d2b6', '..SSSSSSS .SQQQQQQR SQRQQQRQR SQQQQQQRR QQQQQQQR. .RRRRRR..'),
  good('lens', 'Lens', '#66ccff', '#40788f', '#b3e6ff', '..JJJ.. .JQQQJ. JQSSQQJ JQSQQRJ JQQQRRJ .JQRRJ. ..JJJ..'),
  good('alloy', 'Titanium alloy', '#c9d6de', '#6f767a', '#e4eaee', '..SSSSS.. .SQQQQQR. SSSSSRRRR ...SSSSS. ..SQQQQQR .SSSSSRRR'),
  good('cell', 'Plasma cell', '#ff6fb5', '#8d496c', '#ffb7da', '..JJJ.. .JHHHJ. .JQSQJ. .JSSQJ. .JQSQJ. .JQQRJ. .JHHHJ. ..JJJ..'),
  good('rod', 'Fuel rod', '#9dff3c', '#578d21', '#ceff9e', '.....JJ. ....JHHJ ...SQHJ. ..SQQR.. .SQQR... JHQR.... JHHJ.... .JJ.....'),
  good('wire', 'Gold wire', '#ffd23f', '#8d7423', '#ffe99f', 'JJJJJJJ .SQQQR. .RSQQR. .SRQQR. .QSRQR. .SQQRR. JJJJJJJ'),
  good('fibre', 'Dark fibre', '#b48cff', '#675891', '#dac6ff', 'S.....Q .Q...R. ..SQR.. ...S... ..RSQ.. .R...Q. Q.....S'),
  good('resin', 'Amber resin', '#ff4a4a', '#8d2929', '#ffa5a5', '...S... ..SQQ.. .SQQQR. SQSQQQR SQQQQRR .QQQRR. ..RRR..'),
  good('spark', 'Star spark', '#6fffe0', '#3d8d7c', '#b7fff0', 'J..Q..J .J.S.J. ..QSQ.. QSSSSSQ ..QSQ.. .J.S.J. J..Q..J'),
  good('circuit', 'Circuit', '#5fe88a', '#34804c', '#aff4c5', '.Q.Q.Q.. JJJJJJJJ QJHHHHJQ .JHSQHJ. QJHQRHJQ .JHHHHJ. JJJJJJJJ ..Q.Q.Q.'),
  good('frame', 'Frame', '#a9b8c4', '#5d656c', '#d4dce2', 'SSSSSSSSS SQ.....RQ S.Q...R.R S..QSR..R S..S.R..R S..RRQ..R S.R...Q.R SR.....QR QRRRRRRRR'),
  good('optics', 'Optics', '#8fb4ff', '#4f638d', '#c7daff', '...JJJJ. ..JHHHHJ JJJQSQHJ JHQSSQHJ JHQQQRHJ JJJQRRHJ ..JHHHHJ ...JJJJ.'),
  good('reactor', 'Reactor', '#c6ff5a', '#6d8d32', '#e3ffad', '..JJJJJ.. .JHHHHHJ. JHHQSQHHJ JHQSSSQHJ JHSSSSRHJ JHQSSRRHJ JHHQRRHHJ .JHHHHHJ. ..JJJJJ..'),
  good('processor', 'Processor', '#ffdf70', '#8d7b3e', '#ffefb8', '.Q.Q.Q.Q. QJJJJJJJQ .JHHHHHJ. QJHSSQHJQ .JHSQRHJ. QJHQRRHJQ .JHHHHHJ. QJJJJJJJQ .Q.Q.Q.Q.'),
  good('armour', 'Armour', '#ff7a5a', '#8d4332', '#ffbdad', 'SSS.S.SSS SQQSQSQQR SQQQQQQQR SQQQQQQQR .SQQQQQR. .SQQQQRR. ..SQQRR.. ...QRR... ....R....'),
  good('phase', 'Phase coil', '#c9a4ff', '#6f5a8d', '#e4d2ff', 'JJJJJJJJJ .SQ...QR. S..SQR..R Q.S...R.R Q.Q.S.R.R Q.R...R.R S..RRR..R .QR...RR. JJJJJJJJJ'),
  good('starcore', 'Star core', '#a8fff0', '#5c8d84', '#d4fff8', '..JJJJJ.. .JH.S.HJ. JH..S..HJ J..QSQ..J JSSSSSSSJ J..QSQ..J JH..S..HJ .JH.S.HJ. ..JJJJJ..')
];
