// 10G.4A discovery. Reads the registries straight from the application modules and
// writes registry.json. Read-only: imports engine modules, touches no artwork or save.
// Usage (repository root): node reference/10G.4A/discover.mjs > reference/10G.4A/registry.json
import {views} from '../../engine/destinations.mjs'
import {artwork} from '../../engine/artwork.mjs'
import {travelSeconds,compositions} from '../../engine/navigation.mjs'
import {grove} from '../../art/grove/layers.mjs'
import {panoramaRegions} from '../../engine/panorama-water.mjs'
import {homesteadLayers} from '../../art/homestead/layers.mjs'
import {hearthAnchors} from '../../engine/hearth.mjs'
import {hearths} from '../../engine/valley-motion.mjs'
import {budgets,routes,humanDistrict,eras} from '../../engine/population.mjs'
import {settlements,realms,settlementFor} from '../../engine/settlements.mjs'

const strip=v=>JSON.parse(JSON.stringify(v,(k,x)=>typeof x==='function'?undefined:x))
const list=views.map((v,i)=>{
  const {activity,evidence,life,...rest}=v
  return {index:i,...strip(rest),
    schools:v.water?.schools?.length??0}
})
const trips=[]
for(const a of views)for(const b of views)if(a!==b)trips.push({from:a.id,to:b.id,seconds:travelSeconds(a,b)})
const hearthViews={}
for(const id of ['homestead','coast','tapestry','overview','east','kingdom','tournament','grove','ancientSpring','sunkenSanctuary'])
  hearthViews[id]={human:humanDistrict(views.find(v=>v.id===id))}
console.log(JSON.stringify({
  views:list,artwork,trips,compositions:strip(compositions),
  grove:strip(grove),panoramaRegions:strip(panoramaRegions.map(r=>r.slice(0,5).concat([r[6]]))),
  homesteadBoxes:Object.fromEntries(Object.entries(homesteadLayers).map(([k,v])=>[k,{box:v.box,plate:v.plate,cells:Object.keys(v.cells).length}])),
  hearthAnchors:strip(hearthAnchors),hearths:strip(hearths),
  population:{budgets:strip(budgets),routeKeys:Object.fromEntries(Object.entries(routes).map(([k,v])=>[k,Object.keys(v)])),humanByView:hearthViews,eras},
  realms:strip(realms),settlementForView:Object.fromEntries(views.map(v=>[v.id,(()=>{try{return settlementFor(v)}catch(e){return null}})()])),settlementUnits:Object.fromEntries(Object.entries(settlements).map(([k,v])=>[k,{district:v.district,realm:v.realm}]))
},null,1))
