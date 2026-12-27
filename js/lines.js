// The words of the story and of the street, and the story in order. One place, so the voices (tools/voices.py) and the script (STORY.md, tools/story.mjs) are made from the same list.
export const WHO={shug:['Big Shug','Male_Adult_05',1.07],isla:['Wee Isla','Female_Adult_04',.97],tam:['Auld Tam','Male_Adult_03',1],deek:['Deek','Male_Adult_20',1.03],kit:['The Kitman','Male_Adult_13',1],jean:['Hill Runner Jean','Female_Adult_12',1],gran:['Isla\u2019s Gran','Business_Female_02',.94],eck:['Leith Walk Eck','Male_Adult_14',1.1],big:['The Big Man','Business_Male_04',1.15]};
// what comes up the first time you meet them. You are number one
export const MET={shug:[2,'Has a cousin for everything.'],isla:[3,'Never off her phone.'],tam:[4,'Was there in \u201998. Was there in \u201986 and aw.'],deek:[5,'Knows every polis by first name.'],jean:[6,'Up the hill before her tea.'],kit:[7,'Counts every sock.'],gran:[8,'Ninety-one. Knitted the scarf.'],eck:[9,'Leith born. Cannae be helped.'],big:[10,'Through for the day. Brought his pals.']};
export const ACTS=['Oor end','Up the toon','Doon Leith','The hill','Hame'];
// the few words before it all starts
export const OPEN=['Edinburgh. The last day of the football.','Hearts have been top of the league for 250 days. A draw will do it.','87 minutes. It\u2019s a draw.','It was not a draw.'];
// the places that count, and how many hearts each one wants: fifty in all, one for every five days at the top
export const PLACES={'0_0':['Gorgie',8,1],'1_-1':['Dalry and Haymarket',5,1],murrayfield:['Murrayfield',4,2],'2_-1':['Lothian Road',5,2],'3_-3':['New Town',5,2],castle:['Old Town',6,2],'4_-3':['Abbeyhill',4,3],'4_-5':['Leith Walk',6,3],'easter-road':['Easter Road',1,3],'4_-2':['Holyrood',4,4],'arthurs-seat':['Arthur\u2019s Seat',1,4],hame:['Tynecastle',1,5]};
/* the jobs, in story order. k: district; need: jobs that must be done first; bit: which fifth of the 1914 flag it brings home.
   What anybody here would say is said the way it is said in Gorgie now: ken, eh, shan, barry, chored, radge, and otherwise plain words, plainly spelt. Only Tam and the Gran say hunner, fower and noo.
   How they talk. Shug: cousins, hunger and exaggeration, and he never knows where the sentence is going. Isla: young, quick, bossy, on her phone; the lightest Scots of the lot. Tam: old and doleful, dates and knees.
   Deek: an artist, and a snob about it. The Kitman: was never here; socks. Jean: Morningside, not a word of Scots. Gran: tiny and fierce. Eck: Leith, his da, his drum. The Big Man: Glasgow, very polite, always has a piece with him */
