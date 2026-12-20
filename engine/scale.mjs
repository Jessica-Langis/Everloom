// Scale conventions (10D.3). One adult is 64 people units at route height h.
// h itself comes from the painted ground plane; this file fixes only ratios.
//
// Ratios to a standing adult at the same depth, from measured proportions
// (horse withers about .85 of adult height, horse and rider about 1.35,
// pack horse with load about 1.2, covered wagon and horse about 1.25 tall and
// 3.7 adults long). Old atlas cells were each framed to a 64-66 unit height,
// so animals and vehicles looked as small as a person. They are lifted here;
// new sheets carry the same ratios in their cell `k`.
export const proportion=Object.freeze({
  rider:1.35,blue:1.35,red:1.35,   // mounted figures in people.webp
  wagon:1.2,pack:1.3               // freight and pack train in people.webp
})
export const sizeOf=animation=>proportion[animation]??1

// Tournament ground plane: adult height grows with ground y (perspective).
// Fitted to the seated-box ushers (y 261, 9), the bunting (278, 11), the
// tents and musicians (310-316, 16-17).
export const tournamentAdult=y=>9+(y-261)*.132
