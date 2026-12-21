// Measurements in the 800 × 450 survey of the original 1674 × 939 painting.
import {aquaticVisit,springDestination,swimStrip,boardStrip} from './underwater.mjs'

export function ancientSpringSurvey(){
  const minnows=swimStrip('dace',112,56,12,85)
  const trout=boardStrip(0,7,143,48,17)
  const schools=[]
  schools.push({
    ...minnows,life:aquaticVisit({salt:6301,interval:75,group:8,chance:.94}),
    size:19,lane:[192,269,507,302],
    // Swim through the central opening behind the diagonal roots.
    openWater:'M277 245L247 271L263 287L259 308L405 314L449 272L466 236Z'
  })
  schools.push({
    ...trout,upstream:true,life:aquaticVisit({salt:6341,interval:120,group:3,chance:.89}),
    size:43,lane:[175,268,520,301],
    openWater:'M283 236L249 271L267 293L264 312L415 312L441 280L474 231Z'
  })
  // One small visitor at most, always entering behind a root or rock.
  schools.push({life:aquaticVisit({salt:6441,interval:128,chance:.75,group:3,night:.7}),
    alternates:[
      {...boardStrip(1,4,164,30,11),size:7,lane:[137,211,312,243],
        openWater:'M173 208L267 209L227 249L155 243Z'},
      {...boardStrip(2,6,190,42,16),size:16,lane:[314,316,495,363],limit:1,
        openWater:'M367 292H457V373L373 369Z'},
      {...boardStrip(3,6,263,45,21,true),size:13,lane:[329,359,482,368],limit:1,
        bed:[376,365,365,355],openWater:'M365 325H452V387H365Z'},
      {...boardStrip(4,6,880,33,19,true),size:7,lane:[377,398,437,399],limit:1,
        bed:[403,397,398,400],openWater:'M393 376H426V408H393Z'}
    ]})
  return springDestination({
    surface:197,schools,
    waterMarks:[
      [5,397,131,16,22],[5,421,131,25,22],[5,447,132,13,20],
      [5,479,111,23,15],[5,477,131,35,24],[6,432,144,66,5],
      [4,368,154,94,8],[3,481,160,116,7],[4,295,178,97,7],
      [3,390,183,115,8],[4,530,184,128,7],[3,626,174,70,6],
      [4,141,184,48,5],[3,214,194,188,4],[4,416,194,170,4],[3,614,193,196,4]
    ],
    pads:[['springLilies',44,163,87,21],['springPads',226,153,106,23],
      ['springLily',685,166,82,21]],
    plants:[['springReeds',354,381,79,84,8],['springRushes',664,397,83,97,6]],
    // Screen-space clips precede the transform from native Grove coordinates. 10G.8: the transforms were re-derived for the repainted
    // Grove so each Grove sprite keeps its former place in these Spring windows.
    shore:[
      ['deer',200,-47,.33,'M500 65H549V96H500Z'],
      ['frog',-84,-76.4,.29,'M128 96H226V150L211 145L190 146L166 151L128 148Z'],
      ['dragonfly',-107,-105.2,.32,'M122 38H445V151H122Z'],
      ['butterfly',120,-137,.27,'M235 30H340V103H235Z']
    ],
    glints:[
      ['M243 332L296 319L321 344L317 361L269 355Z',284,340,86,26],
      ['M382 366L486 348L557 363L515 393L395 402Z',470,377,166,43],
      ['M561 289Q607 305 656 290L623 315L564 311Z',606,302,91,19]
    ]
  })
}
