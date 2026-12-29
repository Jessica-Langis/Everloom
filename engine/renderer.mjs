import {landmarks,plates} from './landmarks.mjs'
import {paintStructures,covered} from './structure-art.mjs'
import {paintHistory} from './historical-art.mjs'
import {paintPeople} from './population.mjs'
import {paintWorksites} from './worksites.mjs'
import {localMotes} from './atmosphere.mjs'
import {waterWeather} from './water.mjs'
import {smallVisitorPainter} from './small-visits.mjs'
import {aquaticPainter,surfacePassage} from './underwater.mjs'
import {artwork} from './artwork.mjs'
import {kingdomPainter,framePainter} from './kingdom.mjs'
import {paintNight,weatherSky} from './moonlight.mjs'
import {shorePainter} from './shoreline.mjs'
import {cleanPaintings,useSkyArt,paintClouds} from './sky.mjs'
import {hearthState,paintWindows,paintChimney} from './hearth.mjs'
import {homesteadArt,showResidents,paintCottage,seasonalVerge} from './homestead-art.mjs'
import {groundPainter} from './ground.mjs'
import {tracePainter} from './traces.mjs'
import {herdPainter} from '../art/doe/herd.mjs'
import {yardRabbits,gateStamp} from './field-animals.mjs'
import {foxPainter} from '../art/fox/paint.mjs'
import {songbirdPainter} from '../art/bird/paint.mjs'
import {livingPainter} from './canopy.mjs'
import {yardDoe,yardCompanion} from '../art/doe/visit.mjs'
import {paintGrass} from './grass.mjs'
import {waterPainter} from './water.mjs'
import {doePainter} from '../art/doe/paint.mjs'
import {views} from './destinations.mjs'
import {clothInterior,tapestryMotion} from './tapestry.mjs'
import {fieldHare} from './hare-painter.mjs'
import {coastMotion} from './coast-motion.mjs'
import {plantingPainter} from './planting.mjs'
import {breezePainter} from './breeze.mjs'
import {shoreSeason} from './shoreline.mjs'
import {woodlandPainter,seasonStep,leafTone,leafTones,seasonPaintings,tonePainting,crowns,winterness,winterWood} from './woodland.mjs'
import {meadowPainter} from './flowers.mjs'
import {precipitation,poolRings} from './showers.mjs'
import {paintLeaf} from './leaf.mjs'
import {createPainter} from '../study/paint.js'
import {cloudShadow,coastalWeather} from '../study/weather.js'
import {windDrive} from './weather.mjs'
import {shelterWeather} from './shelter.mjs'

import {grovePainter} from '../art/grove/layers.mjs'
import {groveMotion} from '../art/grove/motion.mjs'
import {groveActors} from '../art/animals/visitors.mjs'
import {owlActor} from '../art/grove/owl.mjs'
import {pondActors} from '../art/grove/pool.mjs'

const groveFiles=['acorn','frog','dragonfly','owl','hollow','botany','visitors','turn','pool']
// Only these season-independent finished sprites are reused. A fixed set of
// keys bounds the cache. Mutable land plates are always composed afresh.
const finishSprites=['people','guards','civic','migrants','works','household','stable','smith','farm','creel','fishers','flock','chestnut','reefFish','octopus','shoreCrab']
const finishedSprites=new Map()
export async function loadPaintings(season=seasonStep(.29),previous=null) {
  const tone=leafTone(season)
  const files={...artwork,fox:'fox',chickadee:'chickadee',water:'water',doe:'doe',buck:'buck',forage:'forage',spring:'spring',autumn:'autumn',winter:'winter',flowers:'meadow',coast:'coast',fold:'fold',yard:'yard',sheet:'hare',atlas:'atlas',aged:'aged',verge:'verge'}
  // Keep the archive registrations for studies. The live views use skyPanorama,
  // painted roof patches with wear, and the combined reefAtlas.
  for(const key of ['skyEastern','hsCoast','hsTapestry','hsPanorama',
    'archAlgae','anemone','kelpLeaf','kelpTip','reefFan','reefGrass'])delete files[key]
  if(typeof embedded!=='undefined'){
    for(const key of ['groveFrame','garland','royalFrame','springTrim','reefTrim'])if(!(key in embedded))delete files[key]
  }
  for(const name of groveFiles)files[name]??=name
  const cold=winterness(season)
  let twigs
  if(cold){
    twigs=new Image()
    twigs.src=typeof embedded==='undefined'?new URL(artwork.winter??'./winter.webp',import.meta.url):embedded.winter
    await twigs.decode()
  }
  const entries=await Promise.all(Object.entries(files).map(async ([id,name])=>{
    if(typeof embedded!=='undefined' && finishedSprites.has(id))return [id,finishedSprites.get(id)]
    // Immutable verge plates are blended onto a separate canvas. Reuse
    // the four decoded sources during a seasonal swap, never a toned plate.
    if(typeof embedded!=='undefined'&&previous?.[id]&&
      ['verge','vergeSpring','vergeAutumn','vergeWinter'].includes(id))return [id,previous[id]]
    const image=new Image()
    const path=artwork[id]??(name==='fox'?'../art/fox/fox.png':name==='chickadee'?'../art/bird/chickadee.png':name==='water'?'../art/water/water.png':['doe','buck'].includes(name)?'../art/doe/'+name+'.png':groveFiles.includes(name)?'../art/grove/'+name+'.png':['spring','autumn','winter'].includes(name)?'./'+name+'.webp':['meadow','forage'].includes(name)?'./'+name+'.png':name==='fold'?'../gallery/fold.png':'../study/art/'+name+'.png')
    image.src=typeof embedded==='undefined'?new URL(path,import.meta.url):embedded[artwork[id]?id:name]
    try{
      await image.decode()
      if(!image.naturalWidth||!image.naturalHeight)throw new Error(name)
    }catch(error){
      // Only optional accents and the mounted/seated replacements have fallbacks.
      if(!['bedBloom','pinkBloom','violetBloom','budFern','dryOak','oakMoss','bedTwigs','listsArt','galleryTrim','juvenileChickadee','dolphinCalf','juvenileTurtle','yardTools','workActions','tradeDetails','archRepair','hsAbandoned','coastAbandoned'].includes(id))throw error
      console.warn('Optional artwork unavailable',id,error)
      return [id,null]
    }
    // The Coast's own seasonal states keep their season's tone; every other
    // land painting takes the world's current one.
    const own=['spring','autumn','winter'].includes(id)?leafTones[id]:seasonPaintings.includes(id)?tone:null
    // Toning is heavy; give the picture on screen a turn between paintings.
    if(own)await new Promise(resolve=>setTimeout(resolve))
    const bare=cold&&crowns[id]&&{twigs,crowns:crowns[id],amount:cold}
    const paint=own?tonePainting(image,own,bare):image
    return [id,id==='hollow'?groveBrushwork(paint):id==='kingdom'?kingdomBrushwork(paint):id==='yard'?yardBrushwork(paint):paint]
  }))
  const art=Object.fromEntries(entries)
  // Keep the original material atlas intact for older builds and fallback.
  if(art.archRepair)art.structure.archRepair=art.archRepair
  if(typeof embedded==='undefined')cleanPaintings(art)
  // Match the sunlit hill exposure to the panorama, below the skyline.
  for(const name of ['fold','spring','autumn','winter']){
    const g=art[name].getContext('2d')
    const wash=g.createLinearGradient(0,50,0,800)
    wash.addColorStop(0,'#ffefb000');wash.addColorStop(.4,'#ffe9a91a');wash.addColorStop(1,'#fbe8aa10')
    g.save();g.globalCompositeOperation='screen';g.fillStyle=wash;g.fillRect(0,0,1672,941);g.restore()
  }
  art.ancientSpring=springPainting(art)
  art.sunkenSanctuary=sanctuaryPainting(art)
  art.pondApproach=pondPainting(art)
  art.shorelineApproach=shorelinePainting(art)
  art.tournament=tournamentPainting(art)
  // Apply the shared season only to dry banks and foliage. The submerged
  // roots, emerald water and marine weeds retain their own pigments.
  for(const [key,outline] of [
    ['ancientSpring','M0 0H800V197H0Z'],
    ['shorelineApproach','M0 0H223L292 47 412 104 469 135 292 160 219 230 100 268 0 417Z'],
    ['pondApproach','M0 0H800V145L703 150 578 126 290 140 176 186 135 285 0 341Z']
  ])seasonBanks(art[key],tone,outline)
  treeMaterials(art,cold)
  if(cold){
    // Dormant flowers recede into the supporting stems, using nearby pigment.
    for(const [key,areas] of [
      ['yard',[[225,212,355,77]]],['hsHomestead',[[225,212,355,77]]],
      ['pondApproach',[[555,26,93,68],[0,154,113,89],[260,176,75,49],[733,158,67,57],[555,177,71,65],[765,53,35,43]]]
    ]){
      const image=art[key],g=image.getContext('2d')
      for(const [x,y,w,h] of areas){
        const l=Math.floor(x*image.width/800),top=Math.floor(y*image.height/450)
        const block=g.getImageData(l,top,Math.floor(w*image.width/800),Math.floor(h*image.height/450))
        const a=block.data,src=a.slice(),stride=block.width*4
        for(let i=0;i<a.length-stride*12;i+=4){
          const petal=Math.min(1,Math.max(0,(src[i]-src[i+1]-12)/36,(src[i+2]-src[i+1]-7)/28))
          if(!petal)continue
          // Feather the yard mask before it reaches masonry or the path.
          const px=i/4%block.width,py=Math.floor(i/stride)
          const edge=Math.min(px,block.width-1-px,py,block.height-12-py)
          const fall=key==='pondApproach'?.94:.65*Math.min(1,edge/12)
          const value=(src[i+stride*11]+2*src[i+stride*11+1]+src[i+stride*11+2])*.25
          for(let k=0;k<3;k++)a[i+k]+=(value*[.93,.94,.92][k]-a[i+k])*cold*petal*fall
        }
        g.putImageData(block,l,top)
      }
    }
  }
  homesteadMaterials(art)
  // The replacement facade covers the yard beds. Put dormant stems on
  // the final composite, keeping the window, barrel and doorstep clear.
  if(cold&&art.bedTwigs){
    const bed=art.hsHomestead.getContext('2d')
    bed.save()
    bed.scale(bed.canvas.width/800,bed.canvas.height/450)
    bed.globalAlpha=.64*cold
    for(const [x,y,w] of [[286,278,51],[340,281,30],[451,281,39],[493,284,49]])
      bed.drawImage(art.bedTwigs,x,y-w*.55,w,w*.55)
    bed.restore()
  }
  art.springCold=cold
  winterWood(art,cold)
  coastMaterials(art)
  sceneFinishes(art,sharedLandmarkPaint(art))
  seasonalBeds(art,season)
  return art
}

