// A route belongs to one world district. Camera aliases never own residents.
// Unknown places, freshwater sanctuaries and all marine views fail closed.
const districts=new Map([
  ['tapestry','panorama'],['east','panorama'],['overview','panorama'],
  ['kingdom','kingdom'],['coast','coast'],['homestead','homestead'],['tournament','tournament']
])
export function humanDistrict(view){
  return view && !view.water ? districts.get(view.id) : undefined
}

export const eras=['prosperity','unrest','raid','fall','abandonment','return','restoration','renaissance']
export const historicalArt={
  raid:['raiders','mounted raiders'],fall:['displaced families','refugee carts'],
  return:['returning settlers'],restoration:['repair crew','mason']
}
// No transition clock. Future history can supply policies by settlement.
const thriving=Object.freeze({era:'prosperity',occupied:true,density:1,occupations:null,
  migration:false,trade:true,festivals:true,maintenance:true,construction:false,
  reclamation:false,deterioration:false,repair:false})
const empty=Object.freeze({...thriving,era:'abandonment',occupied:false,density:0,
  occupations:['visitor'],trade:false,festivals:false,maintenance:false,reclamation:true,deterioration:true})
export function civilization(district){
  if(!districts.has(district) && district!=='panorama')return null
  return district==='homestead'?empty:thriving
}

// Stable IDs are independent of roster order, simulation date and viewpoint.
function inhabitant(id,district,variant,occupation,speed,routine='day',seasons=15){
  if(!civilization(district))throw Error('Invalid district')
  return Object.freeze({id,district,type:speed?'traveler':'resident',variant,
    home:'mill-village',occupation,speed,routine,seasons,eligible:['prosperity'],
    household:null,generation:0})
}
export const population=[
  inhabitant('west-road','panorama','stroll','villager',3),
  inhabitant('bridge','kingdom','walk','villager',5),
  inhabitant('lane','kingdom','stroll','villager',3),
  inhabitant('grandfather','kingdom','elder','elder',1.6),
  inhabitant('mill-walk','coast','walk','visitor',3,'occasional'),
  inhabitant('gate-walk','homestead','stroll','visitor',5,'occasional')
]