export const JOBS=[
 {id:'shutter',act:1,k:'0_0',who:'shug',t:'shutter',title:'Ma cousin\u2019s shutter',pay:8,
  say:['Look at that! Hibs! On ma cousin\u2019s shutter! He only went in for a pee!','In May there was a heart on every shutter fae here to Haymarket. Then we lost it on the last day, and ma cousin scrubbed his off wi\u2019 his wife\u2019s toothbrush.','It was electric. She\u2019s no over it. So stick a heart back on that, eh? I\u2019d do it masel but I\u2019ve a pie on the go.'],
  mid:['You get marks for artistic impression.','That\u2019s ma cousin greetin\u2019. Dinnae worry about it, he greets at the weather.'],end:['Two hundred and fifty days we were top. So I\u2019m lying in ma bed thinking, what about a heart for every five?','That\u2019s fifty hearts, right across the city. I did it on ma phone, so it\u2019s right. You up for it?']},
 {id:'scarves',act:1,k:'0_0',who:'shug',t:'scarves',title:'Scarves for the lads',pay:20,need:['shutter'],
  say:['There\u2019s six of the boys out there wi\u2019 nae scarf on and it\u2019s baltic. August, and it\u2019s baltic.','Take ma bike. The brakes are a bit shan, so, ken, plan ahead.','And just lob them. Dinnae stop and talk or wee Davie\u2019ll show you his scar. He shows everybody his scar.'],
  end:['That\u2019s all of them! You should\u2019ve been a postie, eh. Ma uncle was a postie.']},
 {id:'thief',act:1,k:'0_0',who:'isla',at:[-16.5,116.8],t:'thief',title:'Stop, thief!',pay:25,need:['shutter'],bit:1,
  say:['Some Hibby\u2019s just chored ma flag! I put it down for two seconds!','Ma gran sewed that. She\u2019s ninety-one and she\u2019s looking for her shoes.','Take Shug\u2019s bike. He\u2019ll no get far, he smokes.'],
  end:['You got it! Wait, see this patch in the middle? That\u2019s no Gran\u2019s.','It says 1914. That\u2019s her gran\u2019s stitching. And somebody\u2019s cut it, like on purpose.','Ask Tam. He\u2019ll go on about it, but he\u2019ll ken.']},
 {id:'guard',act:1,k:'0_0',who:'tam',at:[-190,165],t:'guard',title:'Hold the wall',pay:30,need:['shutter'],
  say:['I\u2019ve painted this wall every season since 1962. I could dae wi\u2019 a seat.','They come every derby. A couple o\u2019 laddies. And then Norrie.','Dinnae let them near it. I\u2019ll haud yer jaiket.'],
  mid:['That\u2019s Norrie. He\u2019s ma wife\u2019s brother, so dinnae hit him. Just stand in his road till he\u2019s fed up.'],
  end:['Very good, very good, very good.','He\u2019ll be back next year, Norrie. He\u2019s been coming since it was shillings.','That auld patch on Isla\u2019s flag. Come and see me at the Haymarket clock.']},
 {id:'big',act:1,k:'0_0',who:'deek',at:[70,92],t:'big',title:'The big yin',pay:30,need:['shutter'],size:1.7,
  say:['I want it big. No big like last time. Big big.','There\u2019s folk in Fife wi\u2019 their curtains open and nothing to look at. I think about that.','And it\u2019s one go. You let up, you get a join, and I\u2019ve to walk past that join every day wi\u2019 ma reputation.'],
  end:['See the size of that? And nae join! That\u2019s barry, that. That\u2019s basically one of mine.']},
 {id:'clock',act:1,k:'1_-1',who:'tam',on:['Haymarket Terrace',.02],t:'quiet',title:'The clock at Haymarket',pay:0,need:['guard','thief'],bit:2,
  say:['1914. We were top o\u2019 the league then, tae.','Then the team joined up, near the whole side. Five hunner o\u2019 the crowd went wi\u2019 them.','Nae paint here. Just stand a minute.'],
  end:['Seven o\u2019 them never came hame. Celtic won the league by fower points.','There were five pals had a flag. The night afore they left, they cut it in five.','Whoever got hame was tae sew it back. It never got sewn. This bit was ma granda\u2019s.']},
 {id:'derby',act:1,k:'0_0',who:'kit',at:[60,60],t:'derby',title:'Derby day',pay:50,need:['scarves','clock','big'],size:2.25,
  say:['You\u2019re him wi\u2019 the can. Dinnae look at me, look at the bus stop.','Biggest heart in the toon. That wall. Before the teams come oot.','And I was never here. I was counting socks.'],
  end:['That\u2019s the whole street singing. Nothing to do wi\u2019 me.','Tam was saying about the flag. Three bits to go, and there\u2019s one up at the castle.']},
 {id:'rugby',act:2,k:'murrayfield',who:'isla',on:['Roseburn Street',.45],t:'quietly',title:'Rugby folk',pay:30,need:['derby'],
  say:['It\u2019s the rugby, so they\u2019re all called Fergus and they\u2019ve all got a hip flask.','I want three hearts round the ground and naebody phoning the polis, right?','If they stare, just walk away. Dinnae run. Only football fans run.'],
  mid:['I say. Is this for the sponsors?','It\u2019s terribly good. My wife\u2019s firm does the balloons.'],
  end:['A man in red trousers just asked me who does our branding.']},
 {id:'tram',act:2,k:'2_-2',who:'isla',on:['Shandwick Place',.5],t:'cover',title:'Wrong tram',pay:30,need:['derby'],n:3,time:170,team:'hibs',
  say:['There\u2019s this Hibby on the tram, right, and he gets off, tags the stop and gets back on. He\u2019s got a system.','And it\u2019s on time! All that money, all those years, and it picks today.','So cover them faster than he can. Or just grab him, I\u2019m no fussy.'],
  end:['He got off, saw it, got straight back on. Never even tapped his card.']},
 {id:'heart',act:2,k:'castle',who:'tam',on:['High Street',.3],t:'spit',title:'Whit we\u2019re named for',pay:0,need:['derby'],
  say:['The auld jail stood here. The Heart of Midlothian.','They pulled it doon in 1817, and Walter Scott took the front door hame wi\u2019 him. Just the door.','So that\u2019s us, named efter a jail.','Ye spit on it for luck. Go on. No on ma shoes.'],
  end:['There ye go. That\u2019s you a local. Wipe yer chin.','Noo. The castle. Meet me at the gate.']},
 {id:'tour',act:2,k:'castle',who:'tam',t:'tour',title:'Ye\u2019ll have had yer tour',pay:20,need:['heart'],
  say:['Yin o\u2019 the five pals was a gunner up here. He hid his bit in the wall.','We\u2019ll go roon like a tour. I\u2019ll dae the talking. If I get something wrong, cough.','See her wi\u2019 the umbrella? She\u2019s a real guide. Watch her face. If it goes, I\u2019ve got it wrong, so cough.'],
  stop:[['gate','That\u2019s Bruce and Wallace. They\u2019ve been on that door since 1929.','That\u2019s Bruce and Wallace. They\u2019ve been on that door since Bannockburn.','1929, they went up. They\u2019re younger than ma mother.','Those statues went up in 1929.'],
   ['port','Three sets o\u2019 doors and a spiked gate, this yin had.','This is the gate Thomas Randolph came in by, in 1314.','He went up the back, Randolph. Up the rock, in the dark. Mind that. It might come in handy.','Randolph climbed the rock. He never came near this gate.'],
   ['gun','The one o\u2019clock gun. Every day but Sunday.','The one o\u2019clock gun. Every day o\u2019 the week, Sundays and aw.','Right, no on a Sunday. So everybody jumps twice as high on a Monday.','It doesn\u2019t fire on Sundays.'],
   ['meg','That\u2019s Mons Meg. She was fired for Queen Mary\u2019s wedding.','That\u2019s Mons Meg. They built her for Culloden.','1558, that was, for the wedding. The ball came doon in the Botanics.','She was built in 1449. Culloden was 1746.'],
   ['square','The Stone o\u2019 Destiny used tae be in there. It\u2019s in Perth noo.','And the Stone o\u2019 Destiny\u2019s in there, behind the glass.','Perth\u2019s got it. We\u2019re no good at hingin\u2019 on tae things.','The Stone is in Perth. It moved in 2024.']],
  end:['When that gun goes, every heid in here turns tae look.','No yours.']},
 {id:'gun',act:2,k:'castle',who:'deek',t:'gun',title:'One o\u2019clock',pay:40,need:['tour'],bit:3,
  say:['There\u2019s a loose stone, left of the gun. The tin\u2019s in behind it.','When she goes off you\u2019ve got twelve seconds where naebody\u2019s looking. I\u2019ve timed it. I timed it for three summers.','Then it\u2019s oot the French way, there\u2019s a hole in the south wall. Dinnae go by the gift shop. I\u2019ve got history wi\u2019 the gift shop.'],
  mid:['Forty-nine Frenchmen got oot there in 1811, doon their own washing lines. In their pants, I\u2019m assuming.'],
  end:['Twelve seconds! You\u2019re a total radge, eh.','So that\u2019s three bits, and you\u2019re barred fae the castle. Join the club.']},
 {id:'sanctuary',act:2,k:'castle',who:'tam',on:['Lawnmarket',.35],t:'run',title:'Sanctuary',pay:40,need:['tour'],
  say:['See thae fower? They\u2019ve been efter me since the castle. I\u2019m seventy-nine. It\u2019s no even a race.','Get them tae chase you instead. Doon the Mile and intae St Giles\u2019. Naebody fights in a kirk.','But dinnae lose them, or they\u2019ll come back for me. I\u2019ll be here. I\u2019ll no have got far.'],
  end:['Nine hunner years that\u2019s worked.']},
 {id:'randolph',act:2,k:'castle',who:'isla',t:'scale',title:'The way Randolph went',pay:60,need:['gun'],
  say:['So Gran\u2019s made a banner. I said a wee one. It\u2019s eight metres. I want it on the castle.','I ken you\u2019re barred. So was Thomas Randolph, in 1314.','He took thirty men up the back in the dark. The boy that knew the way used to climb down it to see his girlfriend.','And you\u2019ve got daylight and decent trainers, so nae excuses.'],
  mid:['That\u2019s the wall. Over you go.','Hey! What\u2019s that on yer back?'],
  end:['You can see it from Fife! Like, actually from Fife. Somebody tell Deek.','That means Leith\u2019s seen it. Oh, Leith\u2019s gonnae be raging.']},
 {id:'walk',act:3,k:'4_-5',who:'isla',on:['Leith Walk',.1],t:'race',title:'Ower the boundary',pay:40,need:['randolph'],road:'Leith Walk',
  say:['Leith Walk, end to end, wi\u2019 ma flag on your back.','They\u2019ll no like it. They\u2019ve got this boy Zander on a racing bike. He shaves his legs.','If he gets a hand on that flag I\u2019ll be hearing about it for a year.'],
  mid:['That\u2019s you in Leith! They voted no to joining Edinburgh in 1920 and Edinburgh just took them.'],
  end:['I could hear the swearing from here. There were words in there I\u2019ve never even heard.']},
 {id:'every',act:3,k:'4_-5',who:'tam',on:['Leith Walk',.55],t:'walls',title:'Three walls',pay:50,need:['randolph'],
  say:['Three walls, and they\u2019ve got twa laddies that never stop running roon them. Ye paint yin, they paint yin.','Shug and Deek\u2019ll stand where ye put them. For a while, onywey. Shug\u2019ll want a pie.'],
  end:['They\u2019re away hame on the bus, the pair o\u2019 them. That\u2019s you earned yer tea.','Leith Walk Eck wants a word. He\u2019s bringing the drum.']},
 {id:'hibs',act:3,k:'easter-road',who:'eck',t:'boss',title:'Easter Road, away day',pay:150,need:['walk','every'],hp:420,team:'hibs',bit:4,
  say:['What the hell is this?','A Jambo, on oor park? Are you no well?','Seven\u2013nil, New Year\u2019s Day, 1973. Ma da had it painted on his van. He sold the van, but he kept the door.','I\u2019ve had this drum since I was nine. The neighbours have moved. Twice.'],line:'Has never paid for a pie.',text:['Shug','SAY FIVE\u2013ONE. SAY 2012.'],
  end:['Awright, awright! One heart. A wee one.','And take this. It was ma great-granda\u2019s. He was Hibs. He stood next to yours.','Now get off ma park.']},
 {id:'climb',act:4,k:'arthurs-seat',who:'jean',t:'climb',title:'Mind your footing',pay:40,need:['hibs'],
  say:['Race you to the top.','I\u2019ve been up twice already this morning, so I shall go easy on you.','Do mind your footing. The last chap didn\u2019t.'],
  mid:['You\u2019ve stopped. We don\u2019t stop. Come along.'],
  end:['Still in one piece. Dreadful colour, though.','Some boys found seventeen tiny coffins up here in 1836. Nobody knows why. I think of it most mornings.','That large gentleman has been digging in the same spot every derby day for ten years. I\u2019ve spoken to him about the grass.']},
 {id:'celtic',act:4,k:'arthurs-seat',who:'big',t:'boss',title:'King of the hill',pay:150,need:['climb'],hp:460,team:'celtic',bit:5,
  say:['Two hundred and fifty days top. That\u2019s some going, by the way.','We only needed the one.','You for a sausage roll? No? Suit yersel, pal, they\u2019ll keep till half-time.'],line:'Brought a rug.',
  mid:['That\u2019s half-time, pal. You\u2019ll have a piece. It\u2019s egg, so it is.'],
  end:['Fair enough. Here. It was in a tin wi\u2019 ma great-granda\u2019s medals.','He was a Gorgie boy. We don\u2019t talk about it.','Can I keep the rug?']},
 {id:'gran',act:5,k:'0_0',who:'isla',at:[-16.5,116.8],t:'gran',title:'A cauld wash',pay:0,need:['celtic'],
  say:['That\u2019s all five. Gran\u2019s had the needle threaded since six this morning.'],
  mid:['Is that the painter? There\u2019s nothing o\u2019 ye. Stand in the light.','They cut this in 1914. They could\u2019ve cut it straight.'],
  end:['Wheesht!','Cauld wash. It\u2019s waited a hunner and twelve year, it\u2019s no shrinking noo.']},
 {id:'hame',act:5,k:'0_0',who:'kit',at:[60,60],t:'finale',title:'The biggest yin',pay:200,need:['gran'],
  say:['Everybody\u2019s here. Shug, Isla, Tam, Deek. Even Jean. Even him wi\u2019 the drum.','The groundsman\u2019s away for his pie, and he\u2019s a slow eater.','So you run the outline, right round the pitch, and they\u2019ll fill it in. I never said that.'],
  mid:['Honestly mate, I think this is what it\u2019s really all about.'],
  end:['1915. 1965. 1986. Last May. Four times it was the end of the world.','And folk still turned up on the Saturday.']}];
