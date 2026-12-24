// Structural correspondence registry (10H.4B). Every mask is surveyed on the
// approved painting of that view and belongs to one stable structural ID, so a
// building has one identity and one condition wherever it appears.
// Units are native plate pixels: panorama 2172 x 724; kingdom, tournament and
// coast 1672 x 941. A part is [component, kind, ...points]; points are x,y pairs.
// `component` names the structural part whose condition drives that mask.
export const plates={panorama:[2172,724],kingdom:[1672,941],tournament:[1672,941],coast:[1672,941]}
export const kinds=['roof','wall','window','door','battlement','parapet','arch','gate','garden','canopy','rail','base']

export const landmarks={kingdom:{},tournament:{},panorama:{},coast:{}}
function add(view,id,...parts){
  const list=landmarks[view][id]??=[]
  for(const [component,kind,...n] of parts){
    const points=[]
    for(let i=0;i<n.length;i+=2)points.push([n[i],n[i+1]])
    list.push({component,kind,points})
  }
}
const box=(x,y,w,h)=>[x,y,x+w,y,x+w,y+h,x,y+h]
const win=(component,...b)=>[component,'window',...box(...b)]

// Forgotten Kingdom close view.
add('kingdom','keep.tower',
  ['masonry','wall',1356,112,1427,112,1426,192,1357,192],
  ['battlements','battlement',1352,90,1430,89,1429,113,1353,114],
  win('windows',1369,124,6,13),win('windows',1402,124,6,13),win('windows',1371,156,5,11),win('windows',1404,160,5,12))
add('kingdom','keep.turret',
  ['roof','roof',1224,162,1236,141,1249,162],
  ['masonry','wall',1203,165,1267,163,1266,250,1206,250],
  win('windows',1214,195,5,13),win('windows',1245,192,5,13))
add('kingdom','keep.curtain',
  ['battlements','battlement',1269,207,1333,197,1334,212,1270,222],
  ['masonry','wall',1262,219,1334,210,1336,243,1265,248],
  ['masonry','wall',1406,199,1520,207,1520,240,1406,241],
  ['masonry','wall',1115,251,1197,232,1198,262,1117,276],
  ['masonry','wall',1512,172,1562,172,1562,240,1514,240])
add('kingdom','keep.garden',
  ['terrace','wall',973,322,1078,303,1138,297,1138,314,1080,320,974,336],
  ['beds','garden',985,282,1062,275,1064,303,988,312],
  ['beds','garden',1140,262,1192,268,1190,292,1142,292])
add('kingdom','village.one',
  ['roof','roof',123,423,129,401,184,399,212,436,170,435,142,437],
  ['timber','wall',146,438,211,438,213,468,148,469],
  win('shutters',152,446,9,10),win('shutters',179,436,12,11),win('windows',196,440,8,9),
  ['door','door',...box(187,455,11,15)],['foundation','base',145,466,213,465,214,473,146,474],
  // The neighbouring gables share the upper household's condition.
  ['roof','roof',327,440,345,414,379,412,399,440,366,441],
  ['timber','wall',331,442,396,442,396,468,333,468],win('shutters',346,450,9,9),
  ['roof','roof',366,406,378,398,414,397,427,413,412,432,399,420])
add('kingdom','village.two',
  ['roof','roof',190,405,221,395,240,426,227,421,208,421],
  ['masonry','wall',201,424,219,402,236,426,236,452,201,452],
  win('windows',214,414,7,10),win('windows',216,436,7,10),
  ['roof','roof',231,412,253,394,308,392,288,421,241,425],
  ['masonry','wall',241,426,289,422,324,427,324,447,242,448],
  win('shutters',252,432,7,9),win('windows',272,432,7,9),
  ['roof','roof',413,436,428,412,479,408,494,436,462,437],
  ['masonry','wall',417,438,491,437,491,468,419,468],win('shutters',430,446,8,9))
