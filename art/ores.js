// Ore as it sits in an asteroid, one large and one small piece for each material. The shape follows the sign of the material in the HUD.
// The main colour is replaced by the colour of the material from the Database, the rest follows it. More frames = the ore in asteroids is animated
const ore = (id, name, main, dark, light, rows) => { const r = rows.split(' '); return { id: 'ore-' + id, name, folder: 'Ores', main, colors: { Q: main, R: dark, S: light, H: '#1a2322' }, w: r[0].length, h: r.length, rows: r }; };
export default [
  ore('iron', 'Iron ore', '#e8a56c', '#815e45', '#f4d2b6', '.QQQ.. QQSQQ. QSQQQR QQQQRR .QQRR.'),
  ore('iron-small', 'Iron ore, small', '#e8a56c', '#815e45', '#f4d2b6', 'QQ. QQR .RR'),
  ore('crystal', 'Crystal ore', '#66ccff', '#40788f', '#b3e6ff', '..S.. .SQ.. .SQR. SQQRR .SQR. .QR.. ..R..'),
  ore('crystal-small', 'Crystal ore, small', '#66ccff', '#40788f', '#b3e6ff', '.S. SQR .R.'),
  ore('plasma', 'Plasma ore', '#ff6fb5', '#8d496c', '#ffb7da', '.RQR. RQSQR QSSSQ RQSQR .RQR.'),
  ore('plasma-small', 'Plasma ore, small', '#ff6fb5', '#8d496c', '#ffb7da', '.Q. QSQ .Q.'),
  ore('dark', 'Dark matter ore', '#b48cff', '#675891', '#dac6ff', 'QRRRQ RQHQR RHSHR RQHQR QRRRQ'),
  ore('dark-small', 'Dark matter ore, small', '#b48cff', '#675891', '#dac6ff', 'QRQ RHR QRQ')
];