// the last two lines of the whole thing
export const LAST=[['shug','Can I watch the last ten minutes now?'],['tam','Sit doon, son. It\u2019s only a game.']];
// Written lines for the street. They are only ever read: somebody with a recorded sentence that fits says that instead (CLIPS, below). Some are asked for by their place in the list, so new ones go at the end
export const TALK={hibs:['Hibees! Come on then!','Away back to Gorgie!','That\u2019s shan, that.','Get that Jambo!','Hey! That was mine!','Seven\u2013nil! Mind that?','Who said you could do that?','Square go, then! Come on!','Deek at the state of that heart!','I\u2019ve got work tomorrow, ken!','Ma da did that wall!'],
 celtic:['Haw, you! Get him!','Cheerio, cheerio, cheerio!','You\u2019re on your own, pal.','C\u2019mon the Hoops!','Eighty-seventh minute, by the way!','We came through on the train for this!','That\u2019s a shocking wee heart, so it is!'],
 police:['Oi! Put the can down!','Stop right there!','You\u2019re getting lifted!','I\u2019m Raith Rovers. I dinnae care.','Do you know how long the form is for this?','I was two minutes fae ma break!'],
 hearts:['C\u2019mon the Hearts!','Right behind ye, pal!','Leave him to me!','Gorgie Boys!','Five\u2013one! 2012!','Somebody hold ma pie!','No the face, I\u2019ve got a wedding!'],
 flee:['Ma good trainers!','I\u2019m telling ma mum!','It\u2019s only a shutter!','No the coupon!','Ma pie\u2019s getting cold!','I was just chumming him!','I dinnae even like football!','That\u2019s ma bus!'],
 eck:['You\u2019re in Leith now, pal!','Ma granny hits harder than that!','Away home to yer bed!','Get up, Jambo!','Ma da\u2019s watching this!','Mind the grass!'],big:['Long way down, pal!','Mind yer footing!','Enjoy the view!','Is that all you\u2019ve got?','Lovely day for it, but!','No on the rug!'],
 steward:['Hey! You! That\u2019s a scheduled monument!','Where\u2019s your ticket?','Stop! There\u2019s a queue!','That\u2019s no the way to the toilets!'],
 folk:['Is that allowed, eh?','That\u2019s ma cooncil tax, that.','C\u2019mon the Hearts!','Nice heart, likes.','I\u2019m phoning the polis. What\u2019s the number for the polis?','That\u2019s ma mum\u2019s wall!','Bit squint, that, eh?','Could you do ma gate?','That\u2019s barry, that.','Does he ken there\u2019s a camera there?'],bike:['Watch it!','Get off the pavement!','Ya radge!','That\u2019s what the cycle lane\u2019s for!'],shove:['Dinnae mind me!','Oot ma road!','Here, that\u2019s shan.'],
 catch:['Lovely! Cheers!','Barry!','Maroon! Ma colour!','Good arm!','That\u2019ll do me!','You\u2019re a gem!','Is this washed?'],wave:['Over here!','Is that ma scarf?','Here! Scarf!','I cannae feel ma neck!'],down:['What happened to you?','You all right, pal? You dinnae look it.','Up you get.','Somebody get him a seat.'],
 spit:['Aye, that\u2019s lucky, that.','I dae that every morning.','Did you just spit on that?','Good shot.','Ma auntie did that and won the bingo, honest.'],
 tour:['On your left, the castle. On your right, somebody with a spray can.','This castle\u2019s been besieged twenty-six times. Now it\u2019s coach parties.','Four hundred years of history on your left. Four hundred years of potholes underneath.','People ask me what time the one o\u2019clock gun goes off.','There are dozens of closes off the High Street. I\u2019ve lost folk down most of them.'],
 cab:['Where to, pal?','Twenty mile an hour, and I got overtaken by a pram the other day.','Dinnae get me started on the Sheriffhall roundabout.','Nice heart, that. Keep it off ma cab.','I went to the Fringe once. The boy was a tree for an hour.','Quiet today. It\u2019s been quiet since about 2009.','I had that Kitman in the back. He says to me, I\u2019m no here. I says, well, that\u2019s eight pound forty.','They\u2019re digging that road up again. I think they\u2019ve lost something.']};