// Both paintings share the 1674 x 939 survey. The cleaned original
// excludes baked wildlife, so the existing fish lanes and frog visits
// remain the only moving subjects. Coordinates below use 860 x 482.
function springPainting(art){
  const base=art.springOriginal
  const plate=document.createElement('canvas')
  plate.width=base.width
  plate.height=base.height
  const c=plate.getContext('2d')
  c.drawImage(base,0,0)
  const layer=document.createElement('canvas')
  layer.width=plate.width
  layer.height=plate.height
  const g=layer.getContext('2d')
  g.drawImage(art.ancientSpring,0,0)
  g.save()
  g.scale(plate.width/860,plate.height/482)
  g.globalCompositeOperation='destination-out'
  g.filter='blur(10px)'
  // Glade light, understory, open pool and sunbeams. Leave all the
  // falls and their splash line, overhanging roots and rock shelves.
  for(const outline of [
    'M332 84L365 32 474 32 507 69 474 92 437 107 374 95Z',
    'M511 34L596 33 586 70 562 91 540 75Z',
    'M37 79L81 58 110 101 177 113 191 140 121 148 88 169 32 164Z',
    'M328 170L416 162 550 163 622 173 682 180 694 201 263 201 247 180Z',
    'M602 303Q628 258 671 267Q709 280 682 319Q649 345 610 321Z',
    'M357 398L410 380 460 377 476 398 562 391 604 379 646 382 592 409 572 424 465 426 428 397Z'
  ])g.fill(new Path2D(outline))
  g.restore()
  c.drawImage(layer,0,0)
  // The old fish removal left rectangular fills in the original beams.
  // Keep the continuous acrylic column and quiet only its open water.
  const column=document.createElement('canvas')
  column.width=plate.width
  column.height=plate.height
  const mask=column.getContext('2d',{willReadFrequently:true})
  mask.save()
  mask.scale(plate.width/860,plate.height/482)
  mask.fillStyle='#fff'
  for(const outline of [
    'M213 295L276 259 312 237 376 221 504 220 467 263 418 315 370 340 331 328 284 333 243 321Z',
    'M362 315L447 283 486 264 464 310 478 335 429 348 371 338Z',
  ])mask.fill(new Path2D(outline))
  mask.restore()
  return finishBrushwork(plate,column,mask,true)
}

// The original Sanctuary painting, without the later knife pass, follows
// the same 1683 x 935 arch and reef survey. Work only in open water and
// sandy channels. Leave the painted relief intact everywhere else.
function sanctuaryPainting(art){
  const source=art.sanctuaryOriginal
  const plate=document.createElement('canvas')
  plate.width=source.width
  plate.height=source.height
  const c=plate.getContext('2d',{willReadFrequently:true})
  c.save()
  c.scale(plate.width/880,plate.height/489)
  // Keep the bright surface crest. Long shafts go through open water
  // above the receding columns, with room for their uneven capitals.
  c.fillStyle='#fff'
  c.fill(new Path2D('M-8 14Q148 75 286 44Q400 83 522 45Q704 75 888 7V87L816 135 810 112 741 80 666 98 639 118 643 164 587 179 578 146 543 142 519 160 516 198 490 208 475 229 454 210 406 224 404 258 350 277 315 250 275 258 250 285 181 254 110 226 49 228 -8 189Z'))
  // Sand in the gaps between the rock shelves, below the arch openings.
  c.fillStyle='#00f'
  for(const path of [
    'M332 310L404 293 459 301 474 315 532 324 514 341 450 337 383 341Z',
    'M307 365L352 348 388 349 368 373 340 379Z',
    'M371 393L452 372 500 369 482 397 424 411Z',
    'M423 416L498 403 585 406 675 399 697 416 672 455 608 476 548 453 491 445 459 461Z'
  ])c.fill(new Path2D(path))
  c.restore()
  // Reuse the inward edge falloff. Use the original for the enclosed
  // water, retaining the current foreground and its animation contacts.
  const mask=c.getImageData(0,0,plate.width,plate.height)
  const open=finishBrushwork(source,plate,c,true)
  const ctx=open.getContext('2d')
  const matte=document.createElement('canvas')
  matte.width=plate.width
  matte.height=plate.height
  matte.getContext('2d').putImageData(mask,0,0)
  ctx.globalCompositeOperation='destination-in'
  ctx.filter='blur(8px)'
  ctx.drawImage(matte,0,0)
  ctx.filter='none'
  ctx.globalCompositeOperation='destination-over'
  ctx.drawImage(art.sunkenSanctuary,0,0)
  ctx.globalCompositeOperation='source-over'
  // The left gold kelp belongs under the same blue water as the ruins.
  const patch=ctx.getImageData(0,110,390,555),d=patch.data
  for(let i=0;i<d.length;i+=4){
    const weight=Math.min(1,Math.max(0,(d[i+1]-d[i+2]-9)/50))*(1-i/4%390/390)
    d[i]*=1-.28*weight
    d[i+1]*=1-.12*weight
    d[i+2]+=28*weight
  }
  ctx.putImageData(patch,0,110)
  return open
}

  function relief(ctx,tile,path,x,y,w,h,angle,amount){
    ctx.save()
    ctx.clip(new Path2D(path))
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.globalCompositeOperation='soft-light'
    ctx.globalAlpha=amount
    ctx.filter='grayscale(1)'
    ctx.drawImage(tile,0,0,w,h)
    ctx.restore()
  }

// Original 1672 x 941 approach, traced at 900 x 507. Isolate the
// reflections from the lily pads, reeds, falls and submerged boulders.
function pondPainting(art){
  const source=art.pondOriginal
  const plate=document.createElement('canvas')
  plate.width=source.width
  plate.height=source.height
  const c=plate.getContext('2d',{willReadFrequently:true})
  c.save()
  c.scale(plate.width/900,plate.height/507)
  c.fillStyle='#fff'
  for(const path of [
    'M343 41L455 45 520 62 467 110 376 135 298 120 359 101Z',
    'M3 235L74 220 142 238 106 273 18 299Z',
    'M252 67L282 81 283 112 227 98Z'
  ])c.fill(new Path2D(path))
  c.fillStyle='#00f'
  c.fill(new Path2D('M273 188L525 160 617 172 788 180 809 215 732 265 636 285 528 322 401 321 326 302 280 270 381 255 434 222 345 205 266 211Z'))
  c.restore()
  finishBrushwork(source,plate,c,true)
  c.save()
  c.scale(plate.width/900,plate.height/507)
  // Return the registered acrylic accents to the rock faces and oak.
  c.save()
  c.clip(new Path2D('M0 8L126 0 292 0 235 39 158 60 133 102 144 161 243 207 256 233 127 255 88 202 0 173Z M480 141L520 100 620 109 763 33 900 0V184L784 160 602 158Z M0 307L69 319 168 358 201 427 0 413Z M351 359L434 333 530 367 480 403 389 374Z M449 467L513 408 617 414 652 475 769 441 818 491 472 506Z'))
  c.drawImage(art.pondApproach,0,0,900,507)
  c.restore()
  // Follow the trunk grain and the root as it turns toward the pond.
  relief(c,art.hsBark,'M70 0H174L139 72 125 119 138 166 116 199 80 178 66 116 45 75Z',48,-8,134,222,.09,.52)
  relief(c,art.hsBark,'M102 140L140 157 176 184 232 206 245 229 176 216 130 192Z',250,186,77,185,1.98,.47)
  for(const [x,y,w,h,path] of [
    [454,91,178,81,'M477 148Q510 75 578 113L610 152 534 154Z'],
    [-30,327,241,130,'M0 364Q51 329 146 368L194 411 156 438 97 384 0 380Z'],
    [425,388,240,139,'M448 466Q514 368 624 431L648 464 584 493 485 476Z'],
    [597,418,201,109,'M615 489Q688 416 760 455L783 498 721 507 630 507Z'],
    [312,321,225,105,'M349 364Q407 311 498 356L519 386 451 373 400 374Z']
  ])relief(c,art.pondRock,path,x,y,w,h,0,.48)
  relief(c,art.pondCascade,'M716 62L798 55 775 120 708 114Z',678,43,150,92,0,.50)
  relief(c,art.pondCascade,'M622 126L803 122 808 162 593 156Z',577,106,246,70,0,.44)
  c.restore()
  return plate
}