add('kingdom','valley.mill',
  ['roof','roof',1481,344,1558,354,1622,361,1668,414,1600,417,1541,410,1503,368],
  ['roof','roof',1419,417,1482,343,1500,367,1436,421],
  ['roof','roof',1355,478,1379,461,1433,460,1422,481],
  ['masonry','wall',1434,423,1501,369,1540,412,1534,466,1470,458,1434,466],
  ['masonry','wall',1543,414,1668,419,1665,458,1545,456],
  win('windows',1481,386,13,20),win('windows',1481,425,13,20),win('shutters',1571,426,11,18),win('shutters',1637,431,11,18),
  ['timber','door',1469,478,1470,464,1481,459,1493,464,1494,480],
  ['masonry','base',1486,568,1590,572,1590,599,1487,597])
add('kingdom','valley.crossing',
  ['parapet','parapet',936,529,1000,514,1102,511,1180,513,1240,522,1302,527,1301,538,1236,534,1178,525,1100,522,1000,527,940,541],
  ['arch','arch',905,545,940,541,1000,527,1038,525,1040,575,1012,551,985,548,962,562,950,592,930,600,906,590],
  ['arch','arch',1076,524,1180,526,1236,535,1232,565,1220,595,1178,595,1160,553,1131,542,1108,559,1098,594,1080,580],
  ['arch','arch',1240,536,1301,540,1306,566,1297,570,1263,552,1234,567],
  ['foundation','base',1040,594,1108,594,1110,634,1042,634],['foundation','base',1170,596,1238,596,1238,636,1172,636],
  ['foundation','base',915,592,985,590,987,626,917,628])
add('kingdom','lists.gallery',['canopy','canopy',734,442,756,431,768,416,777,425,794,416,806,430,831,440,818,445,745,446],
  ['canopy','canopy',873,439,888,433,897,421,906,429,918,420,928,431,939,439,918,443,890,443])
add('kingdom','lists.rail',['rails','rail',630,478,900,494,1215,478,1216,490,900,506,630,488])

// Tournament Grounds close view.
add('tournament','keep.tower',
  ['masonry','wall',1251,107,1312,107,1312,206,1258,210],
  win('windows',1262,118,6,14),win('windows',1293,126,6,13),win('windows',1274,170,6,14))
add('tournament','keep.turret',
  ['roof','roof',1381,153,1409,113,1433,152],['masonry','wall',1384,154,1431,153,1429,238,1388,240],
  ['roof','roof',1058,183,1086,143,1116,182],['masonry','wall',1060,184,1113,183,1113,258,1064,262],
  win('windows',1076,212,5,13),win('windows',1404,178,5,14))
add('tournament','keep.curtain',
  ['masonry','wall',963,310,1080,304,1150,300,1150,329,962,334],
  ['masonry','wall',1155,297,1230,284,1340,281,1396,291,1396,316,1230,311,1155,326],
  ['masonry','wall',1142,190,1178,188,1178,262,1144,264],['masonry','wall',1209,180,1252,176,1252,248,1210,250],
  ['masonry','wall',1314,138,1348,136,1350,215,1316,213],['masonry','wall',1434,205,1508,192,1508,212,1434,224])
add('tournament','keep.gate',
  ['doors','gate',1458,260,1458,237,1464,227,1473,223,1481,227,1486,237,1486,260],
  ['arch','arch',1447,262,1447,232,1459,216,1474,210,1490,218,1498,234,1498,262,1488,262,1486,236,1473,223,1458,237,1457,262])
add('tournament','keep.garden',
  ['terrace','wall',1104,390,1188,387,1190,398,1106,401],
  ['beds','garden',1076,350,1200,346,1200,388,1078,390],['beds','garden',1044,391,1240,390,1240,420,1046,420],
  ['beds','garden',1304,356,1360,348,1362,392,1306,394])