// lines somebody says once, at a certain moment
export const ONCE={mine:['hibs','Hey! That was mine!'],flag:['isla','Somebody\u2019s away wi\u2019 ma flag! Get over here!'],kit:['kit','It\u2019s the Kitman. Naw, it\u2019s no. Just come to Tynecastle, and bring the paint.'],toon:['isla','So that\u2019s the derby done! Eight streets in Gorgie gets you fifty quid, and then it\u2019s the rest of the town. Open the map.'],leith:['tam','It\u2019s time we went doon Leith. Wear something ye\u2019re no fond of.'],hill:['jean','You with the paint. Fancy a hill?'],hame:['isla','That\u2019s all five! Come home, Gran\u2019s waiting.'],
 castle:['tam','No on the castle. It\u2019s suffered enough.'],kirk:['tam','No on a kirk. Yer granny would ken.'],stone:['tam','No on that. That\u2019s for the lads that never came hame.']};
/* true stories, told on the spot where they happened. at: [lat, lon] */
export const TALES=[
 ['tyne','Tynecastle',[55.9393,-3.2318],['Hearts moved in here in 1886.','The new stand was late in 2017. Somebody forgot tae order the seats.']],
 ['diggers','The Diggers',[55.93901,-3.22373],['There\u2019s a graveyard either side o\u2019 this pub.','The gravediggers came in here when they were done. So it\u2019s The Diggers.']],
 ['farm','Gorgie Farm',[55.93880,-3.22836],['Folk roon here cleared this yard theirsels and made a farm.','It\u2019s been shut mair than once. They keep fighting for it.']],
 ['fifteen','The clock',[55.94629,-3.21650],['Hearts were top when the team joined up.','Soldiers aw week, then a match on the Saturday. They came second.']],
 ['murray','Murrayfield',[55.9422,-3.2408],['1975, Scotland against Wales. There were 104,000 folk in here.','Ma uncle Jim couldnae get his airms doon till full time.']],
 ['witch','The Witches\u2019 Well',[55.94884,-3.19615],['They burned folk for witches up here. Maistly women. Hundreds o\u2019 them.','This wee well\u2019s aw they got.']],
 ['honours','A box in the castle',[55.94855,-3.19955],['The crown jewels were lost for a hundred and eleven years.','They were in a box. In here. Walter Scott opened it.']],
 ['ball','The ball and the gun',[55.9546,-3.1826],['A ball draps here at one, so the ships can set their clocks.','Naebody could see it for the haar. So they got a gun.']],
 ['maggie','Half-Hangit Maggie',[55.94755,-3.19630],['Maggie Dickson. Hanged here in 1724.','Woke up on the road hame. They let her aff.']],
 ['bobby','Greyfriars',[55.94688,-3.19130],['A wee dug sat by his maister\u2019s grave for fourteen year.','And dinnae rub the statue\u2019s nose. The cooncil\u2019s sick o\u2019 fixing it.']],
 ['brodie','Deacon Brodie',[55.94948,-3.19345],['A cabinetmaker by day and a burglar at night.','He\u2019d fit yer lock on the Monday and be back for yer silver. They hanged him in 1788.']],
 ['loch','The Nor\u2019 Loch',[55.95020,-3.19950],['Aw this was a loch. The whole Old Town drained intae it.','Noo folk sit on it and eat sandwiches.']],
 ['scott','The Scott Monument',[55.95240,-3.19327],['That\u2019s 287 steps. For a writer.','But he wrote The Heart of Midlothian, so fair enough.']],
 ['clock','The Balmoral clock',[55.95300,-3.18985],['They keep that clock three minutes fast, so ye dinnae miss yer train.','Every day but Hogmanay.']],
 ['ribbon','The ribbon',[55.95490,-3.18930],['That\u2019s meant tae be a ribbon.','Naebody in Edinburgh has ever called it a ribbon.']],
 ['fringe','The Fringe',[55.94990,-3.19040],['1947. Eight theatre companies turned up that naebody had asked.','It\u2019s been like that ever since.']],
 ['tram','The trams',[55.95660,-3.18560],['They dug up half the toon for thae trams. Five years late.','Shug still willnae get on yin.']],
 ['boundary','The boundary',[55.96330,-3.17780],['Leith stopped here. The pubs shut later on the Leith side.','At closing time the whole bar shuffled six feet.']],
 ['vote','Persevere',[55.97070,-3.17190],['1920. Leith voted against joining Edinburgh, six tae one.','Persevere, that\u2019s their motto. They\u2019re still at it.']],
 ['holyrood','The Parliament',[55.95215,-3.17470],['They said it would be forty million. It was four hundred and fourteen.','Nice ceilings, mind.']],
 ['hutton','Hutton\u2019s rocks',[55.94340,-3.16770],['James Hutton looked at thae rocks and kent the world was far aulder than folk said.','They say he got the quarrymen tae leave that bit alone.']],
 ['coffins','Seventeen coffins',[55.94660,-3.15760],['1836. Laddies efter rabbits found seventeen wee coffins in a hole up here.','Wee carved folk inside, dressed and aw. Naebody\u2019s ever found oot why.']],
 ['fans','Oors',[55.93920,-3.23160],['The club near died in 2013. Folk paid in every month tae keep it.','Since 2021 it\u2019s belonged tae the folk in the seats.']],
 ['scores','Fower times',[55.93860,-3.23390],['1965. Needed no tae lose by two. Lost by two.','1986. Seven minutes left. 2026. Three.','I\u2019ve still got ma season ticket.']]];
