// Your season, read out: a page of plain sentences behind a link at the foot of the pause sheet, and a dare to send to a pal.
// It only reads. tally.js keeps the speeds and the hearts; the other numbers belong to whoever counts them,
// and a thing is said only when its number is there and is more than nothing. Works without tally.js: it just has less to say.
import {foot,always} from './plug.js';
import {M,bits,menu,touch} from './hud.js';
import {SV,inPlace} from './save.js';
import {X} from './state.js';
import {PLACES,JOBS} from './lines.js';
import {INDEX} from './tile.js';
import * as S from './sound.js';

/* ---------- the numbers, wherever they are ---------- */
const num=v=>typeof v==='number'&&v>0&&v<1e9?Math.floor(v):0,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
// how many: a list, a map of name -> something, or a plain count
const many=v=>Array.isArray(v)?v.length:v&&typeof v==='object'?Object.keys(v).filter(k=>v[k]).length:num(v);
// how much: a map of kind -> count, or a plain count
const sum=v=>v&&typeof v==='object'?Object.values(v).reduce((a,x)=>a+num(x),0):num(v);
// somebody else's number, under any of the names it may have been given: on the save itself, or under best
const seek=(...names)=>{const b=obj(SV.best);for(const k of names){const v=SV[k]||b[k];if(v)return v}return 0};
function figures(){const b=obj(SV.best),r=obj(b.rec),streets=Array.isArray(SV.hearts)?SV.hearts.length:0,hearts=Math.max(num(r.h),streets);
  // maroon districts: the twelve of the story once they are full, and whatever else has been written down as won
  const won=[];let d=0;try{for(const k in PLACES)if(inPlace(k)>=PLACES[k][1]){d++;won.push(PLACES[k][0])}}catch{}
  const w=seek('won');if(w&&typeof w==='object'){for(const k of Array.isArray(w)?w:Object.keys(w).filter(k=>w[k])){if(typeof k!=='string'||PLACES[k])continue;d++;const n=INDEX&&INDEX[k]&&INDEX[k].n;if(n&&!won.includes(n))won.push(n)}}else d+=num(w);
  const fast=Object.entries(obj(r.fast)).map(([n,v])=>[n,Math.min(num(v),99)]).filter(e=>e[1]).sort((a,c)=>c[1]-a[1]||(a[0]<c[0]?-1:1));
  return{hearts,streets,won,districts:d,fast,q:Math.min(100,num(r.q)),qs:typeof r.qs==='string'?r.qs:'',qk:typeof r.qk==='string'?r.qk:''}}