add('tournament','village.one',
  ['roof','roof',338,398,355,393,401,397,413,411,356,414],
  ['masonry','wall',356,414,400,414,401,443,357,440],win('windows',366,423,6,8),win('shutters',384,423,6,8),
  ['door','door',...box(376,431,7,11)],
  ['roof','roof',435,417,452,404,482,405,491,418],['masonry','wall',437,419,489,419,489,440,438,440],
  win('shutters',449,423,6,8),win('windows',468,423,6,8))
add('tournament','village.two',
  ['roof','roof',231,416,243,408,281,409,292,424,252,421],
  ['masonry','wall',246,424,290,426,290,449,246,449],win('windows',258,430,6,9),win('shutters',274,430,6,9))
add('tournament','valley.mill',
  ['roof','roof',277,440,306,413,349,410,324,441],['roof','roof',326,438,351,414,380,440,372,441,351,424],
  ['masonry','wall',279,443,323,442,323,477,280,477],['masonry','wall',326,441,351,419,377,442,326,446],
  win('windows',286,445,8,8),win('windows',310,445,8,8),['door','door',...box(299,459,10,19)])
add('tournament','village.crossing',
  ['parapet','parapet',455,447,505,441,580,438,640,440,692,445,692,451,640,447,580,445,505,447,455,454],
  ['arch','arch',455,454,505,448,580,445,640,447,692,451,692,470,683,472,682,455,668,460,660,478,645,478,643,470,625,452,604,456,595,478,
    580,478,578,465,560,450,540,455,532,478,516,478,505,453,490,455,483,470,470,470])
add('tournament','lists.gallery',
  ['canopy','canopy',657,521,752,482,792,481,1010,498,1008,529,790,512,662,534],
  ['posts','rail',662,536,790,515,1008,531,1008,540,790,524,662,545])
add('tournament','lists.rail',['rails','rail',635,606,1010,590,1360,578,1360,586,1010,599,636,617])
add('tournament','lists.fence',['rails','rail',192,679,366,720,366,736,192,700],['rails','rail',384,718,566,743,566,759,384,737],['posts','rail',367,692,392,694,392,793,367,790])

// Whole Tapestry and both realm halves share the master panorama.
add('panorama','keep.tower',
  ['masonry','wall',1682,140,1703,140,1704,214,1682,214],
  win('windows',1687,152,3,8),win('windows',1695,166,3,8),win('windows',1689,184,3,8))
add('panorama','keep.turret',
  ['roof','roof',1651,164,1662,135,1673,164],['masonry','wall',1653,165,1671,165,1671,213,1653,213],win('windows',1659,176,3,8))
add('panorama','keep.curtain',
  ['masonry','wall',1578,207,1652,196,1652,214,1578,222],['masonry','wall',1704,200,1766,208,1766,224,1704,216],
  ['masonry','wall',1593,184,1609,184,1609,218,1593,218],['masonry','wall',1621,171,1636,171,1636,214,1621,214],
  ['masonry','wall',1719,163,1736,163,1736,215,1719,215],['masonry','wall',1672,188,1682,188,1682,214,1672,214])
add('panorama','village.one',
  ['roof','roof',1402,314,1418,301,1434,296,1447,313,1423,315],['timber','wall',1403,316,1445,315,1445,336,1403,336],
  win('shutters',1412,320,4,6),['door','door',...box(1429,323,6,13)],
  ['roof','roof',1375,297,1390,281,1412,283,1412,296,1383,297],['timber','wall',1377,298,1411,297,1411,310,1377,310])
add('panorama','village.two',
  ['roof','roof',1308,318,1322,302,1349,304,1362,320,1336,321],['masonry','wall',1309,321,1361,321,1361,340,1309,340],
  win('windows',1325,326,4,7),win('windows',1346,330,4,7),
  ['roof','roof',1364,327,1372,315,1399,315,1409,329],['masonry','wall',1366,329,1408,330,1408,342,1366,342])
