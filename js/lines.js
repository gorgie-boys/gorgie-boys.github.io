// The words of the story and of the street, and the story in order. One place, so the voices (tools/voices.py) and the script (STORY.md, tools/story.mjs) are made from the same list.
export const WHO={shug:['Big Shug','Male_Adult_05',1.07],isla:['Wee Isla','Female_Adult_04',.97],tam:['Auld Tam','Male_Adult_03',1],deek:['Deek','Male_Adult_20',1.03],kit:['The Kitman','Male_Adult_13',1],jean:['Hill Runner Jean','Female_Adult_12',1],gran:['Isla\u2019s Gran','Business_Female_02',.94],eck:['Leith Walk Eck','Male_Adult_14',1.1],big:['The Big Man','Business_Male_04',1.15]};
// what comes up the first time you meet them. You are number one
export const MET={shug:[2,'Has a cousin for everything.'],isla:[3,'Never aff her phone.'],tam:[4,'Was there in \u201998. Was there in \u201986 and aw.'],deek:[5,'Knows every polis by first name.'],jean:[6,'Up the hill before her tea.'],kit:[7,'Counts every sock.'],gran:[8,'Ninety-one. Knitted the scarf.'],eck:[9,'Leith born. Cannae be helped.'],big:[10,'Through for the day. Brought his pals.']};
export const ACTS=['Oor end','Up the toon','Doon Leith','The hill','Hame'];
// the few words before it all starts
export const OPEN=['16 May. The last day of the season.','Hearts have been top for 250 days. They need a draw.','87 minutes. It\u2019s a draw.','August. Derby week. The Festival\u2019s on.'];
// the places that count, and how many hearts each one wants: fifty in all, one for every five days at the top
export const PLACES={'0_0':['Gorgie',8,1],'1_-1':['Dalry and Haymarket',5,1],murrayfield:['Murrayfield',4,2],'2_-1':['Lothian Road',5,2],'3_-3':['New Town',5,2],castle:['Old Town',6,2],'4_-3':['Abbeyhill',4,3],'4_-5':['Leith Walk',6,3],'easter-road':['Easter Road',1,3],'4_-2':['Holyrood',4,4],'arthurs-seat':['Arthur\u2019s Seat',1,4],hame:['Tynecastle',1,5]};
/* the jobs, in story order. k: district; need: jobs that must be done first; bit: which fifth of the 1914 flag it brings home.
   How they talk. Shug: cousins, hunger and exaggeration, and he never knows where the sentence is going. Isla: young, quick, bossy, dead straight; the lightest Scots of the lot (now, down, out). Tam: old and doleful, dates and knees.
   Deek: an artist, and a snob about it. The Kitman: was never here; socks. Jean: Morningside, not a word of Scots. Gran: tiny and fierce. Eck: Leith, his da, his drum. The Big Man: Glasgow, very polite, always has a piece with him */