// Match the original 1672 x 941 shoreline survey. Keep the arch opening,
// gulls, sun and starfish clear of the added relief.
function shorelinePainting(art){
  const source=art.shoreOriginal
  const plate=document.createElement('canvas')
  plate.width=source.width
  plate.height=source.height
  const c=plate.getContext('2d',{willReadFrequently:true})
  c.save()
  c.scale(plate.width/900,plate.height/507)
  c.fillStyle='#00f'
  for(const path of [
    'M51 241L141 255 167 273 121 262 97 271Z',
    'M220 393L259 385 308 394 267 419 223 403Z',
    'M283 437L371 452 431 475 495 501 370 510 358 479 361 457 291 456Z',
    'M328 163L884 149 907 196 808 204 686 191 520 196 346 183Z',
    'M320 272L477 239 598 274 724 280 881 270 867 305 757 329 571 316 442 290Z',
    'M276 390L387 361 518 380 569 413 512 440 413 403 331 396Z'
  ])c.fill(new Path2D(path))
  c.restore()
  finishBrushwork(source,plate,c,true)
  c.save()
  c.scale(plate.width/900,plate.height/507)
  // Mix back the directional acrylic accents inside the cliffs and stones.
  c.save()
  c.clip(new Path2D('M0 0H136L164 91 103 112 0 101Z M158 29L288 48 488 97 515 149 313 158 275 110 224 144 175 109Z M78 122L211 126 281 198 124 219Z M0 224L100 271 36 316 168 355 217 394 148 406 96 453 163 501 0 507Z M139 238L205 219 291 263 220 275Z M567 437L609 413 734 440 774 480 859 470 914 510 656 505Z'))
  c.globalAlpha=.75
  c.drawImage(art.shorelineApproach,0,0,900,507)
  c.restore()
  relief(c,art.shoreCliff,'M163 37L374 74 449 128 322 143 277 106 227 141 186 111Z',154,35,292,119,.08,.54)
  relief(c,art.shoreCliff,'M16 19L129 3 157 82 54 106Z',-18,9,183,117,-.09,.48)
  for(const [x,y,w,h] of [[-48,301,266,142],[557,406,213,86],[137,207,158,76]])
    relief(c,art.pondRock,'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',x,y,w,h,0,.4)
  // The sea stack stands against open sky: keep its texture inside the rock.
  relief(c,art.pondRock,'M721 145L724 139 729 129 731 117 737 118 743 106 753 97 759 97 762 104 769 106 775 111 778 115 781 126 786 132 797 135V145Z',717,95,83,59,0,.4)
  // Restore the curling foam's silhouette and follow its break with
  // the palette-knife crests. The live water marks still ride above it.
  relief(c,art.shoreCrest,'M427 220L484 202 586 220 706 213 791 210 747 242 650 261 540 255 500 244Z',452,199,316,72,.016,.68)
  relief(c,art.shoreFoam,'M537 226L620 210 753 220 733 243 658 265 552 251Z',514,207,253,73,-.014,.55)
  relief(c,art.shoreCrest,'M207 186L346 182 442 197 327 213 241 202Z',220,176,219,47,.02,.45)
  c.restore()
  return plate
}

// The original sunlit mock and the acrylic pass share a 1672 x 941 grid.
// Use the original brushwork in the open field and valley. Preserve the
// relief of masonry, tree, boulders and roofs on the same grid.
function tournamentPainting(art){
  const source=art.tournamentOriginal
  const plate=document.createElement('canvas')
  plate.width=source.width
  plate.height=source.height
  const c=plate.getContext('2d')
  c.drawImage(source,0,0)
  const relief=document.createElement('canvas')
  relief.width=plate.width
  relief.height=plate.height
  const g=relief.getContext('2d')
  g.save()
  g.scale(plate.width/900,plate.height/507)
  g.filter='blur(5px)'
  for(const outline of [
    // Sky, branches, trunk and ridge line.
    'M-20 -20H925V92L829 88 719 72 579 107 534 106 499 115 455 91 379 115 301 116 262 131 204 124 145 140 88 125 43 158 17 216 -20 259Z',
    // Castle and curtain walls, terraced outcrops and entrance arch.
    'M568 79L708 14 917 10 923 374 841 385 807 347 781 327 791 271 782 235 737 210 697 211 621 224 550 193 515 188 522 159 568 155Z',
    'M419 237L457 198 516 185 552 197 529 230 508 248 464 239 443 234Z',
    'M678 244L738 240 721 264 708 259 689 272Z',
    // Mill, village, bridge and the existing water painting.
    'M140 233L167 208 264 205 277 229 350 226 362 250 312 272 191 288 160 264Z',
    // Foreground stones, garden wall and flagstone path.
    'M-10 321L55 335 93 379 105 414 148 394 222 422 248 459 268 514 -10 522Z',
    'M283 508L330 464 399 473 413 517Z',
    'M408 401L573 366 588 350 732 335 711 369 583 409 476 439 419 433Z',
    'M484 503L545 444 665 381 725 352 694 402 681 431 788 513Z',
    'M744 447L786 407 835 403 858 366 914 342 920 383 852 418 818 441 771 475Z'
  ])g.fill(new Path2D(outline))
  g.restore()
  g.globalCompositeOperation='source-in'
  g.drawImage(art.tournament,0,0)
  c.drawImage(relief,0,0)
  return plate
}

// Work at native size once, before moving canopy and water samples are cut.
// Trace foliage and open reflections on the 836 x 471 survey. The oak,
// exposed roots, stone banks and waterfall stay outside these selections.
function groveBrushwork(source){
  const {width:w,height:h}=source
  const plate=document.createElement('canvas')
  plate.width=w
  plate.height=h
  const c=plate.getContext('2d',{willReadFrequently:true})
  c.save()
  c.scale(w/836,h/471)
  c.fillStyle='#fff'
  for(const path of [
    'M0 0H159L185 41 152 34 125 52 110 88 74 101 48 69 0 100Z',
    'M246 0H389L356 37 301 22 234 47Z',
    'M437 0H563L522 44 479 70 441 71 393 39Z',
    'M559 0H649L603 42 568 27Z',
    'M658 0H836V153L751 182 684 189 637 190 621 162 669 158 700 94 660 71 728 59 794 13 684 32Z',
    'M265 152L301 112 364 71 411 81 445 111 523 88 554 72 640 90 677 136 590 167 586 207 534 214 468 193 396 220 338 201 251 223Z',
    'M0 362L42 345 151 366 188 425 128 471H0Z',
    'M487 399L528 377 615 406 592 441 537 429Z',
    'M755 409L797 368 826 420 789 445Z'
  ])c.fill(new Path2D(path))
  c.fillStyle='#00f'
  c.fill(new Path2D('M337 309L474 298 523 297 573 309 661 308 753 316 836 327V378L788 373 768 390 731 379 676 400 562 371 484 381 456 350 388 346 344 333Z'))
  c.restore()
  return finishBrushwork(source,plate,c,false)
}

