// 10F.5A. One standing body is 64 units. Only legacy composites need
// an additional ratio. The newer atlases already include it in cell k.
// The pack leader fills the cell alongside the animal.
export const proportion=Object.freeze({
  rider:1.4,blue:1.45,red:1.45,wagon:1.3,pack:1,
  standard:1.32 // 48 rows of bearer below the banner
})
export const sizeOf=animation=>proportion[animation]??1

// Plate units at the feet. Fit the gallery landing, list rails and horse
// by the tents separately from the much steeper foreground paintings.
export const tournamentAdult=y=>12+(y-261)*.24
export function bodyHeight(district,y,h){
  switch(district){
    case 'tournament':return tournamentAdult(y)
    case 'homestead':return h*1.65 // distant bend behind the gate
    case 'coast':return h*1.48
    case 'panorama':return h*1.32
    case 'kingdom':
      // Keep and curtain wall, village lanes, bridge and mill.
      return h*(y<180?1.52:y<240?1.25:1.42)
    default:return h
  }
}