export const JOBS=[
 {id:'shutter',act:1,k:'0_0',who:'shug',t:'shutter',title:'Ma cousin\u2019s shutter',pay:8,
  say:['See that? On ma cousin\u2019s shutter? He only nipped in for a pee!','Mind in May? A heart on every shutter fae here tae Haymarket. Ye couldnae buy a roll withoot a lump in yer throat.','Then we lost it on the last day, and folk scrubbed them aw aff. Ma cousin used his wife\u2019s toothbrush.','Start wi\u2019 that yin. I\u2019d dae it masel, but I\u2019ve a pie on the go.'],
  mid:['Look at that. Ma cousin\u2019s greetin\u2019. Mind you, he greets at the weather.'],end:['Two hunner and fifty days we were top. So I was thinking. A heart for every five.','That\u2019s fifty. I did it on ma phone, so it\u2019s right. Are ye up for it?']},
 {id:'scarves',act:1,k:'0_0',who:'shug',t:'scarves',title:'Scarves for the lads',pay:20,need:['shutter'],
  say:['There\u2019s six o\u2019 the lads oot there wi\u2019 nae scarf on. It\u2019s August. It\u2019s baltic.','Take ma bike. The brakes are mair o\u2019 a suggestion.','Just lob them as ye go by. Stop for a blether and wee Davie\u2019ll show ye his scar.'],
  end:['That\u2019s them aw sorted. Ye should\u2019ve been a postie. Ma uncle was a postie.']},
 {id:'thief',act:1,k:'0_0',who:'isla',at:[-16.5,116.8],t:'thief',title:'Stop, thief!',pay:25,need:['shutter'],bit:1,
  say:['Some Hibby\u2019s away wi\u2019 ma flag! I put it down for two seconds!','Ma gran sewed that. She\u2019s ninety-one and she\u2019s putting her shoes on.','Take the bike. You need to get to him before she does.'],
  end:['You got it! Hang on. See this patch in the middle? That\u2019s no Gran\u2019s.','1914. That\u2019s her gran\u2019s stitching. And somebody\u2019s cut it. On purpose.','Ask Tam. He\u2019ll ken. He\u2019ll go on about it, but he\u2019ll ken.']},
 {id:'guard',act:1,k:'0_0',who:'tam',at:[-190,165],t:'guard',title:'Hold the wall',pay:30,need:['shutter'],
  say:['I\u2019ve done this wall every season since 1962. Ma knees stopped in 1974.','They come for it every derby. Two lots o\u2019 laddies. And then Norrie.','Dinnae let them near it. I\u2019ll haud yer jaiket.'],
  mid:['That\u2019s Norrie. He\u2019s ma wife\u2019s brother. Dinnae hit him! Just stand in his road till he\u2019s fed up.'],
  end:['No bad. No bad at aw.','He\u2019ll be back next year, Norrie. He\u2019s been coming since shillings.','That auld patch on Isla\u2019s flag. Come and see me at the Haymarket clock.']},
 {id:'big',act:1,k:'0_0',who:'deek',at:[70,92],t:'big',title:'The big yin',pay:30,need:['shutter'],size:1.7,
  say:['I want it big.','No, bigger than that. I want folk in Fife tae shut their curtains.','And in the one go. Let up and ye get a join. I can see a join fae a moving bus.'],
  end:['Look at the size o\u2019 that. And no a join on it. Gie me a minute.']},
 {id:'clock',act:1,k:'1_-1',who:'tam',on:['Haymarket Terrace',.02],t:'quiet',title:'The clock at Haymarket',pay:0,need:['guard','thief'],bit:2,
  say:['1914. We were top o\u2019 the league then, tae.','Then the team joined up, near the whole side. Five hunner o\u2019 the crowd went wi\u2019 them.','Nae paint here. Just stand a minute.'],
  end:['Seven o\u2019 them never came hame. Celtic won the league by fower points.','There were five pals had a flag. The night afore they left, they cut it in five.','Whoever got hame was tae sew it back. It never got sewn. This bit was ma granda\u2019s.']},
 {id:'derby',act:1,k:'0_0',who:'kit',at:[60,60],t:'derby',title:'Derby day',pay:50,need:['scarves','clock','big'],size:2.25,
  say:['You\u2019re the yin wi\u2019 the can. Dinnae look at me. Look at the bus stop.','Biggest heart in the toon, on that wall, afore the teams come oot.','If anybody asks, I\u2019m here aboot a sock. There\u2019s aye a sock.'],
  end:['The whole street\u2019s singing. Nothing tae dae wi\u2019 me, mind.','Tam telt me aboot the flag. Three bits tae go. There\u2019s yin up at the castle.']},
 {id:'rugby',act:2,k:'murrayfield',who:'isla',on:['Roseburn Street',.45],t:'quietly',title:'Rugby folk',pay:30,need:['derby'],
  say:['It\u2019s the rugby. They\u2019re all called Fergus and they\u2019ve all got a hip flask.','I want three hearts round the ground, and naebody phoning the polis.','If they stare, just walk away. Dinnae run. Running\u2019s what a football fan would do.'],
  mid:['I say. Is this for the sponsors?','It\u2019s terribly good. My wife\u2019s firm does the balloons.'],
  end:['A man in red trousers just asked me who does our branding.']},
 {id:'tram',act:2,k:'2_-2',who:'isla',on:['Shandwick Place',.5],t:'cover',title:'Wrong tram',pay:30,need:['derby'],n:3,time:170,team:'hibs',
  say:['There\u2019s a Hibby on the tram. He gets off, tags the stop, gets back on. He\u2019s got a system.','And the tram\u2019s on time. All those years, all that money, and it picks today.','Cover the lot faster than he can. Or just get rid of him. I\u2019m no fussy.'],
  end:['He got off, saw it, and got straight back on. He never even tapped his card.']},
 {id:'heart',act:2,k:'castle',who:'tam',on:['High Street',.3],t:'spit',title:'Whit we\u2019re named for',pay:0,need:['derby'],
  say:['The auld jail stood here. The Heart of Midlothian.','They pulled it doon in 1817. Walter Scott took the door hame tae his hoose. Just the door.','So that\u2019s us, named efter a jail. It explains a lot.','Ye spit on it for luck. Go on. No on ma shoes.'],
  end:['There ye go. That\u2019s you a local. Wipe yer chin.','Noo. The castle. Meet me at the gate.']},
 {id:'tour',act:2,k:'castle',who:'tam',t:'tour',title:'Ye\u2019ll have had yer tour',pay:20,need:['heart'],
  say:['Yin o\u2019 the five pals was a gunner up here. He hid his bit in the wall.','We\u2019ll go roon like tourists. Look whaur I point. Look cauld. Tut at the price o\u2019 the soup.'],
  stop:[['gate','Bruce and Wallace. They\u2019ve been on the door since 1929.'],['port','Three sets o\u2019 doors and a spiked gate, this had. Noo ye get in wi\u2019 yer phone.'],['gun','The one o\u2019clock gun. Every day but Sunday. Never mind the gun. See that stone at the back?'],['meg','Mons Meg. Fired for Queen Mary\u2019s wedding. The ball came doon two mile away, in the Botanics. That\u2019s whit I call a reception.'],['square','The Stone o\u2019 Destiny was in there. Perth\u2019s got it noo. We\u2019re no good at hingin\u2019 on tae things.']],
  end:['When that gun goes, every heid in here turns tae look.','No yours.']},
 {id:'gun',act:2,k:'castle',who:'deek',t:'gun',title:'One o\u2019clock',pay:40,need:['tour'],bit:3,
  say:['There\u2019s a loose stone, left o\u2019 the gun. The tin\u2019s in behind it.','When she goes aff ye\u2019ve twelve seconds when naebody\u2019s looking.','Then oot the French way. There\u2019s a hole in the south wall. No the gift shop. I\u2019ve history wi\u2019 the gift shop.'],
  mid:['Forty-nine Frenchmen went oot there in 1811, doon their ain washing lines. In their pants, I\u2019m guessing.'],
  end:['Twelve seconds! Ye\u2019re a radge, you.','That\u2019s three bits. And ye\u2019re barred fae the castle. Join the club.']},
 {id:'sanctuary',act:2,k:'castle',who:'tam',on:['Lawnmarket',.35],t:'run',title:'Sanctuary',pay:40,need:['tour'],
  say:['See thae fower? They\u2019ve been efter me since the castle. I\u2019m seventy-nine. It\u2019s no even a race.','Get them tae chase you instead. Doon the Mile and intae St Giles\u2019. Naebody fights in a kirk.','But dinnae lose them, or they\u2019ll come back for me. I\u2019ll be here. Walking slow.'],
  end:['Nine hunner years that\u2019s worked.']},
 {id:'randolph',act:2,k:'castle',who:'isla',t:'scale',title:'The way Randolph went',pay:60,need:['gun'],
  say:['Gran\u2019s made a banner. I said a wee one. It\u2019s eight metres. I want it on the castle.','You\u2019re barred at the front. So was Thomas Randolph, in 1314.','He took thirty men up the back in the dark. The lad that kent the way used to climb down it to see his girlfriend.','You\u2019ve got daylight and decent trainers. So nae excuses.'],
  mid:['That\u2019s the wall. Over you go.','Hey! What\u2019s that on yer back?'],
  end:['You can see it from Fife. Actually from Fife. Somebody tell Deek.','Leith\u2019ll have seen it and all. Leith\u2019ll no be happy.']},
 {id:'walk',act:3,k:'4_-5',who:'isla',on:['Leith Walk',.1],t:'race',title:'Ower the boundary',pay:40,need:['randolph'],road:'Leith Walk',
  say:['Leith Walk, end to end, wi\u2019 ma flag on yer back.','They\u2019ll no like it. They\u2019ve got a boy called Zander, on a racing bike. He shaves his legs.','If he gets a hand on that flag I\u2019ll hear about it for a year.'],
  mid:['That\u2019s you in Leith. They voted to stay out of Edinburgh in 1920. Edinburgh took them anyway.'],
  end:['I could hear the swearing from here. I\u2019ve learned two new ones.']},
 {id:'every',act:3,k:'4_-5',who:'tam',on:['Leith Walk',.55],t:'walls',title:'Three walls',pay:50,need:['randolph'],
  say:['Three walls, and they\u2019ll come for aw three at the same time. They\u2019ve had a meeting.','Put Shug on yin and Deek on another. Dinnae expect miracles.'],
  end:['Aw three still maroon. That\u2019s you earned yer tea.','Leith Walk Eck wants a word. He\u2019s bringing the drum.']},
 {id:'hibs',act:3,k:'easter-road',who:'eck',t:'boss',title:'Easter Road, away day',pay:150,need:['walk','every'],hp:420,team:'hibs',bit:4,
  say:['A Jambo, on oor park? Are ye no well?','Seven\u2013nil. New Year\u2019s Day, 1973. Ma da had it painted on his van. He sold the van and kept the door.','I\u2019ve had this drum since I was nine. Oor neighbours have moved. Twice.'],line:'Has never paid for a pie.',text:['Shug','SAY FIVE\u2013ONE. SAY 2012.'],
  end:['Awright, awright! One heart. A wee yin.','And take this. Ma great-granda\u2019s. He was Hibs. He stood next tae yours.','Noo get aff ma park.']},
 {id:'climb',act:4,k:'arthurs-seat',who:'jean',t:'climb',title:'Mind your footing',pay:40,need:['hibs'],
  say:['Race you to the top.','I\u2019ve been up twice already this morning, so I shall go easy on you.','Do mind your footing. The last chap didn\u2019t.'],
  mid:['You\u2019ve stopped. We don\u2019t stop. Come along.'],
  end:['Still in one piece. Dreadful colour, though.','Some boys found seventeen tiny coffins up here in 1836. Nobody knows why. I think of it most mornings.','That large gentleman has been digging in the same spot every derby day for ten years. I\u2019ve spoken to him about the grass.']},
 {id:'celtic',act:4,k:'arthurs-seat',who:'big',t:'boss',title:'King of the hill',pay:150,need:['climb'],hp:460,team:'celtic',bit:5,
  say:['Two hundred and fifty days top. That\u2019s some going, by the way.','We only needed the one.','Sausage roll? No? Suit yersel, pal. They\u2019ll keep till half-time.'],line:'Brought a rug.',
  mid:['Half-time, big man. Ye\u2019ll have a piece. It\u2019s egg.'],
  end:['Fair enough. Here. It was in a tin wi\u2019 ma great-granda\u2019s medals.','He was a Gorgie boy. We don\u2019t talk about it.','Can I keep the rug?']},
 {id:'gran',act:5,k:'0_0',who:'isla',at:[-16.5,116.8],t:'gran',title:'A cauld wash',pay:0,need:['celtic'],
  say:['That\u2019s the five. Gran\u2019s had the needle threaded since six this morning.'],
  mid:['Is that the painter? There\u2019s nothing o\u2019 ye. Stand in the light.','They cut this in 1914. They could\u2019ve cut it straight.'],
  end:['Cauld wash. It\u2019s waited a hunner and twelve year, it\u2019s no shrinking noo.']},
 {id:'hame',act:5,k:'0_0',who:'kit',at:[60,60],t:'finale',title:'The biggest yin',pay:200,need:['gran'],
  say:['Everybody\u2019s here. Shug, Isla, Tam, Deek. Even Jean. Even him wi\u2019 the drum.','The groundsman\u2019s away for his pie. He\u2019s a slow eater.','The biggest yin. Right across the pitch.'],
  mid:['One will see that from the hill.'],
  end:['1915. 1965. 1986. Last May. Fower times it was the end o\u2019 the world.','And folk still turned up on the Saturday.']}];