// The Kingdom survey is in the uncropped painting's 1000 x 563 space.
// Keep the skyline, masonry, banners, trunks, banks and cascades clear.
function kingdomBrushwork(source){
  const {width:w,height:h}=source
  const plate=document.createElement('canvas')
  plate.width=w
  plate.height=h
  const c=plate.getContext('2d',{willReadFrequently:true})
  c.save()
  c.scale(w/1000,h/563)
  c.fillStyle='#fff'
  for(const path of [
    // Mountain flanks, distant forest and the gap behind the tournament.
    'M98 167L160 147 219 155 252 122 277 105 345 137 410 112 449 110 529 86 599 120 640 132 627 155 578 185 555 163 525 195 475 227 429 235 411 222 363 245 302 251 274 229 217 231 207 198 188 220 127 225 75 216 78 188Z',
    // Oak sprays and foreground plants.
    'M105 0H385L362 35 292 37 252 62 202 55 174 40 103 63Z',
    'M154 98L214 78 260 146 217 165 157 143Z',
    'M296 48L339 34 378 76 349 99 294 84Z',
    'M64 310L125 307 166 338 235 346 276 384 178 369 107 354Z',
    'M0 399L62 383 113 425 74 468 0 499Z',
    'M311 458L341 420 394 425 492 448 545 512 555 563 471 563 408 500Z',
    'M254 488L274 452 445 523 466 563 322 563Z',
    'M302 282L335 263 366 277 372 316 338 342 291 330Z',
    'M426 305L455 286 487 295 501 334 463 349 423 335Z',
    'M730 246L802 205 847 223 848 268 808 286 772 308 730 300Z',
    'M761 384L810 370 881 373 847 398 797 412 756 402Z'
  ])c.fill(new Path2D(path))
  // The twin falls stay in relief against the softer distant ridge.
  c.clearRect(384,150,41,65)
  c.fillStyle='#00f'
  for(const path of [
    'M277 366L394 379 516 385 554 375 696 377 688 414 817 428 853 444 803 459 622 442 576 423 518 413 463 431 403 417 332 391Z',
    'M631 512L704 493 797 512 912 493 1000 502V563H715L733 531Z',
    'M205 311L292 298 284 313 243 312Z'
  ])c.fill(new Path2D(path))
  c.restore()
  return finishBrushwork(source,plate,c,true)
}

// Keep the cottage, gable, ivy, chimney and adjoining canopy on one
// registered painting. No alpha cut through the foliage beside the roof.
function homesteadMaterials(art){
  const cottage=document.createElement('canvas')
  cottage.width=1672
  cottage.height=941
  const c=cottage.getContext('2d')
  // Retain the registered gate and left eaves. The uncut painting
  // takes over inside matching shingles and runs through the entire
  // right canopy, without a seam at the chimney or edge of the ivy.
  c.drawImage(art.hsLeft,422,51)
  // The cut-out's soft rim carries its old backdrop above the ridge and the
  // left verge, a smear against open sky. Trim it back to the tiles.
  c.save()
  c.globalCompositeOperation='destination-out'
  c.fill(new Path2D('M562 131H1145V159L1072 169 965 181 905 190 795 204 713 215 705 236 669 280 632 322 594 364 590 370H562Z'))
  c.restore()
  c.save()
  c.clip(new Path2D('M1110 0H1672V614H1060V170L1110 140Z'))
  c.drawImage(art.hsHomestead,0,0)
  c.restore()
  c.save()
  // Borrow relief only. A neutral monochrome soft-light pass keeps the
  // existing tile colour, mortar joints, bark grain and lighting.
  c.scale(1672/800,941/450)
  relief(c,art.hsShingles,'M306 170L363 110 545 83 543 99 568 98 515 158 368 170Z',287,113,310,87,-.135,.32)
  c.restore()
  art.hsHomestead=cottage
  const yard=art.yard.getContext('2d')
  yard.save()
  yard.scale(1672/800,941/450)
  relief(yard,art.hsBark,'M8 101L38 56 69 41 51 102 45 159 61 224 81 265 122 303 73 284 40 254 21 214 9 156Z',-4,30,130,284,0,.33)
  relief(yard,art.hsBark,'M28 249L57 259 95 293 154 314 103 310 62 290Z',153,288,48,154,2.04,.30)
  yard.restore()
  c.save()
  c.scale(1672/800,941/450)
  relief(c,art.hsStone,'M547 221L603 211 666 206 711 207 791 192 797 231 719 248 608 259 553 255Z',540,218,267,65,-.102,.35)
  relief(c,art.brickStudy,'M555 49L589 49 589 86 557 83Z',545,36,68,58,0,.24)
  c.restore()
}

function seasonBanks(image,tone,outline){
  const c=image.getContext('2d')
  const layer=tonePainting(image,tone)
  const g=layer.getContext('2d')
  g.save()
  g.globalCompositeOperation='destination-in'
  g.filter='blur(7px)'
  const mask=document.createElement('canvas')
  mask.width=image.width;mask.height=image.height
  const m=mask.getContext('2d')
  m.scale(image.width/800,image.height/450)
  m.fill(new Path2D(outline))
  g.drawImage(mask,0,0)
  g.restore()
  c.drawImage(layer,0,0)
}
// Each survey has independent polygons but the same landmark identity.
// Apply a single material choice per kind before motion and wear are sampled.
function sharedLandmarkPaint(art){
  const masks=new Map()
  const surfaces={wall:'hsStone',parapet:'hsStone',battlement:'hsStone',
    arch:'hsStone',rail:'railTimber',gate:'railTimber',roof:'hsShingles'}
  for(const [key,view,left] of [
    ['westernPaint','panorama',0],['easternPaint','panorama',art.westernPaint.width],
    ['panorama','panorama',0],['whole','panorama',0],
    ['kingdom','kingdom',0],['tournament','tournament',0],
    ...['fold','spring','autumn','winter'].map(key=>[key,'coast',0])
  ]){
    const c=art[key].getContext('2d'),far=view==='panorama'
    c.save()
    c.translate(-left,0)
    // The extra ground of whole is below the common 2172 x 724 survey.
    const scale=(far?art.panorama.width:art[key].width)/plates[view][0]
    c.scale(scale,scale)
    for(const [id,parts] of Object.entries(landmarks[view])){
      for(const {kind,points} of parts){
        const tile=surfaces[kind]
        if(!tile)continue
        const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
        const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
        if((x+w)*scale<left||x*scale>left+c.canvas.width||w<4||h<3)continue
        const path='M'+points.map(p=>p.join(' ')).join('L')+'Z'
        const strength=far?.21:id.startsWith('keep.')?.32:.27
        // Anchor courses in survey space, including both sides of the panorama seam.
        const shape=new Path2D(path),texture=art[tile]
        const pitch=far?54:view==='kingdom'?86:128
        c.save()
        c.clip(shape)
        c.globalCompositeOperation='soft-light'
        c.filter='grayscale(1)'
        c.globalAlpha=strength
        const pattern=c.createPattern(texture,'repeat')
        pattern.setTransform(new DOMMatrix().scale(pitch/texture.width))
        c.fillStyle=pattern
        c.fillRect(x-1,y-1,w+2,h+2)
        c.restore()
        // Manual detail masks may extend beyond the surveyed surfaces.
        const maskKey=key+'/'+tile
        if(!masks.has(maskKey))masks.set(maskKey,[])
        const outside=new Path2D()
        outside.rect(0,0,c.canvas.width,c.canvas.height)
        outside.addPath(shape,c.getTransform())
        masks.get(maskKey).push(outside)
      }
    }
    c.restore()
  }
  return masks
}

// Follow the same season keys as the tree and verge paintings. Keep additions
// low in established beds. No seasonal tint reaches costumes, water or stone.
function seasonalBeds(art,season){
  const [from,to,u]=season.split(':')
  const weight=name=>(from===name?1-u:0)+(to===name?Number(u):0)
  const spring=weight('spring'),autumn=weight('autumn'),winter=weight('winter')
  if(!spring&&!autumn&&!winter)return
  // Feather dry grass and the cold-season cast into the lawn. The pond,
  // architecture, tree and walk-up remain outside the lawn mask.
  const lawn=art.yard.getContext('2d')
  lawn.save()
  lawn.scale(art.yard.width/400,art.yard.height/225)
  lawn.clip(new Path2D('M53 163L79 147 140 142 195 154 270 147 376 154 354 182 300 191 279 225H98L64 198Z'))
  const wash=lawn.createLinearGradient(0,146,0,215)
  wash.addColorStop(0,'transparent')
  const mass=.25*winter+.18*autumn+.09*spring
  const rgb=[0,1,2].map(i=>Math.round(([173,179,181][i]*.25*winter+
    [177,119,54][i]*.18*autumn+[156,180,77][i]*.09*spring)/mass))
  wash.addColorStop(.52,'rgb('+rgb.join(',')+')')
  wash.addColorStop(1,'transparent')
  lawn.globalAlpha=mass
  lawn.fillStyle=wash
  lawn.fillRect(0,146,400,69)
  lawn.restore()
  const sites={
    yard:[[45,159,21],[77,148,13],[146,147,16],[248,144,15],[338,143,21]],
    hollow:[[47,193,21],[91,185,23],[139,202,19],[202,210,24],[350,197,17]],
    kingdom:[[33,179,13],[85,202,19],[137,196,12],[294,199,13],[374,183,13]],
    tournament:[[26,193,15],[77,206,12],[155,191,17],[185,190,11],[299,205,15],[371,193,16]]
  }
  for(const [key,beds] of Object.entries(sites)){
    const c=art[key].getContext('2d')
    c.save()
    c.scale(c.canvas.width/400,c.canvas.height/225)
    beds.forEach(([x,y,w],i)=>{
      c.save()
      c.translate(x,y)
      // Stable site variations keep roots fixed through blended seasons.
      const variant=(x*13+y*7+i*3)%17
      const flowers=[art.bedBloom,art.pinkBloom,art.violetBloom]
      const bloom=flowers[variant%3]??art.bedBloom
      const fern=key==='hollow'?i!==2:i%2===1
      c.scale(variant%2?-1:1,.86+variant*.014)
      c.rotate((variant-8)*.012)
      for(const [tile,alpha,h] of [
        [fern?art.budFern:bloom,.69*spring,.68],
        [variant%3?art.dryOak:art.oakMoss,.66*autumn,.42],
        [variant%4===0?art.dryOak:art.bedTwigs,.45*winter,.36]]){
        if(!alpha||!tile)continue
        c.globalAlpha=alpha
        c.drawImage(tile,-w/2,-w*h,w,w*h)
      }
      c.restore()
    })
    c.restore()
  }
}