/* ---------- the words ---------- */
const ONES='no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),TENS='0 0 twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function words(n){if(n<20)return ONES[n];if(n<100)return TENS[n/10|0]+(n%10?'-'+ONES[n%10]:'');if(n>999)return String(n);const r=n%100;return(n<200?'a':ONES[n/100|0])+' hundred'+(r?' and '+words(r):'')}
const Cap=t=>t.charAt(0).toUpperCase()+t.slice(1),s=n=>n===1?'':'s',times=n=>n===1?'once':n===2?'twice':words(n)+' times';
// a name in the middle of a sentence, the way it is said here: the Mound, the High Street, Leith Walk
const THE=/^(High Street|Canongate|Lawnmarket|Cowgate|Grassmarket|Pleasance|Vennel|Shore|Kirkgate|Esplanade|West Port|West Bow|Old Town|New Town)$|( Roundabout| Bypass)$/,mid=n=>/^The /.test(n)?'the '+n.slice(4):THE.test(n)?'the '+n:n;
// Dalry and Haymarket are two places
const be=n=>/ and /.test(n)?'are':'is';
// ten sentences at most, the paint and the records first
function says(f,esc){const o=[];let n=0;const say=(t,k=1)=>{if(n+k<=10){o.push(t);n+=k}};
  const h=f.hearts,st=f.streets,d=f.districts,w=f.won,a=f.fast[0],c=f.fast[1];
  if(!h)say('No hearts up yet. The can\u2019s full and the walls are bare.',2);else if(h===1)say('One heart'+(st?' on one street':'')+'. It\u2019s a start.',2);else say(Cap(words(h))+' hearts'+(st?' on '+words(st)+' street'+s(st):'')+'.');
  if(d){const named=w.length===d&&d<4&&!(d===3&&/ and /.test(w[1]+w[2]));
    say('<b>'+(named?`${esc(Cap(mid(w[0])))} ${be(w[0])} maroon.`+(d===2?` So ${be(w[1])} ${esc(mid(w[1]))}.`:d===3?` So are ${esc(mid(w[1]))} and ${esc(mid(w[2]))}.`:''):`${Cap(words(d))} district${s(d)} ${d===1?'is':'are'} maroon.`)+'</b>',named&&d>1?2:1)}
  if(f.q){const nm=INDEX&&INDEX[f.qk]&&INDEX[f.qk].n;say(`Best heart: ${f.q} out of a hundred${f.qs?', on '+esc(mid(f.qs)):nm?', in '+esc(mid(nm)):''}.`)}
  if(a)say(`Fastest: ${a[1]} mph down ${esc(mid(a[0]))}${c?`, then ${c[1]} down ${esc(mid(c[0]))}`:''}.`);
  const lw=num(obj(SV.best).walk);if(lw)say(`Leith Walk, end to end, in ${words(lw)} seconds.`);
  const sw=seek('swag'),sc=sum(sw),kinds=sw&&typeof sw==='object'?many(sw):0;if(sc)say(`${Cap(words(sc))} scar${sc===1?'f':'ves'} taken${kinds>1?', '+words(kinds)+' kinds':''}.`);
  const pt=num(seek('pints')),pubs=Object.values(obj(seek('pubs'))).filter(v=>num(v)>1).length;if(pt)say(`${Cap(words(pt))} pint${s(pt)}${pubs?' in '+words(pubs)+' pub'+s(pubs):''}.`);
  const po=obj(seek('polis')),lift=num(po.lift)||num(seek('lifted')),slip=num(po.esc)||num(seek('escapes','escaped')),long=num(po.long);
  if(slip)say(lift?`Lifted ${times(lift)}, slipped the polis ${times(slip)}.`:`Slipped the polis ${times(slip)} and never lifted.`);else if(lift)say(`Lifted ${times(lift)}.`);
  if(long>9)say(`Longest chase: ${long} seconds.`);
  const pl=many(seek('lore','plaques'));if(pl)say(`${Cap(words(pl))} plaque${s(pl)} read.`);
  const ko=num(SV.ko);if(ko)say(`${Cap(words(ko))} of theirs sat down.`);
  const rd=num(SV.rides);if(rd)say(`${Cap(words(rd))} fare${s(rd)} paid.`);
  const tl=many(SV.tales);if(tl)say(`${Cap(words(tl))} of Auld Tam\u2019s stories heard.`);
  const jb=Object.keys(obj(SV.done)).filter(k=>JOBS.some(j=>j.id===k)).length;if(jb)say(`${Cap(words(jb))} job${s(jb)} done.`);
  // nothing at all is still worth saying, and never a row of noughts
  if(!h&&o.length===1)say('Away and sort that.');else if(!a&&n<8)say('Nothing quick on the bike yet. Ardmillan Terrace is all downhill.',2);
  return o}