// the last two lines of the whole thing
export const LAST=[['shug','Can I watch the last ten minutes noo?'],['tam','Sit doon, son. It\u2019s only a game.']];
// Written lines for the street. They are only ever read: somebody with a recorded sentence that fits says that instead (CLIPS, below). Some are asked for by their place in the list, so new ones go at the end
export const TALK={hibs:['Hibees! Come on then!','Away back tae Gorgie!','That\u2019s shan, that.','Get that Jambo!','Hey! That was mine!','Seven\u2013nil! Mind that?','Whae said ye could dae that?','I\u2019ve work the morn, ye ken!','Ma da did that wall!','Leith\u2019s that way, pal. Ye\u2019re no in it.'],
 celtic:['Haw, you! Get him!','Cheerio, cheerio, cheerio!','You\u2019re on your own, pal.','C\u2019mon the Hoops!','Eighty-seventh minute, by the way!','We came through on the train for this!','That\u2019s a shocking wee heart, by the way!'],
 police:['Oi! Put the can down!','Stop right there!','You\u2019re getting lifted!','I\u2019m Raith Rovers. I dinnae care.','There\u2019s a form for this. It\u2019s a long form.','I was two minutes fae ma break!'],
 hearts:['C\u2019mon the Hearts!','Right behind ye, pal!','Leave him tae me!','Gorgie Boys!','Five\u2013one! 2012!','Haud ma pie!','No the face! I\u2019ve a wedding!'],
 flee:['Ma good trainers!','I\u2019m telling ma mum!','It\u2019s only a shutter!','No the coupon!','Ma pie\u2019s getting cauld!','I was just passing!','I dinnae even like the football!','That\u2019s ma bus!'],
 eck:['Ye\u2019re in Leith noo, pal!','Ma granny hits harder!','Away hame tae yer bed!','Get up, Jambo!','Ma da\u2019s watching this!','Mind the grass!'],big:['Long way doon, pal!','Mind yer footing!','Enjoy the view!','Is that aw ye\u2019ve got?','Lovely day for it, but!','No on the rug!'],
 steward:['Hey! You! That\u2019s a scheduled monument!','Where\u2019s your ticket?','Stop! There\u2019s a queue!','That\u2019s no the way to the toilets!'],
 folk:['Is that allowed?','That\u2019s ma cooncil tax, that.','C\u2019mon the Hearts!','Nice heart, pal.','I\u2019m phoning the polis. Whit\u2019s the number?','That\u2019s ma mum\u2019s wall!','Bit squint, that, eh?','Could ye dae ma gate?','Ye\u2019ve missed a bit.','I\u2019ve paid tae see worse than that.'],bike:['Watch it!','Get aff the pavement!','Ya radge!','There\u2019s a cycle lane! It goes naewhere!'],shove:['Dinnae mind me!','Oot ma road!','Here, that\u2019s shan.'],
 catch:['Lovely! Cheers!','Barry!','Maroon! Ma colour!','Good arm!','That\u2019ll dae!','Ye\u2019re a gem!','It\u2019s been washed and everything!'],wave:['Ower here!','Is that ma scarf?','Here! Scarf!','I cannae feel ma neck!'],down:['Whit happened tae you?','Are ye awright? Ye dinnae look it.','Up ye get.','I\u2019d stay there a minute, pal.'],
 spit:['Aye, that\u2019s lucky, that.','I dae that every morning.','Did you just spit on that?','Good shot.','Ma auntie did that and won the bingo.'],
 tour:['On your left, the castle. On your right, somebody with a spray can.','This castle\u2019s been besieged twenty-six times. Now it\u2019s coach parties.','Four hundred years of history on your left. Four hundred years of potholes underneath.','People ask me what time the one o\u2019clock gun goes off.','There are dozens of closes off the High Street. I\u2019ve lost folk down most of them.'],
 cab:['Where tae, pal?','Twenty mile an hour. I\u2019ve been overtaken by a pram.','Dinnae get me started on the Sheriffhall roundabout.','Nice heart, that. Keep it aff ma cab.','I went tae the Fringe once. The boy was a tree for an hour.','Quiet the day. Quiet every day.','I had the Kitman in the back. He said he wasnae there.','They\u2019re digging up that road again. They\u2019re looking for the last thing they buried in it.']};
