// Writes STORY.md from js/lines.js, so the script you read is the script the game speaks.   node tools/story.mjs
import {readFileSync,writeFileSync} from 'fs';import {fileURLToPath} from 'url';import {dirname,join} from 'path';
const R=join(dirname(fileURLToPath(import.meta.url)),'..'),M=await import('data:text/javascript;base64,'+Buffer.from(readFileSync(join(R,'js/lines.js'))).toString('base64'));
const {WHO,ACTS,OPEN,PLACES,JOBS,LAST,TALK,ONCE,TALES}=M,N=k=>(WHO[k]||[{hibs:'Hibs fan',celtic:'Celtic fan'}[k]||k])[0];
// what happens in each scene: [where, what you do]
const DO={
shutter:['Gorgie Road, outside Kebabs Express','The kebab shop is shut. HIBEES is sprayed across the shutter. Shug is beside it with a pie. You paint your first heart over the top. The game teaches you to spray here, and nothing attacks you until it is done.'],
scarves:['Around Gorgie, on Shug’s bike','Six freezing Hearts fans are waving at you from six pavements. You ride past and throw a scarf to each one before kick-off.'],
thief:['Off McLeod Street','Isla’s flag is running down the road on the back of a Hibs fan. You chase him on the bike, get alongside and grab it. In the middle of the flag is a much older patch. It has been cut along one side.'],
guard:['Tam’s wall','Three groups come to paint over the oldest heart in Gorgie. You stop them, and Shug and Deek fight beside you.'],
big:['Deek’s gable end','One heart, twice your height, in one go. This is where you learn the wide cap and how to stop the paint running.'],
clock:['The Hearts war memorial at Haymarket','No fighting and no paint. The can goes in your pocket and the traffic goes quiet. Tam tells you what happened to the 1914 team and to five pals from Gorgie who cut a flag in five. He gives you his grandfather’s piece.'],
derby:['The wall opposite Tynecastle, half an hour to kick-off','You paint the biggest heart so far while the street fills up behind you. Hibs fans arrive in two waves. When it is done the whole street sings.'],
rugby:['Roseburn, outside Murrayfield','Three hearts around the rugby stadium without anyone calling the police. You wait for people to look away, and you walk rather than run.'],
tram:['Shandwick Place and Princes Street','A Hibs fan is going round on the tram, painting a tag at every stop. You have two and a half minutes to cover three of them before he comes back past.'],
heart:['The Heart of Midlothian, outside St Giles’','A heart set in the cobbles marks the door of the old jail. People here have spat on it for generations. So do you. After this you can do it any time you like, and it brings you luck.'],
tour:['Edinburgh Castle, from the gate to Crown Square','You walk in over the drawbridge, between Bruce and Wallace, with Tam as the worst tour guide in Scotland. Up through the Portcullis Gate, past the guns, round by Mons Meg and St Margaret’s Chapel, to the square at the top. You are looking for a loose stone.'],
gun:['Mills Mount, five to one','The crowd gathers for the one o’clock gun. When it fires, everyone jumps and everyone looks at it. You have twelve seconds to pull out the stone and take the tin. Then the stewards see you. You run for the hole in the south wall that French prisoners escaped through in 1811, and go down the rock on a rope.'],
sanctuary:['The Royal Mile','Four big lads are after Tam. You draw them off down the Mile and through the doors of St Giles’, where nobody is allowed to fight.'],
randolph:['The north face of the Castle Rock, from Princes Street Gardens','You are barred at the front gate, so you go up the way Thomas Randolph took the castle in 1314: straight up the rock. At the top you fight across the Half Moon Battery and drop an eight-metre heart banner over the wall. It stays there. You can see it from Princes Street for the rest of the game.'],
walk:['Leith Walk, top to bottom','A race against three Hibs fans on bikes, with Isla’s flag flying off your back. Halfway down you cross the old border between Edinburgh and Leith.'],
every:['Leith Walk','Three of your hearts are attacked at once. You decide which one to run to, and your mates hold the others.'],
hibs:['Easter Road stadium','Leith Walk Eck and his drum, on the pitch, in front of a full stand. When he bangs the drum his pals come over the wall. When he misses with the big punch, that is your chance. At the end he hands over the fourth piece of the flag. One of the five pals supported Hibs.'],
climb:['Arthur’s Seat','A race to the top with Jean, who is older than you and faster than you.'],
celtic:['The top of Arthur’s Seat','The Big Man has a rug, a flask and a spade. He charges, and there is a long drop behind you. When he is beaten he hands you the last piece. His great-grandfather was a Gorgie boy.'],
gran:['Isla’s close, Gorgie','Isla’s Gran sews the five pieces back together, a hundred and twelve years after they were cut.'],
hame:['Tynecastle','The pitch is empty and the gates are open. You paint one heart from box to box. Everyone you have met is in the stand. Eck and the Big Man are at the gate with a pie each, pretending they are not there. The flag goes up.']};
const LINK={
'The 2025–26 season':['https://www.skysports.com/football/news/11095/13544351/celtic-3-1-hearts-martin-oneills-side-crowned-scottish-premiership-champions-on-final-day-as-jambos-miss-out-on-historic-title','Hearts led the league for 250 days and needed a draw at Celtic Park on 16 May 2026. They scored first and lost 3–1 to a goal in the 87th minute and another in added time.'],
'1986':['https://en.wikipedia.org/wiki/Albert_Kidd','Hearts lost 2–0 at Dundee on the last day. Both goals came in the last seven minutes, and Celtic won the league on goal difference.'],
'1914 and McCrae’s Battalion':['https://en.wikipedia.org/wiki/McCrae%27s_Battalion','Hearts were top of the league when their players joined up together. Around 500 of their supporters followed them, and about 150 Hibs supporters. Seven Hearts players were killed.'],
'The 1914–15 table':['https://en.wikipedia.org/wiki/1914%E2%80%9315_Scottish_Division_One','Celtic finished four points ahead.'],
'The Haymarket memorial':['https://heartsfc.co.uk/pages/history-of-haymarket-war-memorial','The clock went up in 1922, was put in storage for the tram works in 2009 and came back in 2013.'],
'Taking the castle in 1314':['https://blog.edinburghcastle.scot/750-years-of-robert-the-bruce/','Randolph’s men climbed the rock at night with ladders. William Francis showed them the way. The story about his girlfriend is tradition.'],
'The French prisoners of 1811':['https://blog.edinburghcastle.scot/prisoners-on-the-rock/','49 prisoners got out through a hole in the south wall and down the rock on washing lines. You can still see the hole.'],
'The one o’clock gun':['https://edinburghcastle.scot/discover/highlights/one-oclock-gun','Fired every day since 1861 except Sundays, Good Friday and Christmas Day, because ships could not see the time ball in fog.'],
'Mons Meg':['https://www.edinburghcastle.scot/discover/highlights/mons-meg','Fired for Mary Queen of Scots’ wedding in 1558. The stone was found where the Botanic Garden is now.'],
'Bruce and Wallace':['https://canmore.org.uk/site/52083/edinburgh-castle-gate-house','The statues at the gate were unveiled in May 1929.'],
'The Heart of Midlothian':['https://en.wikipedia.org/wiki/Heart_of_Midlothian_(Royal_Mile)','The old Tolbooth jail was pulled down in 1817. Walter Scott took the door and wrote the novel.'],
'Leith':['https://en.wikipedia.org/wiki/Leith','In 1920 Leith voted 26,810 to 4,340 against joining Edinburgh. It was merged anyway.'],
'The trams':['https://www.holyrood.com/news/view,litany-of-avoidable-failures-on-edinburgh-trams-inquiry-concludes','An inquiry called the project a “litany of avoidable failures”.'],
'The seventeen coffins':['https://www.nms.ac.uk/arthursseatcoffins','Found on Arthur’s Seat in 1836 by boys hunting rabbits. Eight survive, in the National Museum.'],
'The new main stand':['https://www.scottishconstructionnow.com/articles/stadium-delays-force-hearts-to-play-at-murrayfield','Hearts had to play at Murrayfield in 2017 while it was finished late. The seats were part of the problem.']};
const q=(k,t)=>`> **${k}:** ${t}`,gap='\n>\n',L=[];let n=0;
L.push('# Fifty Hearts','','*The story script for Gorgie Boys. The spoken lines come straight from the game’s own list, so this file and the game always match.*','',
'## The idea','','On 16 May 2026 Hearts had been top of the league for 250 days. They needed a draw on the last day to be champions for the first time since 1960. Three minutes from the end they still had it. Then they lost.','',
'All spring there had been a painted heart on every shutter from Gorgie to Haymarket. By the summer folk could not look at them, and they scrubbed them off. Now it is autumn, it is derby week, and somebody has written HIBEES on Shug’s cousin’s kebab shop.','',
'You are going to put them back. **Fifty hearts, one for every five days at the top.**','',
'## The thread through it','','In 1914 Hearts were also top of the league. Then the team joined the army together, and hundreds of supporters went with them. The night before they left, five pals from Gorgie cut their flag into five pieces. Whoever came home was to sew it back together. Nobody did.','',
'Isla’s stolen flag turns out to have the first piece sewn into it. Tam has the second. The third is hidden in a wall at Edinburgh Castle. The fourth is in Leith, because one of the five was a Hibs man. The last is on Arthur’s Seat, with a Celtic fan who has been digging for it for ten years.','',
'So the two men you fight are the two men who help you finish it. The rivalry is about football and pies, and nothing else.','',
'The five pals and everyone you meet are made up. The battalion, the league tables, the castle stories and the scores are real, and the sources are at the end.','',
'## Who’s who','','| | |','|---|---|',
'| **You** | Hearts supporter. Good with a can. Never says a word. |','| **Big Shug** | Your pal. Lends you his bike. Has not watched the last ten minutes of the Celtic game. |','| **Wee Isla** | It is her flag, and she wants it back. |','| **Auld Tam** | Season ticket since 1962. Has seen Hearts lose the league on the last day three times. |','| **Deek** | Taught everybody to paint. Thinks big. |','| **The Kitman** | Was never here. |','| **Isla’s Gran** | 91. Sews. |','| **Hill Runner Jean** | Runs up Arthur’s Seat before breakfast. |','| **Leith Walk Eck** | Hibs. Big drum. Has never paid for a pie. |','| **The Big Man** | Celtic. Brought a rug. |','',
'## Before the title','',OPEN.map(t=>'*'+t+'*').join('  \n'),'');
const sum=['You learn to paint, ride and fight, and win Gorgie back street by street.','The map opens. The New Town, the Royal Mile, Murrayfield and the castle.','Over the old border into Hibs country.','Holyrood, the Parliament and the hill.','Back to where it started.'];
ACTS.forEach((a,i)=>{const pl=Object.values(PLACES).filter(p=>p[2]===i+1).map(p=>`${p[0]} ${p[1]}`).join(', ');L.push(`## Act ${i+1}. ${a}`,'',sum[i]+` *Hearts to paint: ${pl}.*`,'');
 for(const j of JOBS.filter(j=>j.act===i+1)){const[w,d]=DO[j.id];n++;L.push(`### ${n}. ${j.title}`,'',`*${w}*`,'',d,'');const b=j.say.map(t=>q(N(j.who),t));for(const[k,t]of j.stop||[])b.push(q(N(j.who),t));
  if(b.length)L.push(b.join(gap),'');const m=(j.mid||[]).map(t=>q(j.t==='gran'?N('gran'):j.id==='randolph'&&t.startsWith('Haw')?'A steward':j.id==='hame'?'Hill Runner Jean':N(j.who),t));if(j.text)m.push(`> *Text from ${j.text[0]}:* ${j.text[1]}`);
  if(m.length)L.push('*During it:*','',m.join(gap),'');L.push('*After it:*','',j.end.map(t=>q(j.t==='gran'?N('gran'):j.id==='hame'?N('tam'):N(j.who),t)).join(gap),'')}});
