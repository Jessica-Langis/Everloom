import {aquaticVisit,swimStrip,waterInterest,boardStrip} from './underwater.mjs'

export function sunkenSanctuary(){
  // The school passes behind the columns. Larger visitors cross in front
  // of distant stonework but behind the foreground kelp and rock shelves.
  const channel='M0 30H800V310H0Z'
  const ruins='M0 42H800V125L655 96L593 110V194L569 206V157H546V213L512 222V146H478V230L421 245V199H389V250H0Z'
  const reef='M0 118H800V256L620 298L340 312L145 268L0 235Z'
  function visit(strip,salt,interval,chance,size,lane,openWater,group=1,night=.3,passage=interval){
    return {...strip,size,lane,openWater,life:aquaticVisit({salt,interval,chance,group,night,passage})}
  }
  const distant='M0 32H800V85L621 92L480 138L320 164H0Z'
  // The right-hand ruins, as two silhouettes in survey units. Large visitors are
  // clipped outside them, so they pass behind the stonework instead of over it.
  const stones='M591 117L596 102L626 97L668 85L690 90L730 107L732 122L704 127V196H674V144L662 127L650 125L637 135L630 154V233H596V125ZM478 153L496 146L516 140L525 144L521 155V233H503V160L498 163V233H484V162L478 163Z'
  const shark={...boardStrip(5,6,194,56,19),limit:1,size:69,lane:[-69,74,869,122],openWater:distant,behind:stones,glide:true,haze:.69}
  const dolphin={...swimStrip('dolphin',256,176,12,130),cohort:{salt:0x73ab,birth:.12,span:.57,share:.42,smallest:.62,pair:true},
    limit:2,size:72,lane:[-72,94,872,168],openWater:distant,behind:stones,glide:true,haze:.94,crisp:true,
    // One rise and dive over the middle of a passage. The painted glide poses
    // (cells 12 and 13) cover the steep parts; their own painted pitch is noted.
    arc:{height:30,rise:[3072,-.38],dive:[3328,.34]}}
  const whale={...boardStrip(6,7,395,56,22),limit:1,size:122,lane:[-122,70,922,103],openWater:distant,behind:stones,glide:true,haze:.51}
  // Both reef lanes share a growth season, with independent visit choices.
  const reefCohort={birth:.23,span:.38,share:.48,smallest:.69,school:true}
  const schools=[
    visit(swimStrip('shoal',72,28,8,107),7183,86,.99,18,[-32,92,832,192],ruins,11),
    // A twelve-pose swim cycle (reference/artwork-library). One rare slot shared
    // with the shark and whale, so large visitors never crowd each other.
    {life:aquaticVisit({salt:7315,interval:292,chance:.16,group:2,night:.25,passage:72}),
      alternates:[dolphin,dolphin,shark,whale]},
    visit(swimStrip('speckle',108,46,5,132),7316,109,.79,21,[-25,166,825,247],reef,3),
    {...visit(swimStrip('octopus',112,57,5,300),7317,184,.55,30,[342,307,561,312],
      'M378 262H503L517 305L482 328H396Z',1,.92),bed:[318,302,312,306]},
    {...visit(swimStrip('shoreCrab',78,51,5,137),7318,131,.74,14,[400,376,603,376],
      'M427 336H549L565 371L554 389H442Z',1,.89),sideways:true,bed:[376,388,375,366]},

    {...visit(swimStrip('reefFish',64,49,8,132),7184,105,.95,23,[-35,180,835,249],reef,5),
      cohort:{...reefCohort,salt:7184}},
    {...visit(swimStrip('reefFish',64,49,8,164),7185,121,.9,15,[-24,205,824,261],reef,4),
      cohort:{...reefCohort,salt:7185}},
    {...visit(swimStrip('turtle',176,100,8,280),7200,251,.65,85,[-12,118,812,164],null),behind:stones,glide:true,
      cohort:{birth:.34,span:.55,share:.23,smallest:.66,salt:7200}},
    {...visit(swimStrip('ray',176,74,8,208),7245,212,.53,71,[-71,147,871,240],channel),
      cohort:{birth:.18,span:.48,share:.21,smallest:.72,salt:7245}},
    visit(swimStrip('jelly',90,100,10,203),7249,188,.66,24,[-32,128,832,237],channel,3,1),
    visit(swimStrip('seahorse',44,62,8,194),7251,144,.68,11,[524,299,678,327],
      'M548 308L589 283L624 299L641 332L611 354L557 343Z')
  ]
  // One rare slot, so these discoveries never coincide: a glimmer deep in the
  // great arch, or a silver school that turns into the sunlight.
  schools.push({life:aquaticVisit({salt:7401,interval:420,chance:.4,group:12,night:0,passage:34}),
    alternates:[
      {shimmer:[650,178,26,62]},
      {...swimStrip('shoal',72,28,8,96),size:23,lane:[40,58,760,96],openWater:channel,behind:stones,flash:true}
    ]})
  return {
    id:'sunkenSanctuary',label:'Sunken Sanctuary',art:'sunkenSanctuary',parent:'coast',
    territory:'coast',level:4,climate:1,scale:3.1,anchor:[355,160],border:'reefTrim',
    dwell:39,appeal:.37,activity:waterInterest(schools),
    // Open water in front of the outer cliffs, clear of the Fold mill race.
    // Magnification brings this off-centre patch under the channel at entry.
    water:{entry:[97,120,4.15],surface:0,marine:true,schools,
      // Layer, cell, bottom centre, scale. Negative scale mirrors the foliage.
      reef:[
        [2,'shoot',355,285,.64],[2,'meadow',392,286,.65],
        [3,'weed',122,315,.82],[3,'soft',153,323,.85],[3,'grass',585,339,.9],
        [3,'hard',667,333,1],[3,'narrow',707,337,-1],
        [4,'ribbon',94,388,1],[4,'fan',138,393,1],[4,'plate',98,410,1],
        [4,'kelp',758,396,-1.22],[4,'tubes',678,407,.88],[4,'anemone',607,415,1],
        [4,'arch',490,424,.8],[4,'shell',299,414,1],[4,'dollar',326,423,.9],
        [5,'broad',28,420,1.04],[5,'ledge',63,435,1.16],[5,'star',84,416,1],
        [5,'boulder',726,441,1.24],[5,'grass',665,434,-1.18]],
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