// Add paint before movement and reflection caches sample these plates.
// Outlines use a 400 x 225 survey unless a panorama crop is specified.
// Monochrome soft light preserves the seasonal pigments underneath.
function sceneFinishes(art,masks){
  function surface(key,width=400,height=225){
    const image=art[key],ctx=image.getContext('2d')
    return (tile,path,x,y,w,h,amount,angle=0)=>{
      ctx.save()
      for(const outside of masks.get(key+'/'+tile)??[])ctx.clip(outside,'evenodd')
      ctx.scale(image.width/width,image.height/height)
      relief(ctx,art[tile],path,x,y,w,h,angle,amount)
      ctx.restore()
    }
  }
  const home=surface('hsHomestead')
  home('hsStone','M148 91H162V111H147Z M226 88H254L248 105 226 110Z M281 74L291 54 317 96 298 92Z',143,49,180,68,.31)
  home('railTimber','M207 96H223V132H207Z',224,94,41,19,.31,1.57)

  const keep=surface('kingdom')
  keep('hsStone','M290 48L314 34 318 53 347 44 356 58 289 75Z M322 26L339 23 338 42 322 46Z',284,19,80,59,.42)
  keep('hsStone','M207 126L248 119 298 123 288 131 267 127 244 131 231 127 208 135Z',202,114,102,25,.36)
  keep('hsShingles','M342 93L360 77 389 86 375 95Z',339,75,56,24,.34)
  keep('hsStone','M254 89L279 71 295 70 286 87 269 94Z',250,67,48,30,.39)
  const lists=surface('tournament')
  lists('railTimber','M43 166L134 185 134 189 43 171Z M39 158L43 158 44 181 39 179Z',35,154,114,24,.56,.19)
  lists('railTimber','M163 131H236V139H163Z',160,126,83,18,.35)
  lists('hsStone','M195 176L253 161 268 160 257 173 202 191Z',188,168,89,32,.42,-.18)
  lists('roadStudy','M237 222L266 196 293 177 309 171 289 192 277 223Z',232,167,88,63,.31)
  lists('breeze','M54 158L134 166 145 173 135 179 53 163Z',49,149,96,42,.35)

  const grove=surface('hollow')
  grove('hsBark','M32 125L57 139 93 151 114 169 70 158 34 144Z',25,148,45,105,.45,-1.18)
  grove('hsStone','M134 137L152 120 179 124 198 138 172 143Z M303 137L322 121 359 115 385 130 390 141 348 134Z',126,110,270,41,.31)
  const pool=surface('ancientSpring')
  pool('hsBark','M48 103L64 115 87 143 97 164 81 161 57 133Z',45,97,59,79,.38,-.13)
  pool('hsStone','M20 78L27 68 55 65 83 76 69 83Z M290 77L303 60 327 55 336 68 316 77Z',14,49,331,42,.26)
  // Retain the arch silhouette and keep all open water clear.
  const reef=surface('sunkenSanctuary')
  reef('hsStone','M292 55L310 47 342 49 355 66 351 97 339 95 337 66 322 59 304 66 303 108 291 112Z',287,43,77,74,.14)
  reef('hsStone','M37 186L66 172 89 183 123 188 135 204 61 201Z',29,166,116,46,.12)

  // Each half has its own origin. The full-width views share normalized x.
  const west=surface('westernPaint'),east=surface('easternPaint',275)
  west('hsShingles','M202 154L217 148 224 148 218 155Z M111 110L117 105 126 107 121 111Z',106,99,126,61,.33)
  west('roadStudy','M130 128L138 133 153 154 151 158 137 138Z',126,126,33,37,.29)
  east('hsStone','M87 78L105 65 126 66 149 79 123 78 111 74Z',84,61,69,25,.43)
  east('hsShingles','M21 99L39 94 52 101 42 104Z M59 128L74 122 84 129 72 132Z',17,90,73,48,.29)
  for(const [name,h] of [['whole',187],['panorama',133]]){
    const wide=surface(name,400,h)
    wide('hsStone','M287 49L302 40 317 43 325 51 306 47Z',284,36,46,20,.32)
    wide('hsShingles','M121 94L130 90 135 94 129 96Z M65 67L71 63 77 65 74 68Z',61,59,81,42,.28)
  }

  // Temper isolated high-contrast pixels on small costumes, coats and
  // marine strips. Do not sample across a transparent edge or change alpha.
  for(const key of finishSprites){
    if(finishedSprites.get(key)===art[key])continue
    const src=art[key],sheet=document.createElement('canvas')
    sheet.width=sheet.naturalWidth=src.width
    sheet.height=sheet.naturalHeight=src.height
    const g=sheet.getContext('2d',{willReadFrequently:true})
    g.drawImage(src,0,0)
    const frame=g.getImageData(0,0,sheet.width,sheet.height),p=frame.data
    const raw=p.slice(),row=sheet.width*4
    for(let y=row;y<p.length-row;y+=row){
      for(let i=y+4;i<y+row-4;i+=4){
        if(raw[i+3]<240||raw[i-1]<240||raw[i+7]<240||raw[i-row+3]<240||raw[i+row+3]<240)continue
        for(let j=i;j<i+3;j++){
          const edge=(raw[j-4]+raw[j+4]+raw[j-row]+raw[j+row])*.25-raw[j]
          p[j]+=Math.max(-9,Math.min(9,edge*.21))
        }
      }
    }
    if(key==='chestnut'){
      // Warm the illuminated coat and quiet hard orange edges. Keep mane,
      // dark legs and the original footfalls of all eight frames.
      for(let i=0;i<p.length;i+=4){
        if(!p[i+3])continue
        const warm=Math.min(1,Math.max(0,(p[i]-p[i+2]-12)/48))
        p[i+1]+=warm*7
        p[i+2]+=warm*5
        p[i]+=warm*(p[i]>150?4:-3)
      }
    }
    g.putImageData(frame,0,0)
    art[key]=sheet
    if(typeof embedded!=='undefined')finishedSprites.set(key,sheet)
  }
}