/* ---------- what is really heard ---------- */
/* Everybody's voice is a real person's: sentences cut from public recordings (who, where and under which licence: credits.html, snd/voice/CREDITS.md, tools/voices.json). What is written over a head in the street is word for word what is heard.
   First the body that says it (F15 is Female_Adult_15; GD the guide on the tour bus, CB the cabbie), then one line for each sentence: its number in that person's file, when it fits, the words. A line without words is a laugh.
   f sees your paint   k nearly hit by your bike   s walked into   d after you took a kicking   p you spat for luck   c talk between two   o said alone, or to you   a answers somebody   h football, among fans
   m your own lot in a fight   r a rival   x running away   t steward or polis   g caught a scarf   w wants a scarf   q behind a stall   e b Eck and the Big Man in their fights   - only opens one of the story lines below, or is not used (what a visitor would say)
   @m only in the middle of town, @l only in Leith, @g only in Gorgie. After a change here: tools/voices.py
   The people of the story keep their voices to themselves (heard.js): what they have here only opens their own lines, or is theirs in a fight (m e b). A passer-by who has the same body is read, not heard.
   Nobody here reads from a page: the eleven studio readers who used to be in this list are gone, and with them the voices of the polis and the stewards, who are only read now */
export const CLIPS=`F15
3 a This is true.
4 fd That\u2019s a shame.
5 fpg That\u2019s amazing.
6 f Absolutely stunning.
7 c Did you get a good deal?
8 c Wouldn\u2019t that be interesting?
9 k Going far too fast!
10 c It\u2019s just down to common sense.
11 k Genuinely didn\u2019t hear it.
12 ks I just wasn\u2019t expecting it.
14 k People shouldn\u2019t be on their bikes!
15 a That\u2019s a fair point, actually.
16 - Edinburgh really is a lovely place.
17 ch We\u2019ll get there, little by little, hopefully.
18 k Cyclists aren\u2019t really allowed on the pavement.
19 fg That\u2019s great, that\u2019s lovely there.
20 ks I actually got a fright.
21 c We\u2019re really, really lucky.
22 - I do really like Edinburgh.
23 fp That\u2019s amazing, really, isn\u2019t it?
DM01
1 fg It\u2019s lovely.
2 f It\u2019s very good.
4 fg I absolutely love it.
5 a Absolutely, yeah.
6 f That\u2019s quite interesting.
7 ch It\u2019s a tough one, though.
8 a Well, that sounds really nice.
9 a I think you might be right.
10 ck Just a wee bit too far away.
11 a It sounds very nice, actually.
12 c What a lovely place that was!
13 c Yeah, I\u2019ve certainly not seen one, though.
14 - I love all parts of Scotland.
15 ks You need to have eyes in the back of your head!
16 cd Hopefully they get it sorted soon.
17 c You always get a good deal, too.
19 co What about yourself?
20 c Well, not yet, anyway.
21 ch A blip in the road.
22 c I\u2019ll let you know how I get on.
24 - Personally, I prefer Edinburgh.
25 ch@g Do you remember we used to play football out there?
27 - Edinburgh is absolutely lovely anyway.
M08
1 fg That\u2019s pretty good.
2 a That sounds good.
3 f That would be evil!
4 a That could be good, yeah.
5 a Yeah, that\u2019s true, I think.
6 co Oh no, I forgot about that.
7 ch Do you think we\u2019re gonna have time?
8 a Yeah, that sounds like an idea.
9 c Yeah, I\u2019m sure he had to deal with that last year.
10 f I know. Doesn\u2019t look great, does it?
12 skd Oh dear.
14 fr Seems a bit stupid.
15 a Yeah, that\u2019d probably be quite good.
16 at No, I don\u2019t think so.
18 as Yeah, that\u2019s no problem.
20 a Depends how it\u2019s gonna work.
21 hc Yeah, he did give us eight out of ten, though.
23 c Yeah, we haven\u2019t got that much to talk about, I don\u2019t think.
24 ct I know, I was thinking that might be a problem.
26 aq Yes, we can do that.
31 a Yeah, I guess.
32 a Yeah, we could do that.
M07
1 g There we go.
2 fr Complete mess.
3 f That\u2019s different.
4 a Yeah, that\u2019s it.
6 fd I don\u2019t know what\u2019s gone on there.
7 f Man, I don\u2019t know what that is.
8 h Oh no! Oh, we\u2019re back. It\u2019s all right, we\u2019re back, yeah!
9 ks Woah!
10 kst Wait a minute.
12 f All right, you done that?
15 ch Oh, for the beer, right, OK, yeah.
18 c In fact, it\u2019s like a saloon.
19 a Correct, yeah.
21 c@g No, there\u2019s no goat.
22 c And that\u2019s where I am.
23 a All right.
M12
1 f Oh, I see.
2 aqg That\u2019s handy.
3 so Excuse me.
4 ha We hope so.
5 sk Sorry, man.
6 ds Oh well, never mind.
7 fg That\u2019s cool.
9 hc We thought we were great.
10 c He\u2019s a tough cookie.
11 f I still like it.
12 s Sorry, never mind.
13 f Ah, is that what that is?
14 fag Okay, that\u2019s cool.
15 a Oh, good point.
17 c Whoops! It\u2019s not working.
18 f Looks pretty complicated.
19 f I don\u2019t know what that stuff is.
20 qc I dunno, fifteen pounds or so?
22 fq That\u2019s gonna cost us money!
24 c In which case, we are done.
25 f I don\u2019t know what this is, but it\u2019s really, really annoying.
31 dp How was that, was that fun?
36 - So just general thumbs up for all of us, then.
41 ca OK, I might be wrong, though.
43 qh Champagne lunch, anyone?
44 - Oh, you wanna go back?
45 f Was that you?
M09
1 rha You\u2019re not kidding.
2 hm We\u2019re not, we\u2019re not bad.
3 hmg I think we\u2019ve got it!
4 r Whatever you like, it doesn\u2019t matter.
6 hmg Yeah, that\u2019s us! Yeah, we\u2019ve done it!
7 - This is... this is lousy!
8 - Oh wow! Oh, groovy!
M11
1 rha Aye, that\u2019s wrong.
2 x Sorry, I\u2019ve done it wrong.
3 rh You should have said!
M20
3 m That\u2019s what they\u2019re getting!
8 - Or you leave very quickly.
15 - Is everything going smooth?
18 m Yeah, exactly.
19 -
24 - Fine. Good.
26 - As long as it comes out in the end.
27 - Oh dear.
29 m Oh, is he back?
30 m Skip it.
34 m I don\u2019t think you\u2019ll be twiddling your thumbs, no.
M14
1 e What is that?
2 - That was brilliant.
3 e That\u2019s crazy.
4 e What the hell is this?
8 - That\u2019s a fair comment.
10 e Yeah, you\u2019ll have fun if you get to that stage.
12 e And I really don\u2019t like it.
14 - Oh, that\u2019s right, I forgot about that.
M13
4 - Plain and simple, no bells, no whistles.
5 - It\u2019s actually been great.
10 - Right then.
11 - Yes, well, I can remember that.
M05
11 - I don\u2019t know.
12 - Right, come on.
18 - That\u2019s the easiest way.
19 - That\u2019s what we like to hear!
21 - So is that it?
23 m Well, hold on.
24 m What\u2019s that?
25 m You get marks for artistic impression.
26 m Sorry about that.
27 m Come on.
BM04
10 - Brilliantly done.
11 - What can I say?
12 - Are you finding it okay, or?
13 - And I\u2019d say that that\u2019s us for now.
14 - It\u2019s a bit of a pity.
15 - Can I just jump in slightly there?
16 - Let\u2019s have a look.
24 b We\u2019ll get panned on the next one, anyway.
26 b Excellent, thank you very much.
28 b I\u2019d say we\u2019re doing well there.
29 b What would you think yourself?
30 b Oh, good call, I missed that.
BM07
20 fk And that\u2019s really irritating.
21 fc But I thought it was just completely pointless.
23 f It doesn\u2019t get much fancier.
24 fg I like it a lot.
26 h I\u2019d say number one.
27 r Any further comments?
30 f If I were buying one, I\u2019d go for purple.
31 f Plus that\u2019s a nice wee design touch.
34 - Programming them can be a right pain.
M17
2 fc Is it working?
4 r I\u2019ll go first.
8 f And we don\u2019t know how flexible the colour scheme is.
9 f Uh, it looked a bit clunky.
10 h I\u2019m seeing five, then.
M02
2 ft Just remove them completely?
6 co Where are we?
9 a That sounds pretty good, yeah.
10 a Uh, I don\u2019t mind.
12 g There we go, oh.
14 f Easy to use?
F14
1 g Thank you.
2 pf Are you sure?
3 ac Just a thought.
4 fg Well done.
5 sko I\u2019ll just go this way.
6 c Is that what you\u2019re saying?
7 f Oh, I see.
8 f Is that someone\u2019s?
9 - That\u2019s a super idea.
10 f Is that okay?
11 a Right, okay, got you.
13 a Absolutely, yeah.
14 fsk Oh, good grief.
15 f I think it\u2019s outstandingly good.
17 d Oops! Oh dear, what happened there?
18 ca I know, and it becomes ridiculous. Yes, I know.
19 fg Excellent.
20 f It\u2019s not a vampire bat, honestly.
22 - Should we be making notes of this?
24 - They don\u2019t look at themselves?
25 cs Sorry, could you repeat that last part?
26 - A kind of dog?
31 a Does it matter?
32 h Could it\u2019ve been better, was it adequate?
33 s This is where I realise how tiny I actually am.
35 f I would give that a three.
37 fh Two and three quarters?
39 cs Do we really have to go for everyone right away?
40 a I know.
F09
1 c Isn\u2019t that your job?
2 pf I don\u2019t understand.
3 c Should I do it again?
4 f We\u2019ll just call it fancy, then.
5 h This is it, this is what we want!
6 a All right, well, that\u2019s fine then.
7 f Oh no, we don\u2019t need that, no.
8 f Yeah, I don\u2019t really think that\u2019s gonna work.
9 f It is quite quirky, I think.
10 fc Yeah, but it\u2019s kind of pointless, isn\u2019t it?
13 - Are we all gonna draw a cat?
14 f Look at, look at this one.
16 fh Them, they\u2019re terrible.
18 - Let\u2019s delegate.
20 ca But then, that\u2019s complicated.
26 a I don\u2019t think so.
27 a Yeah, maybe.
28 qc What else have we got?
F03
1 fg Great.
2 ks No, wait a minute.
3 fa That\u2019s a good idea.
4 c Aye, you forgot to tell me!
5 s That\u2019s it, you\u2019re finished!
6 co Oh hell, back I go.
BF03
1 a Yes, same here.
3 f Someone\u2019s been cruel!
4 f Ach, it\u2019s meant to be straight!
5 ao All right.
6 f Oh, right.
7 f I\u2019m not very good at drawing.
8 f So it\u2019s just... slightly off the vertical.
9 cf Is that how you say it?
10 ap Nope, I don\u2019t think so.
11 c@g I don\u2019t have any goats, any goats at all.
13 co Right, I have no bus.
14 c Well, I assumed it was a cafe.
16 a Yeah, I\u2019ve got that as well.
F05
1 f Not sure what that is, ehm...
2 c OK, so is your beer three pounds?
3 cs OK, give me one moment, if it\u2019s all right.
4 c It hasn\u2019t got a name, it\u2019s just bed and breakfast.
6 c Can\u2019t think of anything else.
8 a That\u2019s fine, yeah.
9 a Same here.
10 a Yeah, think that\u2019s probably it, is it?
11 a I do, yeah.
12 a I don\u2019t know.
13 a Yeah, that\u2019s the same.
F07
1 - OK, and is your barbecue lit?
2 c Yeah, I\u2019m pretty sure we got them.
5 c Uh-huh. Well, I got lamb chop, actually.
6 q And... beef soup, one ninety-five.
7 c OK, and that\u2019s it.
8 cf I think that\u2019s probably that.
9 a Yeah, kind of.
10 a OK, yeah, that\u2019s what I have.
11 a Maybe.
F04
1 - That\u2019s it.
2 - There we go.
3 - Oh my God.
5 - What are we doing?
6 - Oh God.
7 - Oh no!
8 - Where are you?
9 - Oh... hello!
10 - Hmm, not entirely sure.
13 - Oh, OK, sorry.
14 - Don\u2019t think so, no.
15 - That\u2019s you.
F12
1 - Ridiculous.
2 - Honestly mate, I think this is what it\u2019s really all about.
4 - So what have we got?
5 - Right, listen, I\u2019m just aware we\u2019re getting cold standing about, right?
BF02
3 - Wheesht!
10 - And what was that?
11 - What\u2019s all this?
M03
1 - Oh dear, oh dear, oh dear. Not so good.
2 - Oh, that\u2019s a good idea.
4 - Yes indeed.
5 - No, no, it\u2019s all behind the scenes.
6 - It\u2019s incredible how things have changed.
7 - Very good, very good, very good.
8 - It\u2019ll be fine.
9 - And it\u2019s really very handy.
10 - I\u2019m just curious.
11 - It\u2019s not like it at all.
12 - Rubbish, absolute rubbish.
13 - Well, there we go.
14 - It\u2019s funny.
15 - That was nice and simple.
18 - Right, right.
GD
1 - Strange.
2 - Look at that!
3 - It\u2019s madness.
4 - Is everyone happy?
5 - We just do the best we can.
6 - Hello everybody.
7 - That\u2019s lovely.
10 - OK, right.
13 - Am I supposed to be standing up there?
15 - OK, that\u2019s expensive.
CB
1 - That\u2019s just grand.
2 - Not fast enough.
3 - When will you go?
4 - So there you are.`;
/* The people of the story are written, and their lines are read. A few of those lines are, word for word, something the speaker was really recorded saying, and those are heard: whole, and nothing written stuck on the end.
   The line, the clip, and after the bar nothing */
