// 10F.5A. One standing body is 64 units. Only legacy composites need
// an additional ratio. The newer atlases already include it in cell k.
// The pack leader fills the cell alongside the animal.
export const proportion=Object.freeze({
  rider:1.4,blue:1.45,red:1.45,wagon:1.3,pack:1,
  standard:1.32 // 48 rows of bearer below the banner
})
export const sizeOf=animation=>proportion[animation]??1

// Project the old household ground plane onto the replacement yard plate.
// Only the paint anchor changes. Keep routes, strides, sorting and saved history.
// The threshold sits above the grass line. The distant gate path is independent.
export function yardFoot(x,y){
  if(y<280||y>=376)return y
  // The step ends at y=286, the flower beds at y=292. Hold the
  // back row just in front of them and fan the lawn out towards the viewer.
  const doorway=Math.max(0,1-Math.max(0,Math.abs(x-428)-18)/36)
  const rear=299-10*doorway
  return y<298 ? rear-(298-y)*.45 : rear+(y-298)*(376-rear)/78
}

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
