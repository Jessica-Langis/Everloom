import {ordinary} from './routines.mjs'

// 10F.5B. Household life at the Homestead. Specs only; they ride the 10D.3 routine
// machinery, so presence is a pure function of world time and the era policy.
// Nothing here owns state and nothing is saved.
//
// Presence follows the settlement exactly as every other resident does: nobody
// exists while the policy is unoccupied (abandonment, rediscovery), after dark, or in
// weather the population context already rules out. Raid and fall empty the yard.
// Routes are on the Homestead plate in its 800 x 450 painting units [x, ground, h].
// `h` is the adult height at that depth in route units: scale.mjs multiplies it by
// 1.65 for this district, and the door (75 units tall) is the measure of a 64-unit adult.
export const bodyAt=y=>66+(y-272)*.25
const hhP=(x,y)=>[x,y,Math.round(bodyAt(y)/1.65*10)/10]
const hhPath=(...pts)=>pts.map(([x,y])=>hhP(x,y))
const hhFamily=(life,policy)=>policy.era==='raid'||policy.era==='fall'?0:ordinary(life,policy)
const hhSpec=(id,occupation,variant,speed,route,o)=>({id,district:'homestead',variant,occupation,speed,strides:1.25,
  path:hhPath(...route),threshold:.3,gain:1.6,maxStress:.35,share:hhFamily,seasons:15,...o})
// Seasons are bits of Math.floor(year * 4): 1 hhSpring, 2 hhSummer, 4 hhAutumn, 8 hhWinter.
const hhSpring=1,hhSummer=2,hhAutumn=4,hhWinter=8,hhWarm=hhSpring|hhSummer,hhMild=hhWarm|hhAutumn,hhCool=hhAutumn|hhWinter
const hhStay=(animation,secs,rate,activity,o={})=>[{at:1,secs,animation,rate,activity,...o}]

export const household=Object.freeze([
  // Mornings: the doorstep is swept and the beds are tended before the heat of the day.
  hhSpec('hh-sweep','villager','hhSweepWalk',2.1,[[515,306],[440,298]],
    {left:true,start:[7,9],stays:hhStay('hhSweep',150,.9,'sweep')}),
  hhSpec('hh-water','villager','hhWomanWalk',2.2,[[338,326],[364,302]],
    {start:[8,10.5],seasons:hhWarm,stays:hhStay('hhWaterCan',130,.7,'water')}),
  hhSpec('hh-plant','gardener','hsFlowerWalk',2.2,[[566,320],[500,303]],
    {left:true,start:[9,11.5],seasons:hhWarm,stays:hhStay('hsPlantKneel',170,.6,'plant')}),
  hhSpec('hh-lavender','child','hhGirlRun',3.2,[[268,332],[312,304]],
    {start:[10,12.5],seasons:hhSummer,stays:hhStay('hhGirlLavender',110,.8,'gather')}),
  hhSpec('hh-hens','villager','hhWomanWalk',2.2,[[425,298],[366,330]],
    {left:true,start:[9.5,11.5],stays:hhStay('hhFeedHens',120,.8,'feed')}),
  // Midday: an elder sits out of the sun by the door and the harvest comes in.
  hhSpec('hh-elder-sit','elder','hhElderWalk',1.3,[[470,312],[522,298]],
    {start:[10.5,12.5],seasons:hhMild,stays:hhStay('hhElderSit',320,.35,'rest',{pong:true})}),
  hhSpec('hh-harvest','farmwife','hhWomanBasket',2.1,[[560,318],[486,306]],
    {left:true,start:[11,13.5],seasons:hhSummer|hhAutumn,stays:hhStay('hhHarvest',140,.75,'harvest')}),
  // Afternoons: children run the lawn, elders talk, wood and baskets come to the door.
  hhSpec('hh-boy','child','hhBoyRun',3.6,[[330,342],[520,346]],
    {start:[13,16],seasons:hhMild,key:71,threshold:.35}),
  hhSpec('hh-girl','child','hhGirlRun',3.4,[[525,356],[335,360]],
    {left:true,start:[13,16],seasons:hhMild,key:71,lag:4,threshold:.35}),
  hhSpec('hh-dog','child','hhBoyRun',3.4,[[330,328],[430,336]],
    {start:[14.5,16.5],seasons:hhMild,threshold:.35,stays:hhStay('hhBoyDog',100,1.1,'play')}),
  hhSpec('hh-talk','elder','hhElderWalk',1.3,[[330,346],[430,326]],
    {start:[14.5,16.5],seasons:hhMild,stays:hhStay('hhElderTalk',220,.5,'converse')}),
  hhSpec('hh-firewood','farmer','hhManFirewood',2.1,[[620,334],[500,306],[448,294]],
    {left:true,oneway:true,start:[14,16.5],seasons:hhAutumn|hhWinter|hhSummer}),
  hhSpec('hh-basket','villager','hhWomanBasket',2.2,[[286,340],[350,318],[412,298]],
    {oneway:true,start:[15.5,17.5],seasons:15})
])