// Register in the 1920 x 1080 Coast survey. Keep the four source plates
// intact on disk and finish each before seasonal blending and motion cuts.
function coastMaterials(art){
  const crowns=[
    [754,334,108],[814,319,108],[889,351,112],[709,394,120],[642,433,104],
    [771,411,103],[862,419,132],[950,416,96],[1004,467,119],[1110,493,103],
    [631,538,95],[695,512,106],[666,603,110],[903,538,109],[1027,557,110],
    [1063,206,93],[1146,144,97],[1217,92,104],[1282,164,108],[1385,95,112],
    [1480,63,104],[1540,171,120],[1157,230,78],[1423,155,88],[1528,466,104],
    [1576,546,97],[1094,289,78],[452,394,65],[324,451,64],
    [1638,402,139],[1720,462,128],[1780,532,109],[1662,530,122],[1530,617,88],
    [1726,90,117],[1819,58,135],[1899,135,115],[1628,110,98],[934,617,95]]
  const map=document.createElement('canvas')
  map.width=art.fold.width;map.height=art.fold.height
  const c=map.getContext('2d',{willReadFrequently:true})
  c.scale(map.width/1920,map.height/1080)
  // Vary the transfer with distance. Preserve mortar gaps, the window,
  // climbing ivy, weathered roof edges and the clear opening of the arch.
  function courses(tile,path,x,y,w,h,angle,amount){
    c.save()
    c.clip(new Path2D(path))
    c.translate(x,y);c.rotate(angle)
    c.globalAlpha=amount
    c.scale(w/tile.width,h/tile.height)
    c.fillStyle=c.createPattern(tile,'repeat')
    c.fillRect(0,0,tile.width*5,tile.height*10)
    c.restore()
  }
  courses(art.hsShingles,'M980 722L1112 619 1345 574 1346 607 1370 631 1319 714 1254 718 1209 670 1117 720Z',949,633,104,42,-.105,.44)
  courses(art.hsShingles,'M441 459L470 418 551 421 519 449 480 463Z',430,413,51,21,.02,.32)
  courses(art.hsStone,'M988 730L1036 730 1036 780 986 778Z M1083 729H1111L1098 771H1083Z M1252 730L1325 720 1326 758 1240 768Z M1387 613L1410 592 1494 711 1380 746 1357 701Z',977,586,114,55,-.02,.48)
  courses(art.hsStone,'M438 466H486V511L470 506 463 480 450 501 439 500Z M299 523Q383 483 477 525L457 550Q387 498 332 560Z',285,455,54,24,0,.39)
  courses(art.brickStudy,'M1349 540L1410 538 1408 579 1385 601 1351 599Z',1345,537,42,20,-.04,.34)
  courses(art.hsBark,'M744 799Q796 647 776 599L729 565 737 556 795 584 824 538 789 467 809 472 845 521 853 572 914 526 927 541 861 602Q832 679 853 791Z',744,457,154,355,.025,.68)
  courses(art.hsBark,'M1610 709L1619 589 1570 538 1618 567 1645 493 1657 534 1640 603 1670 688Z',1565,481,116,233,0,.52)
  courses(art.hsStone,'M1418 851L1468 815 1553 798 1619 835 1548 867 1492 848Z M1191 467L1266 428 1347 416 1301 444Z',1183,404,132,58,-.12,.28)
  courses(art.roadStudy,'M456 682L475 653 542 613 577 591 562 610 487 661 478 681Z M508 692L586 729 667 755 633 759 561 730Z',440,585,73,39,.03,.29)
  // Stagger grass along the slope, below the cottage and the road.
  c.save()
  c.globalAlpha=.42
  for(let row=0;row<8;row++)for(let i=0;i<35;i++){
    const x=337+46*i+row*17+13*Math.sin(i*3+row*5),y=958-.112*x+row*39+17*Math.sin(i*7+row)
    const size=76+20*Math.sin(3*i+row)
    c.drawImage(art.breeze,(i+row)%4*192,0,192,192,x,y-size,size,size)
  }
  c.restore()
  // Break up the open hillside with smaller, more distant grass.
  c.save()
  c.globalAlpha=.36
  for(let i=0;i<42;i++){
    const x=1180+i*17,y=471-i*3.7+38*Math.sin(i*1.7)
    c.drawImage(art.breeze,i%4*192,0,192,192,x,y,46,38)
  }
  c.restore()
  const bare=c.getImageData(0,0,map.width,map.height)
  // Feather the atlas cell edges so neighboring sprays never print.
  const stamp=document.createElement('canvas')
  stamp.width=160;stamp.height=160
  const brush=stamp.getContext('2d')
  const falloff=brush.createRadialGradient(80,80,42,80,80,79)
  falloff.addColorStop(0,'white');falloff.addColorStop(1,'transparent')
  crowns.forEach(([x,y,w],i)=>{
    const k=(i*7)%12
    brush.globalCompositeOperation='copy'
    brush.drawImage(art.oakFoliage,k%4*384+8,Math.floor(k/4)*256+10,368,232,0,0,160,160)
    brush.globalCompositeOperation='destination-in'
    brush.fillStyle=falloff
    brush.fillRect(0,0,160,160)
    c.drawImage(stamp,x-w*.72,y-w*.47,w*1.44,w*.94)
  })
  const leafy=c.getImageData(0,0,map.width,map.height)
  // Luminance carries the relief. Keep each plate's own pigment and
  // shadow direction, especially on frost, dull mortar and autumn leaves.
  for(const name of ['fold','spring','autumn','winter']){
    const g=art[name].getContext('2d')
    const frame=g.getImageData(0,0,map.width,map.height),p=frame.data
    const t=(name==='winter'?bare:leafy).data
    for(let i=0;i<p.length;i+=4){
      if(!t[i+3])continue
      const light=(p[i]+2*p[i+1]+p[i+2])*.25
      const ridge=(t[i]+2*t[i+1]+t[i+2])*.25
      const weight=t[i+3]/255*(name==='winter'?.65:1)
      const lift=weight*((ridge-113)*.53+(light-105)*.42)
      for(let j=i;j<i+3;j++)p[j]+=lift+(p[j]-light)*weight*.24
    }
    g.putImageData(frame,0,0)
  }
}

// Painterly Oak Foliage Sprite Sheet-1 (Art Library/New). Borrow only the
// relief of the paint, never the sheet's colour or rectangular silhouette.
// Work once, before any wind or reflection samples are cut.
function treeMaterials(art,cold){
  const survey=[[630,90,120,110],[790,110,110,125],[915,90,100,125],
    [475,430,120,115],[800,430,85,100],[260,465,85,100]]
  const canopySites={...crowns,panorama:crowns.whole.map(([x,y,u,v])=>[x,y*1.4,u,v*1.4]),
    coast:survey,fold:survey,spring:survey,autumn:survey,winter:survey,
    ancientSpring:[[100,45,130,100],[430,50,255,100],[845,55,175,100]],
    shorelineApproach:[[240,50,130,105],[70,40,90,90]]}
  const tile=document.createElement('canvas')
  tile.width=1536;tile.height=1024
  const g=tile.getContext('2d',{willReadFrequently:true})
  g.drawImage(art.oakFoliage,0,0)
  const pigment=g.getImageData(0,0,1536,1024).data
  for(const [name,sites] of Object.entries(canopySites)){
    const image=art[name],{width:w,height:h}=image
    const c=image.getContext('2d')
    const frame=c.getImageData(0,0,w,h),p=frame.data
    const bare=name==='winter'?1:['spring','fold','autumn'].includes(name)?0:cold
    sites.forEach(([cx,cy,rx,ry],i)=>{
      const x=cx*w/1000,y=cy*h/1000,a=rx*w/1000,b=ry*h/1000
      const cell=i*7%16
      for(let j=Math.max(0,Math.floor(y-b));j<Math.min(h,y+b);j++){
        const v=(j-y)/b
        for(let k=Math.max(0,Math.floor(x-a));k<Math.min(w,x+a);k++){
          const u=(k-x)/a,rim=Math.min(1,2.4*(1-u*u-v*v))
          if(rim<=0)continue
          const q=4*(j*w+k),r=p[q],green=p[q+1],blue=p[q+2]
          const leaf=Math.min(1,(green-blue-9)/35,(green-r+37)/35,(green-35)/55)
          if(leaf<=0||p[q+3]<220)continue
          const sx=384*(cell%4)+Math.floor(192*(1+u))
          const sy=256*Math.floor(cell/4)+Math.floor(128*(1+v))
          const t=4*(sy*1536+sx)
          const value=(pigment[t]+2*pigment[t+1]+pigment[t+2])*.25
          const light=(value-105)*.34*leaf*rim*(1-bare)*pigment[t+3]/255
          for(let channel=0;channel<3;channel++)p[q+channel]+=light
        }
      }
    })
    c.putImageData(frame,0,0)
  }
  // Follow the grain inside each exposed trunk. The cottage and pond
  // already receive this same material in their own registered passes.
  for(const [name,path,x,y,w,h,angle,strength=.39] of [
    ['pondApproach','M24 18L152 0 125 69 94 128 98 286 146 411 40 376 21 210Z',22,-12,150,433,.04,.72],
    ['hollow','M15 364L145 167 256 52 336 14 257 112 171 213 95 395Z',211,-50,158,495,.56],
    ['hollow','M241 337L290 247 308 406 419 574 336 546 255 459Z',203,230,169,384,-.19],
    ['kingdom','M0 165L86 73 135 54 59 160 38 320 0 351Z',16,31,129,337,.12],
    ['tournament','M0 126L112 38 57 145 29 305 0 360Z',20,24,110,358,.16],
    ['ancientSpring','M64 0H142L119 108 161 213 90 192 56 100Z',43,0,125,228,-.08],
    ['ancientSpring','M846 0H944L923 113 868 191 789 224 849 127Z',831,-20,165,274,.13]
  ]){
    const image=art[name],c=image.getContext('2d')
    c.save()
    c.scale(image.width/1000,image.height/1000)
    relief(c,art.hsBark,path,x,y,w,h,angle,strength)
    c.restore()
  }
}


// Homestead in yard coordinates. Keep the roof, wall, oak and its roots,
// path, sky and pond rim outside the feathered selections.

