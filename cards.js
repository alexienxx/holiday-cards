'use strict';
const cards = [
  ['Snowy Night Village', 'snow', 0, [0.64, 0.7, 0.6, 0.63, 0.45, 0.73, 0.28, 0.55, 0.72, 0.53]],
  ['The Tree', 'tree', 0, [0.5, 0.24, 0.53, 0.43, 0.33, 0.62, 0.65, 0.66, 0.5, 0.75]],
  ['Santa’s Flight', 'stars', 0, [0.83, 0.24, 0.31, 0.42, 0.55, 0.72]],
  ['Cozy Fireplace', 'flame', 1, [0.35, 0.62, 0.39, 0.61, 0.32, 0.67, 0.67, 0.46]],
  ['Northern Lights', 'aurora', 3, [0.72, 0.38, 0.32, 0.81]],
  ['Sugar & Spice', 'snow', 0, [0.6, 0.59, 0.45, 0.72, 0.74, 0.72]],
  ['On the Ice', 'frost', 1, [0.35, 0.81, 0.56, 0.89, 0.73, 0.68]],
  ['Christmas Market', 'snow', 0, [0.62, 0.33, 0.09, 0.59, 0.44, 0.38, 0.27, 0.68]],
];
cards[20] = ['City Fireworks', 'burst', 2, [0.53, 0.43, 0.23, 0.57, 0.16, 0.34]];
cards[21] = ['Golden Countdown', 'clock', 2, [0.57, 0.63, 0.1, 0.6, 0.77, 0.84]];
cards[22] = ['Lanterns of Wishes', 'lantern', 3, [0.42, 0.3, 0.81, 0.42, 0.28, 0.35]];
cards[23] = ['Midnight Ball Drop', 'party', 2, [0.51, 0.3, 0.34, 0.2, 0.6, 0.37]];
cards[24] = ['Champagne Tower', 'bubbles', 1, [0.48, 0.5, 0.44, 0.72, 0.6, 0.67]];
cards[25] = ['Sparklers', 'burst', 2, [0.45, 0.46, 0.58, 0.52]];
cards[26] = ['Paris at Dawn', 'stars', 3, [0.4, 0.51, 0.73, 0.61]];
cards[27] = ['Wishing Stars', 'stars', 3, [0.7, 0.32, 0.42, 0.55, 0.53, 0.8]];
cards[8] = ['Winter Express', 'steam', 0, [0.71, 0.59, 0.71, 0.49, 0.35, 0.69]];
cards[9] = ['Beacon in the Snow', 'snow', 3, [0.65, 0.32, 0.72, 0.69]];
cards[10] = ['Angels in Concert', 'stars', 0, [0.83, 0.08, 0.56, 0.27, 0.68, 0.85]];
cards[11] = ['The Nutcracker', 'stars', 1, [0.52, 0.13, 0.33, 0.32, 0.68, 0.82]];
cards[12] = ['Polar Cuddles', 'aurora', 3, [0.32, 0.81, 0.81, 0.64]];
cards[13] = ['Holly & Robin', 'snow', 0, [0.25, 0.78, 0.71, 0.65, 0.31, 0.4]];
cards[14] = ['Candlelit Window', 'candles', 1, [0.34, 0.368, 0.56, 0.51, 0.38, 0.61]];
cards[15] = ['Sleigh Bells', 'stars', 0, [0.33, 0.57, 0.72, 0.73, 0.68, 0.43]];
cards[16] = ['Mirror Lake', 'aurora', 3, [0.7, 0.58, 0.72, 0.71]];
cards[17] = ['Bells at Dusk', 'snow', 0, [0.31, 0.41, 0.49, 0.42, 0.8, 0.14]];
cards[18] = ['Under the Ribbon', 'stars', 1, [0.45, 0.49, 0.76, 0.72, 0.84, 0.15]];
cards[19] = ['Snow Globe', 'frost', 0, [0.5, 0.51, 0.37, 0.45, 0.62, 0.48]];
cards[28] = ['Confetti Kiss', 'party', 1, [0.33, 0.57, 0.81, 0.49, 0.65, 0.72]];
cards[29] = ['Fireworks at Sea', 'burst', 2, [0.57, 0.41, 0.28, 0.48, 0.78, 0.35]];
cards[30] = ['Venetian Masquerade', 'stars', 1, [0.37, 0.44, 0.81, 0.22, 0.71, 0.69]];
cards[31] = ['Jazz at Midnight', 'party', 1, [0.64, 0.52, 0.57, 0.68, 0.81, 0.33]];
cards[32] = ['London Calling', 'stars', 2, [0.72, 0.39, 0.61, 0.66, 0.28, 0.72]];
cards[33] = ['Paper Wishes', 'stars', 3, [0.3, 0.57, 0.61, 0.43, 0.72, 0.32]];
cards[34] = ['Hourglass of Light', 'sand', 2, [0.49, 0.54, 0.42, 0.73, 0.61, 0.74]];
cards[35] = ['Up & Away', 'frost', 3, [0.65, 0.58, 0.37, 0.61]];
cards[36] = ['Mirror Ball', 'party', 2, [0.51, 0.45, 0.64, 0.58, 0.31, 0.48]];
cards[37] = ['Winter Garden', 'bubbles', 1, [0.49, 0.49, 0.28, 0.74, 0.72, 0.7]];
cards[38] = ['Bridge of Lights', 'stars', 2, [0.77, 0.25, 0.5, 0.5, 0.2, 0.55, 0.42, 0.7]];
cards[39] = ['New Horizons', 'stars', 3, [0.47, 0.56, 0.8, 0.76]];
const order = [
  0, 21, 5, 22, 1, 20, 3, 4, 23, 2, 6, 24, 7, 25, 26, 27, 8, 9, 28, 10, 29, 11, 12, 30, 13, 31, 14, 32,
  15, 33, 16, 34, 17, 35, 18, 36, 19, 37, 38, 39,
];
// IDs are stable across releases so saved favorites keep their meaning.
const isNewYear = (id) => id >= 20 && id < 40;
const penNames = ['Caveat', 'Dancing Script', 'Kalam'];
const inks = {
  'Midnight blue': '#183866',
  'Warm black': '#352c28',
  Burgundy: '#882538',
  'Antique gold': '#966419',
};
function comingYear(date) {
  return date.getFullYear() + (date.getMonth() === 0 && date.getDate() <= 7 ? 0 : 1);
}
