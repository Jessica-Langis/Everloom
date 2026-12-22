import {aquaticVisit,swimStrip,waterInterest,boardStrip} from './underwater.mjs'

export function sunkenSanctuary(){
  // The school passes behind the columns. Larger visitors cross in front
  // of distant stonework but behind the foreground kelp and rock shelves.
  const channel='M163 46H680L653 103L694 179L656 207L621 264L566 318H259L242 285L177 252L155 168Z'
  const ruins='M171 64H640L631 106L560 119L547 185L501 210L498 145L471 152L468 218L415 256L184 226Z M487 172L494 167L493 211L484 215Z M596 178Q604 109 633 153L633 177Z'
  const reef='M185 189L418 179L411 243L532 217L632 199L634 270L587 298L515 322L363 333L288 298L188 267Z'
  function visit(strip,salt,interval,chance,size,lane,openWater,group=1,night=.3,passage=interval){
    return {...strip,size,lane,openWater,life:aquaticVisit({salt,interval,chance,group,night,passage})}
  }
  const distant='M184 57H633L579 103L559 149H454L393 176L217 144Z'
  const dolphin={...swimStrip('dolphin',72,56,4,220),size:60,lane:[84,75,741,118],openWater:channel,glide:true}
  const shark={...boardStrip(5,6,194,56,19),limit:1,size:69,lane:[103,103,718,147],openWater:distant,glide:true,haze:.69}
  const whale={...boardStrip(6,7,395,56,22),limit:1,size:122,lane:[65,80,757,116],openWater:distant,glide:true,haze:.51}
  const schools=[
    visit(swimStrip('shoal',72,28,8,107),7183,86,.99,18,[102,92,719,192],ruins,11),
    {life:aquaticVisit({salt:7315,interval:292,chance:.42,group:2,night:.25,passage:72}),
      alternates:[dolphin,dolphin,dolphin,dolphin,dolphin,shark,shark,whale]},
    visit(swimStrip('speckle',108,46,5,132),7316,109,.79,21,[90,166,710,247],reef,3),
    {...visit(swimStrip('octopus',112,57,5,300),7317,184,.55,30,[342,307,561,312],
      'M378 262H503L517 305L482 328H396Z',1,.92),bed:[318,302,312,306]},
    {...visit(swimStrip('shoreCrab',78,51,5,137),7318,131,.74,14,[400,376,603,376],
      'M427 336H549L565 371L554 389H442Z',1,.89),sideways:true,bed:[376,388,375,366]},

    visit(swimStrip('reefFish',64,49,8,132),7184,105,.95,23,[111,206,702,272],reef,5),
    visit(swimStrip('reefFish',64,49,8,164),7185,121,.9,15,[99,235,684,284],reef,4),
    {...visit(swimStrip('turtle',176,100,8,280),7200,251,.65,85,[-12,118,812,164],null),glide:true},
    visit(swimStrip('ray',176,74,8,208),7245,212,.53,71,[56,147,753,240],channel),
    visit(swimStrip('jelly',90,100,10,203),7249,188,.66,24,[112,128,730,237],channel,3,1),
    visit(swimStrip('seahorse',44,62,8,194),7251,144,.68,11,[524,299,678,327],
      'M548 308L589 283L624 299L641 332L611 354L557 343Z')
  ]
  return {
    id:'sunkenSanctuary',label:'Sunken Sanctuary',art:'sunkenSanctuary',parent:'coast',
    territory:'coast',level:4,climate:1,scale:3.1,anchor:[355,160],border:'reefTrim',
    dwell:39,appeal:.37,activity:waterInterest(schools),
    // Open water in front of the outer cliffs, clear of the Fold mill race.
    // Magnification brings this off-centre patch under the channel at entry.
    water:{entry:[97,120,4.15],surface:28,marine:true,schools,
      plants:[['kelpTip',450,209,76,103,7],['kelpLeaf',201,103,78,66,5],
        ['reefGrass',592,389,80,77,6],['reefFan',212,397,90,65,2],
        ['anemone',698,328,57,47,3],['archAlgae',535,240,32,36,2],
        ['kelpTip',471,213,56,84,6],['kelpTip',431,206,48,92,7]],
      waterMarks:[[3,258,44,108,9],[4,357,43,111,14],[3,441,52,119,8],
        [4,515,43,92,6],[3,573,51,58,6],[4,359,64,129,6]],
      glints:[
        ['M255 246L381 230L393 262L300 280Z',328,252,166,30],
        ['M368 307L509 278L525 318L431 331Z',440,309,195,45],
        ['M392 375L565 331L547 394L437 400Z',481,369,201,48],
        ['M526 208L573 155L582 201L559 218Z',554,204,70,35]]
    }
  }
}