function yardBrushwork(source){
  const plate=document.createElement('canvas')
  plate.width=source.width
  plate.height=source.height
  const c=plate.getContext('2d',{willReadFrequently:true})
  c.save()
  c.scale(plate.width/800,plate.height/450)
  c.fillStyle='#fff'
  for(const shape of [
    'M88 159L143 171 173 191 181 213 166 225 112 223 92 202Z M204 191L280 179 286 216 249 216Z',

    'M238 1H322L305 20 266 27Z',
    'M757 0H800V61L776 49Z',
    'M768 160L800 137V199L760 205Z',
    'M0 375L40 357 99 369 118 407 77 450H0Z'
  ])c.fill(new Path2D(shape))
  // Follow the long horizontal strokes of the mown meadow.
  c.fillStyle='#00ff00'
  c.fill(new Path2D('M0 345L102 339 185 329 152 306 151 289 355 284 469 294 800 296V358L673 370 564 403 605 450H99L128 395 73 355 0 370Z'))
  c.fillStyle='#00f'
  c.fill(new Path2D('M650 411L736 393 800 395V430L716 431Z'))
  c.restore()
  return finishBrushwork(source,plate,c,true,true)
}


function finishBrushwork(source,plate,c,feathered,yard=false){
  const {width:w,height:h}=source
  const mask=c.getImageData(0,0,w,h).data
  if(feathered){
    // Fade inward at the boundary without extending into masonry or falls.
    c.filter='blur(9px)'
    c.globalCompositeOperation='copy'
    c.drawImage(plate,0,0)
    c.filter='none'
    c.globalCompositeOperation='source-over'
    const soft=c.getImageData(0,0,w,h).data
    for(let i=3;i<mask.length;i+=4)mask[i]*=Math.max(0,(soft[i]-128)/127)
  }
  c.drawImage(source,0,0)
  const frame=c.getImageData(0,0,w,h), p=frame.data
  // Two separable, range-weighted passes follow the local pigment instead
  // of mixing the dark oak hollow with its sunlit rim.
  const tmp=new Uint8ClampedArray(p)
  const range=feathered ? 26500 : 29000
  const grassWeights=Float32Array.from({length:766},(_,d)=>Math.exp(-d*d/69000))
  const weights=Float32Array.from({length:766},(_,d)=>Math.exp(-d*d/range))
  for(const horizontal of [true,false]){
    const src=horizontal?p:tmp, dst=horizontal?tmp:p
    const step=horizontal?4:w*4
    for(let y=0,i=0;y<h;y++){
      for(let x=0;x<w;x++,i+=4){
        const lawn=mask[i+1]>0 && mask[i]===0
        const horizontalMarks=mask[i]===0
        // Reject warm branch and trunk pigments inside the canopy.
        const radius=lawn ? (horizontal ? 8 : 5) : feathered ? (horizontalMarks ? (horizontal ? 6 : 2) : 4) : 5
        const amount=lawn ? mask[i+3]/255*.77 : feathered ? mask[i+3]/255*(horizontalMarks ? .57 : .58) : mask[i+3]/255*(horizontalMarks ? .73 : Math.min(1,Math.max(0,(p[i+1]-p[i]+31)/22)))
        if(!amount)continue
        const pos=horizontal?x:y, end=horizontal?w:h
        const r=src[i],g=src[i+1],b=src[i+2]
        let red=0,green=0,blue=0,total=0
        for(let k=Math.max(-radius,-pos);k<=Math.min(radius,end-pos-1);k++){
          const j=i+k*step
          const d=Math.abs(src[j]-r)+Math.abs(src[j+1]-g)+Math.abs(src[j+2]-b)
          const a=(radius+1-Math.abs(k))*(lawn?grassWeights:weights)[d]
          red+=a*src[j];green+=a*src[j+1];blue+=a*src[j+2];total+=a
        }
        const gain=(!horizontalMarks && !lawn && g>b+15 && g>r-32 ? .51 : .93)*amount
        dst[i]=r+gain*(red/total-r)
        dst[i+1]=g+gain*(green/total-g)
        dst[i+2]=b+gain*(blue/total-b)
        dst[i+3]=255
      }
    }
  }
  c.putImageData(frame,0,0)
  // Small tapered strokes pick up the local sun or shadow. Only the
  // green lawn selection receives them, once at decode, never per frame.
  if(yard){
    let seed=591
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    c.save()
    for(let i=0;i<3400;i++){
      const x=Math.floor(rnd()*w), y=Math.floor((.64+.35*rnd())*h)
      const at=(y*w+x)*4
      if(mask[at]!==0 || !mask[at+1] || mask[at+3]<225)continue
      const near=Math.min(1,Math.max(0,(y/h-.74)*6))
      const dx=5+18*rnd(),dy=-dx*(.04+.39*near+.2*rnd())
      const k=4*((y+Math.round(dy))*w+x+Math.ceil(dx))
      if(mask[k]!==0 || !mask[k+1] || mask[k+3]<225 || x+dx>=w)continue
      const light=rnd()<.58?28:-23
      c.fillStyle='rgb('+(p[at]+light)+','+(p[at+1]+light)+','+(p[at+2]+light*.66)+')'
      c.globalAlpha=.22+.27*rnd()
      c.beginPath()
      c.moveTo(x,y)
      c.quadraticCurveTo(x+dx*.48,y+dy*.42-1.7,x+dx,y+dy)
      c.quadraticCurveTo(x+dx*.34,y+dy*.55+1.5,x,y)
      c.fill()
    }
    c.restore()
  }
  return plate
}