/* ---------- the page: the pause sheet's own band and type, taken over the way the board at a stop does it ---------- */
// the last line is the link itself on a phone: plug.js draws it for a mouse, and a thumb needs more to land on. The words stay where they are and the same size as the links beside them;
// what takes the press grows down to the edge and out into the gaps at each side, never up on to the menu above it
const CSS=`#menu.season .page{padding:calc(30*var(--u)) calc(40*var(--u))}
#menu.season .page p{margin:0;font:700 calc(var(--fs,56)*var(--u))/1.05 var(--f);letter-spacing:-.045em;text-wrap:pretty}
#menu.season .page b{color:var(--o)}
#menu.season .page small{display:block;margin-top:.7em;font:400 calc(18*var(--u))/1.3 var(--f);letter-spacing:0;word-break:break-all;user-select:text;-webkit-user-select:text}
.touch #menu.season nav button{font-size:calc(58*var(--u));padding:calc(15*var(--u)) calc(22*var(--u)) calc(18*var(--u)) calc(18*var(--u))}
.touch #menu.season .page small{font-size:calc(30*var(--u))}
@media(max-aspect-ratio:1/1){.touch #menu.season nav button{font-size:calc(40*var(--u))}}
.touch #menu button.szn{padding:calc(4*var(--u)) calc(16*var(--u)) calc(34*var(--u))!important;margin:calc(8*var(--u)) calc(-16*var(--u)) calc(-22*var(--u))}`;
let el=null,acts=[],sel=0;
const mine=()=>M.on&&M.kind==='stop'&&M.key===key;
// the biggest type that still fits the sheet; past that it scrolls
function size(){const p=el.page;let f=76;p.style.setProperty('--fs',f);while(f>32&&p.scrollHeight>p.clientHeight+1){f-=4;p.style.setProperty('--fs',f)}}
function open(){const b=bits(),f=figures();el=b.el;acts=f.hearts||f.fast.length?['send','back']:['back'];sel=0;
  Object.assign(M,{on:true,kind:'stop',page:'',list:[],i:0,key,click});
  el.menu.style.display='';el.menu.className='pause season';el.hud.style.display=el.bubs.style.display='none';
  el.h1.textContent='Your season';b.fit();el.ld.textContent='So far.';
  el.nav.innerHTML=acts.map((a,i)=>`<button data-a="${a}"${i?'':' class="on"'}>${a==='send'?'Send this':'Back'}</button>`).join('');
  el.page.className='page';el.page.innerHTML=(X.week?X.week():'')+`<p>${says(f,b.esc).join(' ')}</p>`;el.page.scrollTop=0;size();S.pick()}
function back(){S.tick();menu('pause')}
function pick(i){const n=acts.length;sel=(i+n)%n;for(let k=0;k<n;k++)el.nav.children[k].classList.toggle('on',k===sel);S.tick()}
function act(a){if(a==='send')send();else back()}
function key(c){if(c==='Escape'||c==='KeyP'||c==='Backspace')back();else if(c==='ArrowUp'||c==='KeyW'||c==='ArrowLeft'||c==='KeyA')pick(sel-1);else if(c==='ArrowDown'||c==='KeyS'||c==='ArrowRight'||c==='KeyD')pick(sel+1);else if(c==='Enter'||c==='Space'||c==='NumpadEnter')act(acts[sel]);else return false;return true}
function click(e){const b=e.target.closest('button');if(b&&b.dataset.a)act(b.dataset.a);return true}
function over(e){if(!mine())return;const b=e.target.closest('button'),i=b?acts.indexOf(b.dataset.a):-1;if(i>=0&&i!==sel)pick(i)}
function again(){if(mine())size()}