L.push('### The last two lines','','Everyone sits down in the stand. Shug gets his phone out.','',LAST.map(([w,t])=>q(N(w),t)).join(gap),'',
'## Things you can do at any time','','- **Spit on the Heart of Midlothian.** Walk up to it outside St Giles’ and press G. It brings you luck, and passers-by have opinions.','- **Walk round the castle.** It is open from the gate to Crown Square. After “One o’clock” you are barred from the front, until you go up the back.','- **Get a cab.** Black cabs drive the main streets. Stick your hand out, tell the driver where, and he takes you there and complains.','- **Listen to the tour bus.** Open-top buses go round the centre, and you can hear the guide.','- **Defend your hearts.** Rivals come and paint over them. If you are quick you can stop it.','- **Hear Tam’s tales.** Twenty-four true stories, each told on the spot where it happened.','',
'There is no painting on the castle, on churches or on war memorials. Try it and Tam has a word:','',['castle','kirk','stone'].map(k=>q('Auld Tam',ONCE[k][1])).join(gap),'',
'## Tam’s tales','','| Where | What he says |','|---|---|',...TALES.map(([,t,,l])=>`| **${t}** | ${l.join(' ')} |`),'',
'## Voices in the street','');
for(const[k,h]of[['folk','Passers-by, while you paint'],['spit','When you spit on the Heart'],['tour','The guide on the open-top bus'],['cab','Cab drivers'],['steward','Castle stewards'],['hibs','Hibs fans'],['celtic','Celtic fans'],['flee','Running away'],['police','Police']])L.push(`**${h}:** ${TALK[k].join(' / ')}`,'');
L.push('## What is true, and where it comes from','',...Object.entries(LINK).map(([k,[u,t]])=>`- **[${k}](${u}).** ${t}`),'');
writeFileSync(join(R,'STORY.md'),L.join('\n'));console.log('scenes',n,'characters',L.join('\n').length,'missing',JOBS.filter(j=>!DO[j.id]).map(j=>j.id));