export function renderer(canvas,art) {
  useSkyArt(art)
  // Grove atlas: pivots and the litter-leaf cell of art/grove/botany_impasto.png (see art/grove/prepare_botany.py)
  Object.assign(art.groveBotany,{pivot:[[313,565],null,[315,552],[315,295]],leafCut:[20,1274,161,208,null]})
  const ctx=canvas.getContext('2d',{alpha:false})
  const details=smallVisitorPainter(art)
  const paintWater=waterPainter(art.water)
  const grass=[0,1,2,3].map(i=>paintGrass(i))
  // Visible history (6C) rides in the ground slot: after the painted ground
  // and before any animal. Its units are the painting's 800 x 450.
  const traces=tracePainter(art)
  const traceIds=[null,'coast','homestead','grove']
  const vergeFor=seasonalVerge(art)
  const living=[art.coast,art.fold,art.yard,art.hollow].map((source,i)=>{
    const ground=i>=2?groundPainter(i,i===3?{...art,botany:art.groveBotany}:{...art,cottageOwned:()=>homesteadArt.active}):null
    const id=traceIds[i]
    return livingPainter(i,source,i===3?art.groveBotany:art.botany,id?(c,scene)=>{
      ground?.(c,scene)
      c.save()
      c.scale(.75,.75)
      if(i===2)paintHistory(c,art.historyArt,'homestead',scene)
      traces(c,scene,id)
      c.restore()
    }:null)
  })
  const state={paintRabbits:yardRabbits(art.fieldAnimals),paintFox:foxPainter(art.fieldAnimals,gateStamp),paintBird:songbirdPainter(art.chickadee,undefined,undefined,art.juvenileChickadee),canopy:living[2],yardGrass:grass[2],paintWater,paintDoe:doePainter(art.doe,art.buck),fieldHare:fieldHare(art.forage),weather:true,rig:true,windDrive,paintMeadow:meadowPainter(art.flowers),paintLeaf,poolRings,
    traceVerge:(c,scene)=>traces(c,scene,'homestead','verge',vergeFor(scene.plants[0].phase)),vergeFor:scene=>vergeFor(scene.plants[0].phase)}
  state.paintCottage=(c,view,scene)=>paintCottage(c,art,view,scene)
  state.paintSky=(c,scene)=>paintClouds(c,'yard',scene)
  const {paint,assets}=createPainter(ctx,state,art)
  const coastFor=woodlandPainter(art)

  const hollow=grovePainter(ctx,art.hollow,art.groveBotany,paintWater,grass[3])
  const paintHerd=herdPainter(art.doe)
  const textile=tapestryMotion(art.coast,paintWater,art.wheelFace)
  const motion=coastMotion(art.fold,paintWater,art.historyArt,art.wheelWood,art.wheelFace)
  const planting=plantingPainter(art.coastPlanting)
  let transition
  function landscape(index,scene){
    if(index===0){
      ctx.drawImage(art.coast,0,0,800,450)
      if(!scene.tapestryLayer||scene.tapestryLayer==='clouds')paintClouds(ctx,'coast',scene)
      textile(ctx,scene)
      paintCottage(ctx,art,'tapestry',scene)
      if(!scene.tapestryLayer){
        ctx.save()
        clothInterior(ctx)
        paintHerd(ctx,scene)
        living[0](ctx,scene,800,450)
        grass[0](ctx,scene.seconds,800,450,scene)
        ctx.restore()
      }
      if(scene.roof&&!homesteadArt.active) ctx.drawImage(assets.damage,421,287,17,13)
      if(scene.growth&&!homesteadArt.active) ctx.drawImage(assets.growth,406,297,13,9)
    } else {
      const phase=scene.plants[0].phase
      const base=coastFor(phase)
      // Fade the regional painting as one layer. Otherwise the cutout repairs
      // and moving subjects would independently expose their original poses.
      if(ctx.globalAlpha<1 && !transition){
        const layer=document.createElement('canvas')
        layer.width=1672
        layer.height=941
        transition=layer.getContext('2d',{alpha:false})
        transition.scale(1672/800,941/450)
      }
      const target=ctx.globalAlpha<1 ? transition : ctx
      target.drawImage(base,0,0,800,450)
      if(!scene.coastLayer||scene.coastLayer==='clouds')paintClouds(target,'survey',scene)
      paintCottage(target,art,'coast',scene)
      if(!scene.coastLayer){
        paintHistory(target,art.historyArt,'coast',scene,0,800,art.structure?covered:undefined)
        paintStructures(target,art.structure,base,'coast',scene)
      }
      if(!scene.coastLayer)planting(target,base,scene,Math.floor(phase*112))
      motion(target,scene.seconds,base,scene.coastLayer,Math.floor(phase*112),scene)
      if(!scene.coastLayer){
        target.save()
        target.scale(800/1672,450/941)
        waterWeather(target,scene,"coast",scene.environment?.sites[1])
        target.restore()
        weatherSky(target,1,scene)
        living[1](target,scene,800,450)
        grass[1](target,scene.seconds,800,450,scene)
      }
      if(target!==ctx)ctx.drawImage(target.canvas,0,0,800,450)
      if(scene.roof&&!homesteadArt.active) ctx.drawImage(assets.damage,462,251,46,34)
      if(scene.growth&&!homesteadArt.active) ctx.drawImage(assets.growth,416,299,42,31)
    }
  }

  function draw(depth,scene){
    state.conditions=scene
    state.doe=depth>1?(yardDoe.sample(scene.seed,scene.seconds)??yardCompanion.sample(scene.seed,scene.seconds)):null
    const t=scene.seconds
    state.visit=scene.hare
    state.leaf=scene.leaf
    state.roof=scene.roof&&!homesteadArt.active
    state.growth=scene.growth&&!homesteadArt.active
    if(depth===2) return paint(t,0,(scene.environment?.sites[2].rain??scene.rain)*.42)
    const index=Math.floor(depth)
    const u=depth-index
    const mix=u*u*(3-2*u)
    const [x,y]=views[index].anchor
    const [nx,ny]=views[index+1].anchor
    const move=Math.min(1,2*mix)
    const scale=1+move*(views[index].zoom-1)
    if(index===1 && mix>0) paint(t,0,(scene.environment?.sites[2].rain??scene.rain)*.42)
    ctx.setTransform(ctx.canvas.width/800,0,0,ctx.canvas.height/450,0,0)
    ctx.save()
    ctx.translate(x+(nx-x)*move,y+(ny-y)*move)
    ctx.scale(scale,scale)
    ctx.translate(-x,-y)
    ctx.globalAlpha=index===0?1:1-mix
    landscape(index,scene)
    if(index===0 && !scene.isolate){
      // Keep the clip registered to the textile through the camera move.
      clothInterior(ctx)
      ctx.globalAlpha=.32
      cloudShadow(ctx,coastalWeather(t).centre)
      precipitation(ctx,0,{...scene,rain:scene.environment?.sites[0].rain??scene.rain*.48,damp:scene.damp*.48})
    }
    ctx.restore()
    if(index===0 && mix>0){
      ctx.globalAlpha=mix
      landscape(1,scene)
    }
    ctx.globalAlpha=index===0?mix:1-mix
    if(!scene.isolate && ctx.globalAlpha)cloudShadow(ctx,coastalWeather(t).centre)
    ctx.globalAlpha=1
  }

  const expansion=kingdomPainter(ctx,art,assets,paintWater,paintHerd,details,traces)
  const border=framePainter(ctx,art)
  const underwater=new Map()
  const shoreline=shorePainter(ctx,art,views)
  const breeze=breezePainter(art.breeze)
  function render(depth,scene,unframed=false,offset=views[depth]?.offset,span=views[depth]?.span){
    if(views[depth]?.shoreline)shoreline(depth,scene)
    else if(views[depth]?.water){
      if(!underwater.has(depth))underwater.set(depth,aquaticPainter(ctx,art,paintWater,views[depth]))
      underwater.get(depth)(scene)
    }else if((offset!=null && !scene.tapestryLayer) || views[depth]?.territory==='kingdom')expansion(depth,scene,offset,span)
    else original(depth,scene)
    if(!scene.isolate && !scene.tapestryLayer && !scene.coastLayer){
      ctx.save()
      ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
      localMotes(ctx,scene,views[depth]?.id)
      ctx.restore()
      breeze(ctx,scene,views[depth]?.id,shoreSeason(scene.plants?.[0]?.phase),canvas.width,canvas.height,offset,span)
    }
    const lens=scene.lens
    if(lens?.view===depth && lens.zoom>.00001){
      // Reframe the live painting alone. Embroidery remains at display scale.
      const {x,y,zoom}=lens
      ctx.save()
      ctx.setTransform(1,0,0,1,0,0)
      ctx.drawImage(canvas,-x*zoom*canvas.width/800,-y*zoom*canvas.height/450,
        canvas.width*(1+zoom),canvas.height*(1+zoom))
      ctx.restore()
    }
    if(!unframed && scene.capture)scene.capture(canvas)
    if(!unframed && !scene.tapestryLayer)border(depth,scene,1,span)
  }
  render.passage=surfacePassage(ctx,art,paintWater)
  render.border=border
  return render

  function original(depth,scene){
    if(views[depth]?.id==='grove'){
      const {seconds:t,seed}=scene
      const scale=Math.max(canvas.width/art.hollow.width,canvas.height/art.hollow.height)
      ctx.save()
      ctx.setTransform(scale,0,0,scale,0,(canvas.height-scale*art.hollow.height)/2)
      const climate=scene.environment
      const weather=coastalWeather(t)
      const drive=windDrive(climate?.weather)
      const shelter={...weather,gust:x=>weather.gust(x)*.67*drive}
      hollow({...groveMotion(t,shelter,seed),scene,canopy:living[3],
        growth:climate?.history ? .84+.16*climate.history.sapling:1,
        decay:climate?.history ? .86+.14*climate.history.decay:1,actors:{
        owl:owlActor(art.owl,seed,t,scene),
        ...groveActors(art.visitors,art.turn,seed,t,art.acorn,climate?.ecology?.nesting?.grove),...pondActors(art.pool,seed,t,art.frog,art.dragonfly)
      }})
      ctx.restore()
      ctx.save()
      ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
      details(ctx,scene,'grove')
      ctx.restore()
      precipitation(ctx,2,{...scene,rain:climate?.sites[3].rain??.38*scene.rain,damp:.75*scene.damp})
      ctx.save()
      ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
      shelterWeather(ctx,{seconds:t,wind:scene.wind,damp:scene.damp,
        rain:Math.max(climate?.sites[3].rain??0,.75*(scene.rain??0))},{floor:340,pools:[[330,280,380,62]]})
      ctx.restore()
      paintNight(ctx,depth,scene)
      return
    }
    draw(depth,scene)
    if((depth===1 || depth===2) && !scene.coastLayer){
      ctx.save()
      ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
      if(showResidents(depth)){
        paintPeople(ctx,art,views[depth],scene)
        paintWorksites(ctx,art,views[depth],scene,views[depth].id==='coast'?coastFor(scene.plants[0].phase):null)
      }
      details(ctx,scene,views[depth].id)
      if(depth===2)weatherSky(ctx,depth,scene)
      ctx.restore()
    }
    if(depth>=1){
      const sites=scene.environment?.sites
      const rain=sites?sites[1].rain+(sites[2].rain-sites[1].rain)*(depth-1):scene.rain
      precipitation(ctx,depth,{...scene,rain})
    }
    else if(depth>0){
      const mix=depth*depth*(3-2*depth)
      precipitation(ctx,depth,{...scene,rain:(scene.environment?.sites[1].rain??scene.rain)*mix,damp:scene.damp*mix})
    }
    paintNight(ctx,depth,scene)
    // 10G.4. The Homestead hearth follows the shared Fold occupancy in each
    // view that shows the cottage. Light is added after night grading.
    if((depth===1||depth===2) && !scene.coastLayer && !scene.isolate && !scene.tapestryLayer){
      const state=hearthState(scene),view=depth===1?'coast':'homestead'
      const mill=depth===1?hearthState(scene,true):null
      if(state.smoke>.01||state.lit>.01||mill?.lit>.01){
        ctx.save()
        if(depth===1)ctx.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0)
        else ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
        paintChimney(ctx,art.plume,view,scene,state)
        paintWindows(ctx,view,scene,state)
        if(mill)paintWindows(ctx,'mill',scene,mill)
        ctx.restore()
      }
    }
  }
}