/* ---------- the dare: numbers only, never a name ---------- */
// The street goes as its place in this list, so a link can only ever put one of these on somebody's title. Each is spelt as the map spells it.
// Add to the end only: links already sent count from the front.
const TABLE="|The Mound|Leith Walk|Dundas Street|Johnston Terrace|High Street|Ardmillan Terrace|Canongate|Lawnmarket|Castlehill|Gorgie Road|Dalry Road|Princes Street|Lothian Road|Leith Street|North Bridge|South Bridge|Easter Road|London Road|Queensferry Road|Morningside Road|Comiston Road|Liberton Brae|Drum Brae North|Drum Brae South|Queen's Drive|Hanover Street|Frederick Street|Broughton Street|Cockburn Street|Victoria Street|Regent Road|Calton Road|Pleasance|Holyrood Road|Slateford Road|Corstorphine Road|Ferry Road|Dalkeith Road|Howe Street|Cowgate|Grassmarket|West Port|Candlemaker Row|George IV Bridge|Waterloo Place|Abbeyhill|Constitution Street|Great Junction Street|Duke Street|Portobello Road|Willowbrae Road|Lanark Road|Colinton Road|Bruntsfield Place|Lauriston Place|Morrison Street|West Approach Road|Haymarket Terrace|Queen Street|George Street|Inverleith Row|Ravelston Dykes|Nicolson Street|Clerk Street|Minto Street|Marchmont Road|Braid Road|Angle Park Terrace|Henderson Terrace|Wheatfield Road|McLeod Street|Westfield Road|Russell Road|Balgreen Road|Roseburn Terrace|West Coates|Shandwick Place|Fountainbridge|Home Street|Melville Drive|Market Street|Jeffrey Street|King's Stables Road|Castle Terrace|Bread Street|Queensferry Street|Belford Road|York Place|Picardy Place|Broughton Road|Pilrig Street|Bonnington Road|Lochend Road|Albion Road|Marionville Road|Montrose Terrace|Calder Road|Stenhouse Drive|Saughton Road|Telford Road|Craigleith Road|Comely Bank Road|Raeburn Place|Granton Road|Newhaven Road|Commercial Street|Portobello High Street|Milton Road|Seafield Road|Restalrig Road|Causewayside|Newington Road|Whitehouse Loan|Polwarth Terrace|Blackford Avenue|Wardlaw Street|Wardlaw Place|Stewart Terrace|Newton Street|Robertson Avenue|Murieston Road|Caledonian Road|Dundee Street|Dundee Terrace|Gilmore Place|Viewforth|Yeaman Place|Harrison Road|Shandon Place|Merchiston Avenue|Lothian Street|Chambers Street|St Mary's Street|Abbey Mount|Royal Terrace|Elm Row|Dublin Street|Broughton Place|Scotland Street|India Street|Gloucester Street|Kerr Street|Orchard Brae|Learmonth Terrace|Comely Bank Avenue|Abercorn Terrace|Ainslie Place|Albyn Place|Alnwickhill Road|Ashley Terrace|Baberton Mains View|Baileyfield Road|Balcarres Street|Baltic Street|Bank Street|Bankhead Avenue|Bankhead Drive|Beaufort Road|Belhaven Terrace|Bellevue|Bernard Street|Bernard Terrace|Biggar Road|Boswall Parkway|Braid Hills Drive|Braid Hills Road|Brandon Street|Brandon Terrace|Bridge Road|Brighton Place|Bristo Place|Broomhouse Drive|Broomhouse Road|Brougham Place|Brougham Street|Buccleuch Street|Buckstone Terrace|Burdiehouse Road|Cameron Toll|Canonmills|Canonmills Bridge|Captain's Road|Chamberlain Road|Chapel Street|Charlotte Square|Charterhall Road|Chesser Avenue|Chester Street|Church Hill|Church Hill Place|Circus Place|Claremont Park|Clermiston Road|Clermiston Road North|Clovenstone Drive|Clovenstone Gardens|Clovenstone Road|Cluny Gardens|Colinton Mains Drive|Corbiehill Road|Corstorphine High Street|Cowgatehead|Craigcrook Road|Craigentinny Avenue|Craigentinny Road|Craighall Road|Craighouse Gardens|Craighouse Road|Craigleith Crescent|Craiglockhart Avenue|Craigmillar Castle Road|Craigmillar Park|Cramond Road North|Cramond Road South|Crewe Road North|Crewe Road South|Crewe Toll|Cultins Road|Curriehill Road|Dean Park Crescent|Dean Street|Deanhaugh Street|Dewar Place|Double Hedges Road|Douglas Gardens|Drum Brae Drive|Drum Street|Drumsheugh Gardens|Duddingston Park|Duddingston Park South|Duddingston Road|Duddingston Road West|Duke's Walk|Dumbryden Drive|Duncan Place|Earl Grey Street|East Fettes Avenue|East Fountainbridge|East Hermitage Place|East Preston Street|Edinburgh Park|Edmonstone Road|Elder Street|Ellersly Road|Esslemont Road|Eyre Place|Ferniehill Drive|Ferniehill Road|Fillyside Road|Forrest Road|Frogston Brae|Frogston Road East|Frogston Road West|Gamekeeper's Road|Gillespie Place|Gillespie Road|Gilmerton Dykes Street|Gilmerton Road|Gilmerton Station Road|Gladstone Place|Glasgow Road|Glenlockhart Road|Gogar Station Road|Gordon Terrace|Grange Loan|Grange Road|Granton Square|Granville Terrace|Gray's Loan|Great Stuart Street|Greenbank Crescent|Greenbank Drive|Greenhill Gardens|Greyfriars Place|Groathill Avenue|Groathill Road North|Hailesland Road|Hamilton Place|Haymarket|Henderson Row|Hermitage Place|Hillhouse Road|Holyrood Gait|Holyrood Park Road|Hope Park Crescent|Hope Park Terrace|Hope Street|Horse Wynd|Howden Hall Road|Huntly Street|Inglis Green Road|John's Place|Joppa Road|Kilgraston Road|Kingston Avenue|Kirk Brae|Kirkgate|Lady Road|Ladywell Road|Lanark Road West|Lang Loan|Lasswade Road|Lauriston Farm Road|Leven Street|Liberton Drive|Liberton Gardens|Liberton Road|Lindsay Place|Lindsay Road|Links Gardens|Links Place|Lochend Road South|Lochside Crescent|Long Dalmahoy Road|Longstone Road|Lower Granton Road|Main Street|Mansfield Place|Marine Drive|Marionville Avenue|Marionville Drive|Marionville Medway|Maybury Drive|Maybury Road|Mayfield Gardens|Mayfield Road|McDonald Road|Meadow Place Road|Meadowbank Terrace|Millerhill Road|Milton Road East|Milton Road West|Morningside Drive|Morningside Grove|Mount Vernon Road|Mountcastle Drive North|Mountcastle Drive South|Muirhouse Parkway|Murrayburn Road|Murrayfield Road|Musselburgh Road|Myreside Road|Newcraighall Road|Newtoft Street|Newton Church Road|Niddrie Mains Road|North Bank Street|North Charlotte Street|North Junction Street|North St David Street|North West Circus Place|Northfield Broadway|Old Dalkeith Road|Oswald Road|Oxgangs Avenue|Oxgangs Road|Oxgangs Road North|Palmerston Place|Peffermill Road|Pennywell Road|Pier Place|Pilton Drive|Polwarth Crescent|Polwarth Gardens|Polwarth Grove|Ponton Street|Potterrow|Quality Street|Queen Charlotte Street|Queen Street Gardens East|Queen Street Gardens West|Queensferry Terrace|Randolph Crescent|Ratcliffe Terrace|Ravelston Dykes Road|Redford Road|Redheughs Avenue|Restalrig Road South|Riccarton Mains Road|Rodney Street|Roseburn Street|Salamander Street|Salisbury Place|Saughton Road North|Saughtonhall Drive|Seafield Place|Seafield Road East|Semple Street|Shawfair Avenue|Silverknowes|Silverknowes Parkway|Sir Harry Lauder Road|Sleigh Drive|South Charlotte Street|South Clerk Street|South East Circus Place|South Groathill Avenue|South Gyle Broadway|South Gyle Crescent|South St David Street|Southfield Place|St Andrew Square|St John's Road|St Leonard's Street|St Patrick Square|St Patrick Street|St. Colme Street|Stanley Road|Starbank Road|Stenhouse Cross|Stenhouse Road|Stevenson Drive|Stevenson Road|Strathearn Place|Strathearn Road|Summerhall|Summerhall Place|Teviot Place|The Glebe|The Wisp|Torphichen Place|Torphichen Street|Trinity Crescent|Turnhouse Road|Wakefield Avenue|Wardie Crescent|Waverley Bridge|West Granton Road|West Harbour Road|West Mains Road|West Maitland Street|West Preston Street|West Savile Terrace|West Shore Road|West Tollcross|Wester Hailes Road|Whitehill Street|Whitehouse Road|Woodhall Road".split('|');
// what is sent: h hearts, d districts, f mph, s the street it was done on. The fastest street the list knows, if that is within 3 mph of the fastest of all; else the fastest of all and no street
function code(f){const a=f.fast[0];let v=a?a[1]:0,i=0;if(a)for(const e of f.fast){if(e[1]<a[1]-3)break;const k=TABLE.indexOf(e[0]);if(k>0){i=k;v=e[1];break}}
  return`h${Math.min(f.hearts,9999)}.d${Math.min(f.districts,999)}.f${v}${i?'.s'+i:''}`}
