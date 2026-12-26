// Every number that decides how the game feels in the hand, in one place, so that a try on a real phone ends in changing numbers here and nowhere else.
// No game imports. Metres, seconds, radians; "ring" is the radius of the left thumb's ring (about 54 points on an iPhone), "point" is a point of the screen.
export const FEEL={
  /* the left thumb: nothing under dead, a full walk at full, softer at the start by bend; running begins past runIn and goes on till the thumb is back inside runOut;
     the ring follows a thumb farther out than trail, so that turning back is quick; a push this near to straight up is straight, and by veer it counts in full;
     pulled right down past the ring for back seconds: you turn round and run */
  stick:{dead:.15,full:.80,bend:1.25,runIn:1.02,runOut:.84,trail:1.28,straight:.09,veer:.30,back:.34,turn:9},
  /* the right thumb: radians a point at a crawl and at a flick, and the speeds (points a second) these are at; up and down is slower; a thumb on a button turns nothing till it has gone slop points */
  look:{slow:.0044,fast:.0142,from:90,to:1500,up:.78,slop:9,slopCan:4},
  /* legs: what they give from a standstill (m/s2) and how much less for each m/s you are going */
  legs:{push:10.5,fade:1.15},
  /* help for thumbs and gamepads. face: how fast you are kept square to the man who is at you (0 none), how near he has to be, and how long after you last looked round yourself;
     wall: how far to the side of you a wall may be when you press Heart, and how fast you are turned to it */
  help:{face:5.2,most:3.6,near:4.4,wait:.45,wall:1.25,wallTurn:7},
  /* the bike. bend: the thumb's push to the side is softened by this; scrub: what a hard turn takes off your speed (m/s2) above slow m/s;
     off: how squarely you have to meet a wall to come off (m/s straight into it); graze: slower than that you scrape along; lie, lieMore: how long you lie there, and more with the speed;
     kerb: over the bars from this speed, kerbKeep: what a kerb met square leaves you of your speed; pick: how near a fallen bike has to be to get straight on */
  bike:{bend:1.35,scrub:4.2,slow:4.2,off:6.4,lie:1.35,lieMore:.06,kerb:10.6,kerbKeep:.74,pick:5.5},
};