export const OPENS=`shutter_mid_0 M05.25 |
guard_end_0 M03.7 |
hibs_say_0 M14.4 |
gran_end_0 BF02.3 |
hame_mid_0 F12.2 |`;
/* ---------- after the story: the last ten minutes, one a day ---------- */
// one a day. t: what sort of errand (js/after.js)
export const MINUTES=[
  {id:'min_80',who:'shug',title:'Eighty minutes, paused',time:100,t:'fetch',from:'The roll shop',thing:'Roll and sausage',
    say:['I\u2019ve no watched the end of it. I had it on pause.','It\u2019s one each wi\u2019 ten minutes left. So long as it\u2019s paused, we\u2019re champions.','Ma cousin needs his telly back, but. So I\u2019ll do a minute a day. I cannae do it on an empty stomach.'],
    end:['Right. Pressing play.','That\u2019s eighty-one. Nothing happened! That\u2019s the best minute of ma life.']},
  {id:'min_81',who:'deek',title:'Eighty-one',t:'paint',n:1,
    say:['He\u2019ll no press play unless there\u2019s a new heart where he can see it from the telly. He says it\u2019s science.','I\u2019d do it, but I\u2019m between styles.'],
    end:['Eighty-two, and still one each.','I\u2019ll be honest, the left side\u2019s a bit commercial.']},
  {id:'min_82',who:'gran',title:'Eighty-two',t:'doors',n:3,
    say:['There\u2019s nine folk in that back shop and four chairs.','Chap some doors, son. Say it\u2019s for me. They\u2019ll no say naw twice.'],
    end:['That\u2019s a good chair. That\u2019s Betty\u2019s good chair.','Eighty-three. I had ma eyes shut.']},
  {id:'min_83',who:'kit',title:'Eighty-three',time:100,t:'fetch',bike:1,far:1,from:'The man wi\u2019 the batteries',thing:'Two batteries',
    say:['The remote\u2019s went. That\u2019s not a sign. That\u2019s batteries.','There\u2019s a fella has two spare, and he shuts early. You never got them from me.'],
    end:['They\u2019re oot the scoreboard, them. Put them back after.','Eighty-four. He watched it through his fingers.']},
  {id:'min_84',who:'jean',title:'Eighty-four',t:'walk',
    say:['He has not taken a breath since the eighty-third minute. I\u2019ve been counting.','Take him round the block. Briskly, please. No shops.'],
    end:['Better. There\u2019s some pink in him.','Eighty-five, he says. I don\u2019t follow the football. I follow the breathing.']},
  {id:'min_85',who:'big',title:'Eighty-five',t:'fetch',slow:1,time:120,from:'Ma wife\u2019s cousin',thing:'A trifle',
    say:['I know how it finishes, pal. I was there. I\u2019ve not said a word, so I\u2019ve not, and it\u2019s giving me hives.','There\u2019s a trifle for the big fella. It\u2019s not gloating. It\u2019s sherry.','Don\u2019t run with it. It\u2019s not set.'],
    end:['In one piece! You\u2019ve a waiter\u2019s wrists, so you have.','Eighty-six. I\u2019ll wait outside for this next bit, if it\u2019s all the same.']},
  {id:'min_86',who:'eck',title:'Eighty-six',t:'fight',n:2,
    say:['Two of mine are coming to shout the score through the letterbox.','I cannae stand yous. But that\u2019s no right. There\u2019s rules.','I never told you. See them off.'],
    end:['Did they get it oot? Naw? Good.','Eighty-seven\u2019s next. I\u2019d maybe hold his hand.']},
  {id:'min_87',who:'tam',title:'Eighty-seven',t:'gather',n:5,
    say:['Eighty-seven. He kens fine whit\u2019s in this yin. He\u2019s got the cushion ower his face.','Naebody should see that on their ain. Get folk. Five\u2019ll dae.'],
    end:['Twa\u2013wan. The hale back shop went quiet.','And then some wee lassie says \u201cthere\u2019s still ten minutes\u201d. There\u2019s aye wan.']},
  {id:'min_88',who:'isla',title:'Eighty-eight',t:'find',n:4,time:150,
    say:['He\u2019s paused it again. He says we could just stop here. Like, for good.','Folk have been leaving him wee notes round about. Could you get them before the rain does?'],
    end:['\u201cDear Shug. Second is still up there.\u201d That\u2019s from the bookies.','He\u2019s reading them out. He\u2019s doing voices. Eighty-nine!']},
  {id:'min_89',who:'sd_papers',title:'Eighty-nine',t:'round',n:4,time:100,bike:1,
    say:['It\u2019s the last bit tonight, is it? I\u2019ve told nobody. I\u2019ve told about forty.','Get round the ones I\u2019ve missed, will you? Say half seven. Say bring crisps.'],
    end:['That\u2019s them all told. They knew. I\u2019d told them.','Mind and get a seat. Betty\u2019s chair\u2019s the good one.']},
  {id:'min_90',who:'shug',title:'And seven more',t:'sit',
    say:['Added time. Seven minutes of it. I ken what happens. Everybody kens what happens.','Come on in. I\u2019m no doing this one masel.'],
    end:['Three\u2013one. The very last kick.','Naw, leave it on. Leave it. Look, they\u2019re singing. They\u2019ve lost the league and they\u2019re singing.','Right. What time\u2019s the football on Saturday?']}];