add('panorama','village.bank',
  ['roof','roof',1404,378,1434,376,1448,391,1416,394],['masonry','wall',1390,394,1404,380,1416,394,1416,418,1390,418],
  ['roof','roof',1429,404,1436,395,1457,390,1468,404,1448,405],['masonry','wall',1431,406,1467,406,1467,421,1431,421],
  win('windows',1398,398,3,6),win('shutters',1421,399,3,6),['door','door',...box(1454,408,5,12)])
add('panorama','village.crossing',
  ['parapet','parapet',1484,338,1505,327,1541,322,1575,328,1589,338,1589,343,1575,334,1541,328,1505,333,1484,345],
  ['arch','arch',1486,346,1505,334,1541,329,1575,335,1588,344,1582,348,1566,348,1556,338,1538,335,1520,339,1508,349,1490,350])
add('panorama','valley.crossing',
  ['parapet','parapet',1600,398,1630,392,1652,389,1676,392,1707,401,1707,406,1675,397,1652,394,1630,397,1600,404],
  ['arch','arch',1600,404,1652,394,1707,406,1707,418,1692,428,1687,420,1668,408,1650,404,1633,414,1628,428,1600,411])
add('panorama','fold.mill',
  ['roof','roof',355,364,375,346,400,348,383,367],['masonry','wall',356,368,383,369,383,386,356,383],
  ['masonry','wall',383,368,401,349,421,369,419,372,401,357,385,378])
add('panorama','fold.crossing',
  ['parapet','parapet',315,386,345,380,362,383,390,391,416,400,416,404,362,388,345,385,315,391],
  ['arch','arch',325,393,360,387,390,394,400,416,371,418,362,399,347,390,335,398,335,418,325,416])
add('panorama','valley.windmill',['masonry','wall',2101,205,2124,205,2126,233,2101,233])
add('panorama','lists.gallery',['canopy','canopy',1803,296,1826,273,1842,296,1864,271,1888,296,1900,278,1918,298,1918,300,1803,300])
add('panorama','lists.rail',['rails','rail',1830,329,1940,328,1940,346,1830,347])

// Untamed Coast close view. The Fold cottage keeps its own registered wear
// layers (art/homestead); only the shore mill and bridge are added here.
add('coast','fold.mill',
  ['roof','roof',383,398,411,364,478,365,457,400],['masonry','wall',381,401,428,403,428,445,382,440])
add('coast','fold.crossing',
  ['parapet','parapet',268,458,300,447,350,443,390,448,424,462,424,469,390,456,350,451,300,455,268,466],
  ['arch','arch',270,468,300,456,350,452,390,457,422,470,400,492,385,495,376,474,352,463,325,470,308,488,300,498,280,496])

// Painted fabric of the animated banner set (engine/valley-motion.mjs). Each
// hanging banner or pennant belongs to the structure or ground that flies it,
// found by the fabric's own anchor. `wall` banners hang on masonry and can be
// painted out when lost; the others hang on poles or brackets that stay.
export const bannerOwners={
  kingdom:{flags:['keep.tower','keep.tower','keep.turret','keep.curtain','lists.rail','lists.rail','lists.gallery','lists.gallery','lists.gallery','lists.gallery'],
    banners:['keep.tower','lists.rail','lists.rail','lists.gallery','lists.gallery','valley.crossing']},
  tournament:{banners:['lists.fence','lists.approach','lists.rail','lists.rail','lists.rail','lists.rail','lists.gallery','lists.gallery'],
    flags:'keep.turret'},
  panorama:{flags:['keep.turret','keep.turret','keep.tower','lists.gallery'],banners:['lists.gallery']}
}
export const wallBanners={kingdom:[0,5],tournament:[],panorama:[]}

// Flat extent of one structure in a view, in plate pixels, with a margin.
export function bounds(parts,margin=6){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
  for(const {points} of parts)for(const [x,y] of points){
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)
  }
  return [Math.floor(x0-margin),Math.floor(y0-margin),Math.ceil(x1-x0+2*margin),Math.ceil(y1-y0+2*margin)]
}