// what comes back in: a letter and up to four digits, a few times, or it is nothing
function parse(c){if(typeof c!=='string'||!/^[a-z]\d{1,4}(\.[a-z]\d{1,4}){0,7}$/.test(c))return null;const o={};for(const p of c.split('.'))o[p[0]]=+p.slice(1);return o.h>0||o.f>0?o:null}
// 45 is more than the bike will do: a link made by hand says no sillier than that
const down=st=>st?'down '+mid(st):'on the bike',mph=o=>Math.min(o.f|0,45),street=o=>mph(o)&&TABLE[o.s|0]||'';
function pal(o){if(!o)return'';const h=o.h|0,f=mph(o);return`Your pal${h?` has ${h} heart${s(h)}`:''}${h&&f?' and':''}${f?` did ${f} ${down(street(o))}`:''}. Away and beat it.`}
// kept for the tab, because every district change is a page load
function incoming(){let c='',o=null;try{c=new URLSearchParams(location.search).get('dare')||''}catch{}o=parse(c);
  try{if(o)sessionStorage.setItem('gb-dare',c);else o=parse(sessionStorage.getItem('gb-dare')||'')}catch{}return o}
function old(t){try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:-99em;top:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch{return false}}
async function send(){const c=code(figures()),o=parse(c);if(!o)return;const h=o.h|0,f=mph(o),url=location.origin+location.pathname.replace(/index\.html$/,'')+'?dare='+c;S.pick();
  if(touch()&&navigator.share){try{await navigator.share({title:'Gorgie Boys',text:`${h?h+' heart'+s(h)+'. ':''}${f?f+' mph '+down(street(o))+'. ':''}Away and beat it.`,url});return}catch(e){if(e&&e.name==='AbortError')return}}
  let ok=false;try{await navigator.clipboard.writeText(url);ok=true}catch{}if(!ok)ok=old(url);if(!mine())return;
  const b=el.nav.querySelector('[data-a=send]');
  if(ok){if(b){b.textContent='Link copied';setTimeout(()=>{if(b.isConnected)b.textContent='Send this'},2200)}}
  else if(!el.page.querySelector('small')){const m=document.createElement('small');m.textContent='Copy it by hand: '+url;el.page.firstChild.append(m);size()}}
// on the title, and only on the plain title, the one line where the title's own line goes
let told='',wide=null;
function dare(){if(M.on&&M.kind==='title'&&el.menu.className==='title'){const w=innerWidth>=innerHeight?'62vw':'';if(el.ld.textContent!==told)el.ld.textContent=told;if(wide!==w){wide=w;el.ld.style.maxWidth=w}}else if(wide!==null){wide=null;el.ld.style.maxWidth=''}}

/* ---------- once, on the first frame after the game is up ---------- */
let up=0;
function setup(){el=bits().el;const b=foot('Your season','pause',open);if(b)b.classList.add('szn');
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  el.nav.addEventListener('mousemove',over);addEventListener('resize',again);
  try{told=pal(incoming())}catch{told=''}}
function season(){if(!up){up=1;setup()}if(told)dare()}
always.push(season);