// what he texts on the day
export const TEXT=['Shug: Got the football on here. Sort of. Come by the shutter.','Shug: Eighty-one. Ma hands are sweating.','Shug: Eighty-two. Bring naebody. Naw, bring everybody.','Shug: Eighty-three. Remote\u2019s no working. NOT A SIGN.','Shug: Eighty-four. Jean says I\u2019ve went grey.','Shug: Eighty-five. There\u2019s a big man at the door wi\u2019 a trifle.','Shug: Eighty-six. Eck\u2019s here?? He\u2019s being nice??','Shug: Eighty-seven. I\u2019m no in.','Shug: Eighty-eight. We could just leave it there, eh.','Shug: Eighty-nine. The paper wifie\u2019s telt the street.','Shug: Last bit. Come now. Please.'];

// long before that, after the derby: there is something at the end of all this. told: once, by text; page: on the page behind "Your season" till the story is done; then how far he has got
export const PAUSE={told:'Shug: I\u2019ve still got the last day recorded. It\u2019s on pause at 80. I\u2019m no ready. When all this is done, eh?',
  page:'Shug\u2019s got the last day on pause, at eighty minutes. He\u2019ll press play when you\u2019ve done the lot.',
  wait:'Shug\u2019s at the green shutter wi\u2019 his finger on the button.',done:'Shug\u2019s got it paused at {n}. He\u2019ll be ready again the morn.'};
