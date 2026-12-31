// Every number that decides how the game feels in the hand, in one place, so that a try on a real phone ends in changing numbers here and nowhere else.
// No game imports. Metres, seconds, radians; "ring" is the radius of the left thumb's ring (about 54 points on an iPhone), "point" is a point of the screen.
export const FEEL={
  /* the left thumb: nothing under dead, a full walk at full, softer at the start by bend; running begins past runIn and goes on till the thumb is back inside runOut;
     the ring follows a thumb farther out than trail, so that turning back is quick; a push this near to straight up is straight, and by veer it counts in full;
     pulled right down past the ring for back seconds: you turn round and run */
  stick:{dead:.15,full:.80,bend:1.25,runIn:1.02,runOut:.90,trail:1.28,straight:.09,veer:.30,back:.34,turn:9},
  /* the right thumb: radians a point at a crawl and at a flick, and the speeds (points a second) these are at; up and down is slower; a thumb on a button turns nothing till it has gone slop points */
  look:{slow:.0044,fast:.0142,from:90,to:1500,up:.78,slop:9,slopCan:4},
  /* legs: what they give from a standstill (m/s2) and how much less for each m/s you are going */
  legs:{push:10.5,fade:1.15},
  /* help for thumbs and gamepads. face: how fast you are kept square to the man who is at you (0 none), how near he has to be, and how long after you last looked round yourself;
     wall: how far to the side of you a wall may be when you press Heart, and how fast you are turned to it */
  help:{face:5.2,most:3.6,near:4.4,wait:.45,wall:1.25,wallTurn:7},
  /* the bike. push: the hardest he can push off (m/s2), power: how much more the legs give at a standstill than at a cruise; bend: the thumb's push to the side is softened by this; scrub: what a hard turn takes off your speed (m/s2) above slow m/s;
     off: how squarely you have to meet a wall to come off (m/s straight into it); slower than that you glance off and roll on: glance is how fast the bike turns along what it met (rad/s), keep what the squarest hit leaves of your speed; lie, lieMore: how long you lie there, and more with the speed;
     kerb: over the bars from this speed, kerbKeep: what a kerb met square leaves you of your speed; pick: how near a fallen bike has to be to get straight on;
     see, round, grab: what is in the way is seen so many seconds ahead; he goes round it this fast (rad/s), and with no way round he brakes by himself this hard (m/s2); soft, softCost: the first falls of a new save, and what part of the price they cost */
  bike:{push:3.6,power:4.5,bend:1.2,scrub:4.2,slow:4.2,off:6.4,lie:1.35,lieMore:.06,kerb:10.6,kerbKeep:.85,pick:5.5,see:.75,round:1.5,glance:4.5,keep:.55,grab:8,soft:3,softCost:.4},
  /* the scrap. jab: what a quick punch takes off him (and up to so much more), every: seconds between two, cost: puff; big: the one that ends a run at an open man; load: held this long the punch is wound up,
     ready after so much more, and goes by itself after so much; loadHit, loadCost: what it does and costs.
     loadAgain: hit while you wind it up, it begins again after this long;
     wind: how long his fist is back before it comes (his kind makes it longer or shorter, never under windMin); set: after this long a jab does not stop him any more;
     red: the ring goes red when this much is left, and a guard put up inside it catches him cold (again: not if you were blocking a moment ago); safe: how long a step keeps you out of it;
     gap: never two blows closer together than this; turn: whoever has his turn and has not drawn his fist back by then loses it to the next man; crowd: from so many on two of them may come at once; wait: how far off the others stand; sight: farther round than this he is out of your sight, and comes round to the front first,
     unless you have had your back to him for behind seconds; notice: how fast they follow the way you are facing;
     boss: the same breath for the two big ones, so much shorter each time he loses a third of himself, and so much longer when it is your second go at him;
     cover: after this many quick punches in a row he covers up, so often, for so long, and comes back at you this quickly; breath: between two swings of his, and up to so much more; openStep, openCounter, openMiss, openShove, openWall: how long he is wide open after each;
     plant: a shove works on the same man once in so long; shoveBack, shoveMiss: how long you are out of it when he was ready for it, and when there was nobody there;
     stop: how long the picture hangs on a jab, a big one, the last one */
  fight:{jab:9.5,jabMore:3,every:.33,cost:8,big:22,load:.26,loadT:.40,loadMax:1.2,loadHit:27,loadCost:18,loadAgain:.25,
    wind:.95,windMin:.72,windFirst:1.15,set:.18,red:.48,again:.45,safe:.45,gap:.95,crowd:4,boss:1.9,bossRage:.42,bossMore:1,bossEase:.8,turn:2.3,wait:3.4,sight:.88,behind:2.2,notice:1.5,cover:2,coverOften:.85,coverT:.8,back:.62,breath:.85,breathMore:.95,
    openStep:1.35,openCounter:1.5,openMiss:.75,openShove:1.15,shoveCost:22,plant:4,shoveBack:.34,shoveMiss:.4,openWall:1.8,stop:[.05,.12,.17]},
  /* a chase: how long he can run before he has to stop and get his breath (his kind makes it longer or shorter), how long he stands there, and how far off you have to be then for him to let it go */
  chase:{lungs:8,rest:2.8,lose:17},
  /* the polis. pace: how fast they run; after tire seconds of it they slow down, over so many more, to least; second: how much slower the other one is;
     tugs: taps to pull free the first time, and tugMore for each time after that; weaker: how much less each tap helps each time; free: how long before they can take hold again */
  polis:{pace:4.6,tire:12,over:28,least:3.6,second:.3,tugs:6,tugMore:2,weaker:.5,free:2.8},
};