// lines somebody says once, at a certain moment
export const ONCE={mine:['hibs','Hey! That was mine!'],flag:['isla','Somebody\u2019s away wi\u2019 ma flag! Get over here!'],kit:['kit','It\u2019s the Kitman. Naw, it\u2019s no. Come and see me at Tynecastle. Bring the paint.'],toon:['isla','That\u2019s the derby done. Eight streets in Gorgie pays fifty quid, mind. Then the rest of the town. Open the map.'],leith:['tam','Time we went doon Leith. Wear something ye\u2019re no fond of.'],hill:['jean','You with the paint. Fancy a hill?'],hame:['isla','That\u2019s the five. Come hame.'],
 castle:['tam','No on the castle. It\u2019s suffered enough.'],kirk:['tam','No on a kirk. Yer granny would ken.'],stone:['tam','No on that. That\u2019s for the lads that never came hame.']};
/* true stories, told on the spot where they happened. at: [lat, lon] */
export const TALES=[
 ['tyne','Tynecastle',[55.9393,-3.2318],['Hearts moved in here in 1886.','The new stand was late in 2017. Somebody forgot tae order the seats.']],
 ['diggers','The Diggers',[55.93901,-3.22373],['There\u2019s a graveyard either side o\u2019 this pub.','The gravediggers came in here when they were done. So it\u2019s The Diggers.']],
 ['farm','Gorgie Farm',[55.93880,-3.22836],['Folk roon here cleared this yard theirsels and made a farm.','It\u2019s been shut mair than once. They keep fighting for it.']],
 ['fifteen','The clock',[55.94629,-3.21650],['Hearts were top when the team joined up.','Soldiers aw week, then a match on the Saturday. They came second.']],
 ['murray','Murrayfield',[55.9422,-3.2408],['1975. Scotland against Wales. A hunner and fower thousand folk.','Ma uncle Jim never got his airms doon.']],
 ['witch','The Witches\u2019 Well',[55.94884,-3.19615],['They burned folk for witches up here. Maistly women. Hunners o\u2019 them.','This wee well\u2019s aw they got.']],
 ['honours','A box in the castle',[55.94855,-3.19955],['The crown jewels were lost for a hunner and eleven years.','They were in a box. In here. Walter Scott opened it.']],
 ['ball','The ball and the gun',[55.9546,-3.1826],['A ball draps here at one, so the ships can set their clocks.','Naebody could see it for the haar. So they got a gun.']],
 ['maggie','Half-Hangit Maggie',[55.94755,-3.19630],['Maggie Dickson. Hanged here in 1724.','Woke up on the road hame. They let her aff.']],
 ['bobby','Greyfriars',[55.94688,-3.19130],['A wee dug sat by his maister\u2019s grave for fourteen year.','And dinnae rub the statue\u2019s nose. The cooncil\u2019s sick o\u2019 fixing it.']],
 ['brodie','Deacon Brodie',[55.94948,-3.19345],['A cabinetmaker by day and a burglar at night.','He\u2019d fit yer lock on the Monday and be back for yer silver. They hanged him in 1788.']],
 ['loch','The Nor\u2019 Loch',[55.95020,-3.19950],['Aw this was a loch. The whole Old Town drained intae it.','Noo folk sit on it and eat sandwiches.']],
 ['scott','The Scott Monument',[55.95240,-3.19327],['Two hunner and eighty-seven steps. For a writer.','But he wrote The Heart of Midlothian, so fair enough.']],
 ['clock','The Balmoral clock',[55.95300,-3.18985],['That clock\u2019s three minutes fast, so ye dinnae miss yer train.','Every day but Hogmanay.']],
 ['ribbon','The ribbon',[55.95490,-3.18930],['That\u2019s meant tae be a ribbon.','Naebody in Edinburgh has ever called it a ribbon.']],
 ['fringe','The Fringe',[55.94990,-3.19040],['1947. Eight theatre companies turned up that naebody had asked.','It\u2019s been like that ever since.']],
 ['tram','The trams',[55.95660,-3.18560],['They dug up half the toon for thae trams. Five years late.','Shug still willnae get on yin.']],
 ['boundary','The boundary',[55.96330,-3.17780],['Leith stopped here. The pubs shut later on the Leith side.','At closing time the whole bar shuffled six feet.']],
 ['vote','Persevere',[55.97070,-3.17190],['1920. Leith voted against joining Edinburgh, six tae one.','Persevere, that\u2019s their motto. They\u2019re still at it.']],
 ['holyrood','The Parliament',[55.95215,-3.17470],['They said forty million. It was fower hunner and fourteen.','Nice ceilings, mind.']],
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
/* The people of the story are written, so most of their lines are only read. Some open with something the speaker was really recorded saying: the line, the clips that may open it (the first one not heard lately), and after the bar how the line goes on then, where that differs */
export const OPENS=`shutter_say_0 M05.24 | On ma cousin\u2019s shutter? He only nipped in for a pee!
shutter_say_2_off M05.11 | We lost it on the last day, and folk scrubbed them aw aff.
shutter_say_3 M05.12
shutter_mid_0 M05.25
thief_say_0 F04.7
thief_end_0 F04.1
thief_end_2 F04.10
rugby_say_0 F04.6
tram_say_0 F04.7 F04.3
tram_end_0 F04.2
randolph_say_0 F04.9
randolph_say_1 F04.13
randolph_end_0 F04.3 F04.6
walk_say_0 F04.5
walk_say_1 F04.14
walk_end_0 F04.15 F04.6 F04.3
gran_say_0 F04.2 F04.1
o_flag F04.8
o_toon F04.2
o_hame F04.8
guard_say_1 M03.1
guard_say_2 M03.8
guard_end_0 M03.7 | 
guard_end_1 M03.14
guard_end_2 M03.10
heart_say_2 M03.4
heart_end_0 M03.13 | That\u2019s you a local. Wipe yer chin.
heart_end_1 M03.18 | The castle. Meet me at the gate.
tour_stop_gun_0 M03.5
tour_stop_meg_0 M03.14
tour_stop_port_0 M03.6
tour_stop_square_0 M03.12
tour_end_0 M03.15
sanctuary_say_0 M03.1
sanctuary_say_2 M03.8
sanctuary_end_0 M03.9
every_say_0 M03.18
every_say_1 M03.8
every_end_1 M03.1
last_0 M05.21
last_1 M03.8
o_leith M03.18
s_honours_1 M03.14
s_brodie_1 M03.5
s_loch_1 M03.6 M03.11
s_scott_1 M03.4
s_clock_1 M03.9
s_ribbon_1 M03.11
s_fringe_1 M03.2
s_tram_1 M03.12
s_boundary_1 M03.2
s_hutton_0 M03.10 | So was James Hutton. He looked at thae rocks and kent the world was far aulder than folk said.
big_say_0 M20.15
big_say_2 M20.26
big_end_0 M20.3
gun_say_1 M20.34
gun_say_2 M20.8 | Oot the French way. There\u2019s a hole in the south wall. No the gift shop. I\u2019ve history wi\u2019 the gift shop.
gun_end_0 M20.19
gun_end_1 M20.24
derby_say_0 M13.10
derby_say_1 M13.4
derby_end_0 M13.5
o_kit M13.10
o_hill F12.4
o_castle M03.1
o_kirk M03.12
hame_say_0 M13.10
hame_say_2 M13.4
hame_end_1 M13.11
climb_say_0 F12.5
climb_end_0 F12.4
climb_end_2 F12.1
hame_mid_0 F12.2
gran_mid_0 BF02.10
gran_mid_1 BF02.11
gran_end_0 BF02.3
hibs_say_0 M14.4
hibs_say_1 M14.2
hibs_end_0 M14.8
hibs_end_1 M14.14
hibs_end_2 M14.12
t_eck_1 M14.1
celtic_say_0 BM04.10
celtic_say_1 BM04.11
celtic_say_2 BM04.12
celtic_end_0 BM04.13
celtic_end_1 BM04.14
celtic_end_2 BM04.15
t_big_3 BM04.16
t_big_0 BM04.16
t_tour_0 GD.6 GD.13 GD.10 GD.2
t_tour_1 GD.3
t_tour_2 GD.7 GD.4
t_tour_3 GD.1
t_tour_4 GD.5
t_cab_0 CB.4 CB.3
t_cab_1 CB.2
t_cab_3 CB.1
t_cab_5 CB.1
scarves_say_1 M05.23
scarves_say_2 M05.18
scarves_end_0 M05.19
s_farm_0 M03.2
s_diggers_1 M03.9
s_murray_1 M03.14
s_ball_1 M03.2
s_maggie_1 M03.13
s_holyrood_0 M03.1
s_fans_1 M03.7
s_scores_1 M03.1
sd_clues_offer1_0 M03.18 | Clever clogs. Three clues, three places.
sd_clues_found0_0 M03.7
sd_clues_found0_1 M03.4 | Ye can read. Next yin.
sd_clues_found1_1 M03.6 | That used tae be a cinema. Everything did.
sd_clues_win1_0 M03.13
sd_clues_slow0_0 M03.13
sd_photo_offer0_0 M03.12
sd_photo_offer1_1 M03.8
sd_photo_win0_0 M03.7
sd_photo_thumb_0 M03.1
sd_sweep_cue0_0 M20.27
sd_sweep_win1_0 M20.24
sd_tagger_cue0_0 F04.7
sd_tagger_cue1_0 F04.8
sd_tagger_win0_0 F04.3
sd_tagger_win1_0 F04.1
sd_tail_offer0_0 F04.2
sd_tail_offer1_0 F04.6
sd_tail_win0_0 F04.3
sd_stencil_offer0_2 F09.4
sd_paper_offer0_0 F14.14
sd_paper_offer1_0 F14.18
sd_paper_offer2_0 F14.14
sd_paper_win0_0 F14.4
sd_paper_win1_0 F14.2
sd_paper_hedge_0 F14.17
sd_sprint_offer1_0 M12.44
sd_sprint_win0_0 M12.6
sd_escort_win1_0 M08.14
sd_banner_offer0_0 M07.2
sd_banner_offer1_0 M07.6
sd_banner_offer1_2 M07.7
sd_banner_win0_0 M07.4
sd_banner_win1_0 M07.1`;