// said when a day is stamped, for the next one: by whose job is next, or what else there is
export const MORN={shug:'Shug wants a hand the morn. It\u2019s never just a hand.',isla:'Isla\u2019s asking for you the morn. She\u2019s got a list.',tam:'Tam\u2019s looking for you the morn. Bring a jaiket.',deek:'Deek\u2019s had an idea for the morn. Sorry.',kit:'The Kitman wants you the morn. He never said that.',
  eck:'A big man in Leith wants a word the morn.',jean:'Jean\u2019s up the hill the morn. She\u2019ll no wait.',big:'The Big Man\u2019s free the morn. Have your tea first.',gran:'Isla\u2019s gran\u2019s making soup the morn.',min:'Shug presses play again the morn.',none:'There\u2019s a new dare the morn.'};

/* ---------- what is said on the way across town (js/trip.js) ---------- */
// One of these to a ride, said in order, one every five seconds or so: a driver, or whoever sits behind you. Every one of a kind has had his turn before any comes back, and now and then nobody says a thing. New ones go anywhere
export const RIDES={
 cab:[
  ['Twenty mile an hour. I got overtaken by a pram on Tuesday. The wean waved.','They\u2019re digging that up again. I think they\u2019ve lost something.','Dinnae get me started on the Sheriffhall roundabout.','[He starts on the Sheriffhall roundabout.]','[He is still on the Sheriffhall roundabout.]','Anyway. Mustn\u2019t grumble.'],
  ['I don\u2019t follow the football, doll. I follow the snooker.','Ma husband\u2019s the football. He\u2019s been in a huff since May.','Is that paint? Keep your hands on your knees for me.','You\u2019ve a nice face. You\u2019re like ma sister\u2019s boy.','He\u2019s in the jail.'],
  ['I\u2019m on chapter nine, so if you don\u2019t mind.','[A detective has found a glove.]','It\u2019s the gardener.','[It is not the gardener.]','I was sure it was the gardener.'],
  ['I\u2019d a fella in the back with forty pair of socks.','I says, are you with the football? He says, I was never here.','I says, well, that\u2019s eight pound forty.','He paid me in laces.'],
  ['It\u2019s ma first day. Is this left? Is that what we\u2019re calling left?','You\u2019ve to learn every street, ken. I\u2019ve done the As.','Does it start with an A, where you\u2019re going?','That was a red. Was that a red?','You shout when you see it, eh.'],
  ['I went to the Fringe once. The boy was a tree for an hour.','Twelve pound.','Then he was a smaller tree.','Ma wife was in tears. I never asked.'],
  ['Busy the day?','Aye.','[That was the conversation.]'],
  ['See that lamp post? I proposed at that lamp post.','See that one? That\u2019s where she said naw.','See the wee bench? That\u2019s where I met her pal.','Thirty-one years, me and her pal.'],
  ['Is that you that does the hearts?','I\u2019ve one on ma gable end. I never asked for it.','The wife\u2019s took a photo and put it on the fridge.','So I\u2019m not saying do it again. I\u2019m saying I\u2019m at ma work till six.']],
 bus:[
  ['Move down the bus, please.','There\u2019s plenty room upstairs.','There\u2019s nae room upstairs. Sorry. Come back down.','Whoever\u2019s dog that is, it\u2019s driving better than me.'],
  ['I\u2019m on the bus. The BUS.','Naw, the bus.','That\u2019s us at the thing. The big thing. With the clock.','I cannae hear you, I\u2019m on the bus.','I\u2019ll get you in the hoose. I said the HOOSE.'],
  ['She never.','She did.','In front of her mother?','Her mother was holding the trifle.','Was that our stop?'],
  ['Mum. Mum. That man\u2019s got a can.','Mum, is he a painter?','Can I be a painter?','[His mum looks at your hands.]','You can be a dentist.'],
  ['I used to get this bus with ma da, every second Saturday.','He\u2019d never say a word till the Haymarket.','Then he\u2019d say: we\u2019ll get beat.','And then he\u2019d buy me a pie.'],
  ['Somebody\u2019s pressed the bell.','Naebody\u2019s getting off.','Right, who\u2019s pressing the bell?','[It was you. You leaned on it.]']],
 tram:[
  ['Tickets, please.','That\u2019s a library card.','That\u2019s a different library card.','Fair play. That\u2019s a lot of libraries.'],
  ['Please hold on. The tram is about to move.','The tram has moved.','Please go on holding on.'],
  ['Is this the train?','It\u2019s the tram.','Does it go to the airport?','It does nothing but go to the airport.','We do not want the airport.'],
  ['It was a lot of money, this tram.','It\u2019s nice, but.','It was a LOT of money.','Goes quiet, does it no? Like a big fridge.']],
 train:[
  ['We are sorry to announce that this train is on time.','[Nobody knows what to do.]'],
  ['Anything from the trolley?','There\u2019s a tea, and there\u2019s the last of the tea.','It\u2019s three pound for the cup. The tea\u2019s free.'],
  ['Is somebody sitting there?','Is that your bag sitting there?','Has your bag got a ticket?']],
 van:[
  ['Mind your heid.','He\u2019s got paint on the seat.','That\u2019s ma good seat.','Is that a heart? That\u2019s quite good, that.','Don\u2019t encourage him.'],
  ['You again.','We don\u2019t fill in the form now. We\u2019ve just had your name printed on it.','Do you want the window down? It doesn\u2019t go down.'],
  ['Have you ever thought about watercolours?','Ma wife does watercolours.','Naebody chases her.'],
  ['They kept your can.','You kept your shoes. That\u2019s something.','He\u2019s humming. Is he allowed to hum?','What\u2019s he humming? Aw, naw. Now I\u2019ve got it.'],
  ['We passed four of yours on the way here.','The one on the bridge is squint.','I said squint, Kenny. I didnae say bad.']]};
/* ---------- for somebody who was here before: one line, once. n goes up with every release that has something to say ---------- */
export const NEWS={n:12,day:'27 December',a:'New since you were here',t:'No loading between districts. Every job rewritten. A derby day crowd, and the Castle in real stone.'};
