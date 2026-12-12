"use strict";
/* ABYSSAL SALVAGE — an original deep-sea roguelike deckbuilder.
   No dependencies, no network calls. Descend, draft salvage tools,
   outsmart the trench, and haul the Sunken Crown back to daylight. */
const $=s=>document.querySelector(s), app=document.getElementById("app");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hashSeed(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rng=mulberry(1);
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)), pick=a=>a[Math.floor(rng()*a.length)];
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[c]));

/* ---------- audio (WebAudio, mutable) ---------- */
let AC=null,muted=localStorage.getItem("abyssal-muted")==="1";
function beep(f=440,d=.09,type="sine",g=.05){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(g,AC.currentTime);v.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(v).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const sfx={play:()=>beep(620,.08,"triangle",.06),hit:()=>beep(150,.14,"sawtooth",.07),block:()=>beep(300,.1,"square",.04),coin:()=>{beep(980,.07,"sine",.05);setTimeout(()=>beep(1320,.1,"sine",.05),70)},hurt:()=>beep(110,.2,"sawtooth",.08),win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.16,"triangle",.06),i*110)),lose:()=>[330,262,196].forEach((f,i)=>setTimeout(()=>beep(f,.22,"triangle",.06),i*150))};

/* ---------- animated bubble / plankton background ---------- */
(function(){const cv=document.getElementById("bubbles"),ctx=cv.getContext("2d");let W,H,parts=[];
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;parts=Array.from({length:90},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*3+0.6,s:Math.random()*.55+.15,o:Math.random()*.6+.15}))}
size();addEventListener("resize",size);
(function tick(){ctx.clearRect(0,0,W,H);for(const p of parts){p.y-=p.s;p.x+=Math.sin(p.y/40)*.25;if(p.y<-6){p.y=H+6;p.x=Math.random()*W}ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.strokeStyle=`rgba(150,240,255,${p.o})`;ctx.stroke()}requestAnimationFrame(tick)})()})();

/* ---------- cards: 42 draftable + starters ---------- */
/* fields: dmg block draw energy vuln weak poison str heal hits aoe exhaust selfDmg gold */
const CARDS=[
{id:"harpoon",n:"Harpoon Jab",c:1,t:"Attack",r:"common",art:"🔱",dmg:7,up:{dmg:10}},
{id:"plating",n:"Hull Plating",c:1,t:"Skill",r:"common",art:"🛡️",block:7,up:{block:10}},
{id:"flare",n:"Signal Flare",c:0,t:"Skill",r:"common",art:"✨",draw:1,exhaust:1,up:{draw:2}},
{id:"wrench",n:"Pipe Wrench",c:1,t:"Attack",r:"common",art:"🔧",dmg:5,weak:1,up:{dmg:7,weak:2}},
{id:"ballast",n:"Drop Ballast",c:1,t:"Skill",r:"common",art:"⚓",block:5,draw:1,up:{block:8}},
{id:"acid",n:"Acid Sprayer",c:1,t:"Attack",r:"common",art:"🧪",dmg:3,poison:3,up:{poison:5}},
{id:"sonar",n:"Sonar Ping",c:0,t:"Skill",r:"common",art:"📡",vuln:2,exhaust:1,up:{vuln:3}},
{id:"kick",n:"Fin Kick",c:1,t:"Attack",r:"common",art:"🦶",dmg:4,hits:2,up:{dmg:6}},
{id:"patch",n:"Patch Kit",c:1,t:"Skill",r:"common",art:"🩹",block:4,heal:3,exhaust:1,up:{block:7,heal:5}},
{id:"current",n:"Ride the Current",c:1,t:"Skill",r:"common",art:"🌊",draw:2,up:{draw:3}},
{id:"net",n:"Salvage Net",c:2,t:"Attack",r:"common",art:"🕸️",dmg:8,weak:2,up:{dmg:11}},
{id:"lamp",n:"Flood Lamp",c:1,t:"Skill",r:"common",art:"🔦",block:6,vuln:1,up:{block:9,vuln:2}},
{id:"drill",n:"Core Drill",c:2,t:"Attack",r:"uncommon",art:"🌀",dmg:13,up:{dmg:18}},
{id:"torpedo",n:"Mini Torpedo",c:2,t:"Attack",r:"uncommon",art:"🚀",dmg:10,aoe:1,up:{dmg:14}},
{id:"adrenal",n:"Adrenal Pump",c:0,t:"Skill",r:"uncommon",art:"💉",energy:1,exhaust:1,up:{energy:2}},
{id:"pressure",n:"Pressure Surge",c:2,t:"Power",r:"uncommon",art:"🌡️",str:2,exhaust:1,up:{str:3}},
{id:"bulkhead",n:"Bulkhead",c:2,t:"Skill",r:"uncommon",art:"🚪",block:16,up:{block:22}},
{id:"siphon",n:"Siphon Hose",c:1,t:"Attack",r:"uncommon",art:"🩸",dmg:6,heal:3,up:{dmg:9,heal:4}},
{id:"ink",n:"Ink Cloud",c:1,t:"Skill",r:"uncommon",art:"🦑",block:6,weak:2,aoeWeak:1,up:{block:9,weak:3}},
{id:"magnet",n:"Scrap Magnet",c:1,t:"Skill",r:"uncommon",art:"🧲",gold:18,draw:1,exhaust:1,up:{gold:30}},
{id:"chain",n:"Anchor Chain",c:2,t:"Attack",r:"uncommon",art:"⛓️",dmg:9,vuln:2,up:{dmg:13,vuln:3}},
{id:"vents",n:"Thermal Vents",c:1,t:"Attack",r:"uncommon",art:"🌋",dmg:5,poison:2,aoe:1,up:{dmg:7,poison:3}},
{id:"overclock",n:"Overclock Winch",c:1,t:"Skill",r:"uncommon",art:"⚙️",draw:3,selfDmg:2,up:{draw:4}},
{id:"barrage",n:"Harpoon Barrage",c:3,t:"Attack",r:"rare",art:"🎯",dmg:6,hits:3,up:{dmg:8}},
{id:"leviathan",n:"Leviathan Call",c:3,t:"Attack",r:"rare",art:"🐋",dmg:24,aoe:1,exhaust:1,up:{dmg:32}},
{id:"aegis",n:"Abyssal Aegis",c:2,t:"Skill",r:"rare",art:"🔮",block:14,draw:2,up:{block:20}},
{id:"crown",n:"Sunken Crown",c:2,t:"Power",r:"rare",art:"👑",str:3,energy:1,exhaust:1,up:{str:4}},
{id:"timebubble",n:"Time Bubble",c:0,t:"Skill",r:"rare",art:"🫧",energy:1,draw:2,exhaust:1,up:{draw:3}},
{id:"riptide",n:"Riptide",c:2,t:"Attack",r:"rare",art:"🌀",dmg:12,draw:2,up:{dmg:16}},
{id:"ghostship",n:"Ghost Ship",c:3,t:"Skill",r:"rare",art:"⛵",block:20,heal:6,exhaust:1,up:{block:28,heal:9}},
{id:"kraken",n:"Kraken Grasp",c:2,t:"Attack",r:"rare",art:"🐙",dmg:8,poison:4,weak:2,up:{dmg:11,poison:6}},
{id:"saw",n:"Diamond Saw",c:1,t:"Attack",r:"uncommon",art:"💎",dmg:9,selfDmg:1,up:{dmg:13}},
{id:"buoy",n:"Rescue Buoy",c:1,t:"Skill",r:"uncommon",art:"🛟",heal:7,exhaust:1,up:{heal:11}},
{id:"echo",n:"Echo Location",c:1,t:"Skill",r:"uncommon",art:"🦇",draw:2,block:4,up:{draw:3,block:6}},
{id:"shark",n:"Shark Frenzy",c:2,t:"Attack",r:"uncommon",art:"🦈",dmg:7,hits:2,vuln:1,up:{dmg:9}},
{id:"mine",n:"Depth Mine",c:1,t:"Attack",r:"common",art:"💣",dmg:11,exhaust:1,up:{dmg:15}},
{id:"tide",n:"Turning Tide",c:1,t:"Skill",r:"common",art:"🌙",block:5,energy:1,exhaust:1,up:{block:8}},
{id:"coral",n:"Coral Armor",c:1,t:"Power",r:"uncommon",art:"🪸",block:8,str:1,exhaust:1,up:{block:12,str:2}},
{id:"abyssgaze",n:"Abyss Gaze",c:2,t:"Attack",r:"rare",art:"👁️",dmg:10,vuln:3,weak:2,up:{dmg:14}},
{id:"goldrush",n:"Gold Rush",c:0,t:"Skill",r:"rare",art:"🪙",gold:35,exhaust:1,up:{gold:55}},
{id:"secondwind",n:"Second Wind",c:1,t:"Skill",r:"uncommon",art:"💨",block:9,draw:1,up:{block:13}},
{id:"finaldive",n:"Final Dive",c:3,t:"Attack",r:"rare",art:"🤿",dmg:20,heal:5,exhaust:1,up:{dmg:27,heal:8}},
];
const byId=id=>CARDS.find(c=>c.id===id);
function cardDef(inst){const b=byId(inst.id);return inst.up?{...b,...b.up,up:1}:{...b}}
function cardText(inst){const d=cardDef(inst),p=[];
 if(d.dmg)p.push(`Deal ${d.dmg}${d.hits>1?` × ${d.hits}`:""} damage${d.aoe?" to ALL enemies":""}.`);
 if(d.block)p.push(`Gain ${d.block} Block.`);
 if(d.draw)p.push(`Draw ${d.draw}.`); if(d.energy)p.push(`Gain ${d.energy} Energy.`);
 if(d.vuln)p.push(`Apply ${d.vuln} Vulnerable${d.aoe?" to all":""}.`);
 if(d.weak)p.push(`Apply ${d.weak} Weak${d.aoeWeak?" to all":""}.`);
 if(d.poison)p.push(`Apply ${d.poison} Corrosion${d.aoe?" to all":""}.`);
 if(d.str)p.push(`Gain ${d.str} Strength.`); if(d.heal)p.push(`Heal ${d.heal}.`);
 if(d.gold)p.push(`Gain ${d.gold} gold.`); if(d.selfDmg)p.push(`Lose ${d.selfDmg} HP.`);
 if(d.exhaust)p.push("Exhaust."); return p.join(" ")}
function cardHTML(inst,attrs=""){const d=cardDef(inst);
 return `<button class="card ${d.r}" ${attrs} aria-label="${esc(d.n)}: ${esc(cardText(inst))}"><span class="cost">${d.c}</span><div class="rarity">${d.r}${inst.up?" · upgraded":""}</div><h3>${esc(d.n)}${inst.up?"+":""}</h3><div class="art">${d.art}</div><div class="type">${d.t}</div><p>${esc(cardText(inst))}</p></button>`}

const RELICS=[
{id:"brasskey",n:"Brass Key",art:"🗝️",desc:"+1 Energy on turn 1 of each fight."},
{id:"pearl",n:"Moon Pearl",art:"🦪",desc:"Heal 4 after each fight."},
{id:"compass",n:"True Compass",art:"🧭",desc:"Start each fight with 6 Block."},
{id:"tank",n:"Twin Tanks",art:"🫧",desc:"+12 Max HP."},
{id:"gloves",n:"Grip Gloves",art:"🧤",desc:"Draw +1 card on turn 1."},
{id:"coin",n:"Doubloon",art:"🪙",desc:"+25% gold from fights."},
{id:"lens",n:"Abyss Lens",art:"🔭",desc:"Enemies start with 1 Vulnerable."},
{id:"shell",n:"Iron Shell",art:"🐚",desc:"Gain 2 Block each turn."},
{id:"hook",n:"Captain's Hook",art:"🪝",desc:"+1 Strength in every fight."},
{id:"map",n:"Wax Map",art:"🗺️",desc:"Shop prices −20%."},
{id:"heart",n:"Kraken Heart",art:"💜",desc:"Heal 2 whenever you play a Power."},
{id:"lantern",n:"Ghost Lantern",art:"🏮",desc:"Card rewards offer 4 choices."},
{id:"anchor",n:"Pocket Anchor",art:"⚓",desc:"Start each fight with 1 extra potion slot filled: Block Potion."},
{id:"crownshard",n:"Crown Shard",art:"👑",desc:"Elites drop an extra relic choice."},
];
const POTIONS=[
{id:"hp",n:"Repair Gel",art:"🧴",desc:"Heal 12 HP."},{id:"block",n:"Foam Shield",art:"🫧",desc:"Gain 14 Block."},
{id:"energy",n:"Battery Cell",art:"🔋",desc:"Gain 2 Energy."},{id:"dmg",n:"Shock Charge",art:"⚡",desc:"Deal 16 damage to selected enemy."},
{id:"draw",n:"Clarity Drops",art:"💧",desc:"Draw 3 cards."},{id:"str",n:"Titan Serum",art:"🧬",desc:"Gain 2 Strength."}];
const ENEMIES={
 crab:{n:"Rust Crab",art:"🦀",hp:34,moves:[["Snap",7],["Snap",8],["Guard",0]]},
 eel:{n:"Volt Eel",art:"🐍",hp:30,moves:[["Shock",9],["Bite",6],["Charge",0]]},
 angler:{n:"Angler Lurker",art:"🐟",hp:42,moves:[["Lunge",10],["Lure",0],["Bite",8]]},
 jelly:{n:"Glass Jelly",art:"🪼",hp:28,moves:[["Sting",6],["Sting",7],["Drift",0]]},
 squid:{n:"Ink Squid",art:"🦑",hp:38,moves:[["Grab",9],["Ink",5],["Grab",11]]},
 shark:{n:"Reef Shark",art:"🦈",hp:52,moves:[["Chomp",12],["Circle",0],["Chomp",13]]},
 golem:{n:"Barnacle Golem",art:"🗿",hp:70,moves:[["Slam",14],["Harden",0],["Slam",16]]},
 ray:{n:"Phantom Ray",art:"🦇",hp:46,moves:[["Slash",11],["Vanish",0],["Slash",12]]},
 elite1:{n:"Drowned Captain",art:"☠️",hp:105,moves:[["Cutlass",15],["Rally",0],["Cutlass",17],["Hex",8]]},
 elite2:{n:"Armored Nautilus",art:"🐚",hp:120,moves:[["Ram",16],["Shell Up",0],["Ram",18]]},
 boss:{n:"THE TRENCH WARDEN",art:"🐙",hp:210,moves:[["Crush",18],["Summon Current",0],["Crush",20],["Abyssal Roar",12],["Crush",22]]},
};

/* ---------- run state ---------- */
let S=null, screen="title", selectedEnemy=0, pendingCard=null;
const hasRelic=id=>S&&S.relics.includes(id);
function newRun(seed,asc){
 rng=mulberry(hashSeed(seed));
 const rows=[];const types=["fight","fight","fight","event","fight","shop","fight","elite","rest","fight","treasure","fight","event","rest"];
 for(let r=0;r<14;r++){const cols=r===0?1:ri(3,4),row=[];
  for(let c=0;c<cols;c++){let t=r===0?"fight":types[r];
   if(r>0&&rng()<.45)t=pick(["fight","fight","fight","event","shop","rest","treasure"]);
   if(r===13&&c===0)t="rest"; // guaranteed breather before the Warden
   if(r===7)t=c===0?"elite":pick(["fight","event","rest"]);
   row.push({type:t,row:r,col:c,done:false})}
  rows.push(row)}
 rows.push([{type:"boss",row:14,col:0,done:false}]);
 S={seed,asc,hp:asc?76:86,maxHp:asc?76:86,gold:99,floor:0,rows,at:null,
  deck:["harpoon","harpoon","harpoon","harpoon","plating","plating","plating","plating","flare","wrench"].map(id=>({id,up:0})),
  relics:[],potions:[],stats:{fights:0,cards:0,dmg:0,goldEarned:0,turns:0},log:[],combat:null,reward:null,shop:null,event:null,over:false,won:false};
 if(asc)S.deck.push({id:"mine",up:0});
 screen="map";render();
}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function topbar(){if(!S)return"";
 const rel=S.relics.map(id=>{const r=RELICS.find(x=>x.id===id);return`<span class="relic" title="${esc(r.desc)}">${r.art} ${esc(r.n)}</span>`}).join("");
 const pot=S.potions.map((p,i)=>{const d=POTIONS.find(x=>x.id===p);return`<button class="pill" data-potion="${i}" title="${esc(d.desc)}">${d.art} ${esc(d.n)}</button>`}).join("");
 return`<div class="topbar"><span class="pill">🤿 Hull <b>${S.hp}/${S.maxHp}</b></span><span class="pill">🪙 <b>${S.gold}</b> gold</span><span class="pill">🌊 Depth <b>${S.floor}/15</b></span><span class="pill">🃏 Deck <b>${S.deck.length}</b></span><span class="pill">Seed <b>${esc(S.seed)}</b>${S.asc?" · ⚠️ Ascension":""}</span>
 <span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn ghost" id="deckBtn">Deck (D)</button><button class="btn ghost" id="muteBtn">${muted?"🔇 Unmute":"🔊 Mute"}</button><button class="btn ghost" id="quitBtn">Abandon</button></span>
 ${rel?`<div class="relicRow" style="width:100%">${rel}</div>`:""}${pot?`<div style="width:100%;display:flex;gap:6px;flex-wrap:wrap">${pot}</div>`:""}</div>`}
function bindTop(){const d=$("#deckBtn");if(d)d.onclick=showDeck;const m=$("#muteBtn");if(m)m.onclick=()=>{muted=!muted;localStorage.setItem("abyssal-muted",muted?"1":"0");render()};
 const q=$("#quitBtn");if(q)q.onclick=()=>{if(confirm("Abandon this dive?")){S=null;screen="title";render()}};
 document.querySelectorAll("[data-potion]").forEach(b=>b.onclick=()=>usePotion(+b.dataset.potion))}

function heroSVG(){return`<svg viewBox="0 0 920 230" role="img" aria-label="A brass diving suit descending toward a glowing sunken crown, watched by a giant octopus">
<defs><radialGradient id="glow"><stop offset="0%" stop-color="#ffe66d" stop-opacity=".9"/><stop offset="100%" stop-color="#ffe66d" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#bff3ff" stop-opacity=".55"/><stop offset="100%" stop-color="#bff3ff" stop-opacity="0"/></linearGradient></defs>
<polygon points="430,60 490,60 610,230 310,230" fill="url(#beam)"/>
<circle cx="460" cy="190" r="90" fill="url(#glow)"/><text x="460" y="212" font-size="72" text-anchor="middle">👑</text>
<g class="floaty"><text x="460" y="92" font-size="96" text-anchor="middle">🤿</text></g>
<text x="130" y="150" font-size="110" opacity=".92">🐙</text><text x="770" y="130" font-size="84">🦈</text>
<text x="250" y="205" font-size="44">🪸</text><text x="660" y="210" font-size="44">🐚</text><text x="90" y="70" font-size="34">🪼</text><text x="835" y="60" font-size="34">🐠</text>
</svg>`}

function renderTitle(){
 const q=new URLSearchParams(location.search),seed=q.get("seed")||("dive-"+Math.floor(Math.random()*89999+10000));
 const hist=JSON.parse(localStorage.getItem("abyssal-history")||"[]");
 app.innerHTML=`<section class="hero"><div class="eyebrow">A roguelike deckbuilder · 3 minutes to learn · 15 depths to survive</div>
 <h1 class="title">ABYSSAL<br>SALVAGE</h1>
 <p class="tagline">Your brass suit is leaking. The <b>Sunken Crown</b> glitters at the bottom of the trench. Draft harpoons, torpedoes &amp; ghost ships — and fight your way back to daylight.</p>
 <div class="heroArt">${heroSVG()}</div></section>
 <div class="panel center" style="max-width:760px;margin:8px auto">
  <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:end">
   <label>Seed<br><input id="seed" value="${esc(seed)}" size="16"></label>
   <label>Difficulty<br><select id="asc"><option value="0">🌊 Normal Dive</option><option value="1">⚠️ Ascension (harder, +score)</option></select></label>
   <button class="btn gold" id="start" style="font-size:22px;padding:15px 30px">▶ START THE DIVE</button>
   <button class="btn ghost" id="how">How to play</button>
   <button class="btn ghost" id="muteT">${muted?"🔇 Unmute":"🔊 Sound on"}</button>
  </div>
  <p class="small">Share a run: copy the URL with <span class="kbd">?seed=your-seed</span> — same seed, same trench. Keys: <span class="kbd">1–9</span> play card · <span class="kbd">Space</span> end turn · <span class="kbd">D</span> deck.</p>
  ${hist.length?`<p class="small">🏆 Past dives: ${hist.slice(-5).map(h=>`${h.won?"👑 WON":"💀 depth "+h.floor} (${esc(h.seed)})`).join(" · ")}</p>`:""}
 </div>
 <div class="grid cols3" style="margin-top:16px">
  <div class="panel"><h3>🗺️ Branching trench</h3><p class="small">15 depths of fights, elites, shops, rest airlocks, treasure and strange events — you choose the route down.</p></div>
  <div class="panel"><h3>🃏 42 salvage cards</h3><p class="small">Every card upgrades. Build corrosion, barrage, block or gold engines with 14 relics and 6 potions.</p></div>
  <div class="panel"><h3>🐙 Telegraphed danger</h3><p class="small">Enemy intents are shown before they strike. Block, weaken, or kill them first — then face the Trench Warden.</p></div>
 </div>`;
 $("#start").onclick=()=>{const sd=$("#seed").value.trim()||seed;history.replaceState(null,"","?seed="+encodeURIComponent(sd));sfx.coin();newRun(sd,$("#asc").value==="1")};
 $("#how").onclick=showHow;$("#muteT").onclick=()=>{muted=!muted;localStorage.setItem("abyssal-muted",muted?"1":"0");render()};
}
function showHow(){const m=document.createElement("div");m.className="modal";m.innerHTML=`<div class="panel"><h2>How to play 🤿</h2>
<p><b>Goal:</b> descend 15 depths and defeat <b>The Trench Warden</b>.</p>
<ul><li>🗺️ Click a glowing map node to move. ⚔️ fight · 💀 elite (relic!) · 🏕️ rest · 🛒 shop · ❓ event · 💎 treasure · 🐙 boss.</li>
<li>⚡ Each turn: 3 Energy, draw 5. Click a card to play it — attack cards hit the <b>selected</b> enemy (click an enemy to select it).</li>
<li>🛡️ Block absorbs damage and resets each turn. <b>Vulnerable</b> = +50% damage taken. <b>Weak</b> = −25% damage dealt. <b>Corrosion</b> ticks damage each turn.</li>
<li>👁️ Enemy intent above each foe shows its next move. Plan around it!</li>
<li>🎁 After fights draft 1 of 3 cards (or skip). Upgrade at rest sites, remove cards at shops, hoard relics &amp; potions.</li></ul>
<p class="small">Keyboard: 1–9 play card, Space end turn, D deck viewer, M mute. Touch works too.</p>
<button class="btn gold" onclick="this.closest('.modal').remove()">Got it — dive!</button></div>`;document.body.appendChild(m);m.onclick=e=>{if(e.target===m)m.remove()}}

const NODE={fight:["⚔️","Fight"],elite:["💀","Elite"],rest:["🏕️","Rest"],shop:["🛒","Shop"],event:["❓","Event"],treasure:["💎","Treasure"],boss:["🐙","BOSS"]};
function renderMap(){
 const availRow=S.floor; // next row index
 app.innerHTML=topbar()+`<div class="center"><h2>🌊 Choose your descent</h2><p class="small">Depth ${S.floor+1} of 15 — glowing nodes are reachable. Elites guard relics; rest before the Warden.</p></div>
 <div class="mapWrap">${[...S.rows].reverse().map(row=>`<div class="mapRow">${row.map(n=>{const[ic,lb]=NODE[n.type];
  return`<button class="node ${n.type==="boss"?"boss":""} ${n.done?"done":n.row===availRow?"avail":""}" data-node="${n.row}:${n.col}" ${n.row===availRow?"":"disabled"} title="${lb}">${ic}<small>${lb}</small></button>`}).join("")}</div>`).join("")}</div>`;
 bindTop();
 document.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>{const[r,c]=b.dataset.node.split(":").map(Number);enterNode(S.rows[r][c])});
}
function enterNode(n){n.done=true;S.floor=n.row+1;S.at=n;sfx.play();
 if(n.type==="fight")startCombat(false,false);
 else if(n.type==="elite")startCombat(true,false);
 else if(n.type==="boss")startCombat(false,true);
 else if(n.type==="rest")screen="rest",render();
 else if(n.type==="shop")openShop();
 else if(n.type==="event")openEvent();
 else if(n.type==="treasure"){const g=ri(45,90);S.gold+=g;S.stats.goldEarned+=g;gainRelic();toast(`💎 Treasure! +${g} gold and a relic!`);sfx.coin();screen="map";render()}
}

/* ---------- combat ---------- */
function makeEnemy(key,scale){const b=ENEMIES[key];const hp=Math.round(b.hp*scale*(S.asc?1.15:1));
 return{key,n:b.n,art:b.art,hp,maxHp:hp,block:0,vuln:hasRelic("lens")?1:0,weak:0,poison:0,str:0,moveIdx:ri(0,b.moves.length-1),moves:b.moves}}
function startCombat(elite,boss){
 const scale=1+S.floor*0.038;let foes;
 if(boss)foes=[makeEnemy("boss",1)];
 else if(elite)foes=[makeEnemy(pick(["elite1","elite2"]),scale)];
 else{const pool=S.floor<4?["crab","eel","jelly"]:S.floor<9?["angler","squid","jelly","crab","eel"]:["shark","golem","ray","squid","angler"];
  const count=S.floor<3?1:pick([1,2,2,3]);foes=Array.from({length:count},()=>makeEnemy(pick(pool),scale))}
 S.combat={elite,boss,foes,draw:shuffle(S.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],energy:3,block:hasRelic("compass")?6:0,str:hasRelic("hook")?1:0,turn:0,log:[boss?"🐙 THE TRENCH WARDEN rises from the dark!":elite?"💀 An elite guards a relic!":"⚔️ Something moves in the murk…"]};
 if(hasRelic("anchor")&&S.potions.length<3)S.potions.push("block");
 selectedEnemy=0;screen="combat";beginTurn(true);render();
}
function drawCards(n){const C=S.combat;for(let i=0;i<n;i++){if(!C.draw.length){C.draw=shuffle(C.discard);C.discard=[]}if(C.draw.length&&C.hand.length<10)C.hand.push(C.draw.pop())}}
function beginTurn(first){
 const C=S.combat;C.turn++;S.stats.turns++;C.block=first?C.block:(hasRelic("shell")?2:0);
 C.energy=3+(first&&hasRelic("brasskey")?1:0);
 // corrosion ticks
 for(const e of C.foes)if(e.poison>0&&e.hp>0){e.hp-=e.poison;C.log.push(`🧪 ${e.n} corrodes for ${e.poison}.`);e.poison--}
 drawCards(5+(first&&hasRelic("gloves")?1:0));
 if(checkCombatEnd())return;
}
function intent(e){const[name,dmg]=e.moves[e.moveIdx];if(dmg>0){let d=dmg+e.str;if(e.weak>0)d=Math.floor(d*.75);return`⚔️ ${name} · ${d} dmg`}return`✨ ${name}`}
function dmgNum(x,y,txt,color){const d=document.createElement("div");d.className="dmg";d.textContent=txt;d.style.left=x+"px";d.style.top=y+"px";if(color)d.style.color=color;document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}
function hurtEnemy(e,amount,el){let d=amount;if(e.vuln>0)d=Math.floor(d*1.5);const blocked=Math.min(e.block,d);e.block-=blocked;d-=blocked;e.hp-=d;S.stats.dmg+=d;
 C_log(`💥 ${e.n} takes ${d}${blocked?` (${blocked} blocked)`:""}.`);sfx.hit();
 if(el){const r=el.getBoundingClientRect();dmgNum(r.left+r.width/2-20,r.top+30,"-"+d)}
 if(e.hp<=0)C_log(`☠️ ${e.n} is salvaged!`)}
function C_log(m){if(S.combat)S.combat.log.push(m)}
function playCard(idx,el){
 const C=S.combat;if(!C||idx>=C.hand.length)return;const inst=C.hand[idx],d=cardDef(inst);
 if(d.c>C.energy){toast("⚡ Not enough Energy!");return}
 C.energy-=d.c;C.hand.splice(idx,1);S.stats.cards++;sfx.play();
 const foes=C.foes.filter(e=>e.hp>0);const target=C.foes[selectedEnemy]&&C.foes[selectedEnemy].hp>0?C.foes[selectedEnemy]:foes[0];
 const targets=d.aoe?foes:(target?[target]:[]);
 if(d.dmg)for(const e of targets)for(let h=0;h<(d.hits||1);h++)if(e.hp>0)hurtEnemy(e,d.dmg+(d.t==="Attack"?C.str:0),document.querySelector(`[data-foe="${C.foes.indexOf(e)}"]`));
 if(d.vuln)for(const e of targets)e.vuln+=d.vuln;
 if(d.weak)for(const e of(d.aoeWeak?foes:targets))e.weak+=d.weak;
 if(d.poison)for(const e of targets)e.poison+=d.poison;
 if(d.block){C.block+=d.block;sfx.block()} if(d.draw)drawCards(d.draw);
 if(d.energy)C.energy+=d.energy; if(d.str)C.str+=d.str;
 if(d.heal)S.hp=clamp(S.hp+d.heal,0,S.maxHp);
 if(d.gold){S.gold+=d.gold;S.stats.goldEarned+=d.gold;sfx.coin()}
 if(d.selfDmg)S.hp-=d.selfDmg;
 if(d.t==="Power"&&hasRelic("heart"))S.hp=clamp(S.hp+2,0,S.maxHp);
 (d.exhaust?C.exhaust:C.discard).push(inst);
 C_log(`🃏 Played ${d.n}${inst.up?"+":""}.`);
 if(S.hp<=0)return gameOver(false);
 if(checkCombatEnd())return;
 render();
}
function endTurn(){
 const C=S.combat;if(!C)return;C.discard.push(...C.hand);C.hand=[];
 for(const e of C.foes){if(e.hp<=0)continue;e.block=0;const[name,dmg]=e.moves[e.moveIdx];e.moveIdx=(e.moveIdx+1)%e.moves.length;
  if(dmg>0){let d=dmg+e.str;if(e.weak>0)d=Math.floor(d*.75);const blocked=Math.min(C.block,d);C.block-=blocked;d-=blocked;S.hp-=d;
   C_log(`🩸 ${e.n} uses ${name} for ${d}${blocked?` (${blocked} blocked)`:""}.`);if(d>0){sfx.hurt();document.body.classList.remove("shake");void document.body.offsetWidth;document.body.classList.add("shake");dmgNum(innerWidth/2,180,"-"+d,"#ff8fa3")}}
  else if(/Guard|Harden|Shell|Drift|Vanish|Circle|Charge|Lure/.test(name)){e.block+=9;C_log(`🛡️ ${e.n} braces (+9 Block).`)}
  else{e.str+=2;C_log(`🔥 ${e.n} grows stronger (+2 Strength)!`)}
  if(e.vuln>0)e.vuln--;if(e.weak>0)e.weak--;
  if(S.hp<=0)return gameOver(false)}
 beginTurn(false);render();
}
function checkCombatEnd(){
 const C=S.combat;if(!C||C.foes.some(e=>e.hp>0))return false;
 S.stats.fights++;let gold=Math.round(ri(C.boss?0:C.elite?55:22,C.elite?85:42)*(hasRelic("coin")?1.25:1));
 S.gold+=gold;S.stats.goldEarned+=gold;
 if(hasRelic("pearl"))S.hp=clamp(S.hp+4,0,S.maxHp);
 if(rng()<.35&&S.potions.length<3){const p=pick(POTIONS).id;S.potions.push(p);toast(`🧪 Found a potion: ${POTIONS.find(x=>x.id===p).n}`)}
 const nChoices=hasRelic("lantern")?4:3,choices=[];
 while(choices.length<nChoices){const roll=rng();const pool=CARDS.filter(c=>c.r===(roll<.55?"common":roll<.88?"uncommon":"rare"));
  const c=pick(pool);if(!choices.includes(c.id))choices.push(c.id)}
 S.reward={gold,choices,elite:C.elite,boss:C.boss,relic:C.elite?gainRelic(true):null};
 S.combat=null;sfx.win();
 if(C.boss)return gameOver(true);
 screen="reward";render();return true;
}
function gainRelic(silent){const left=RELICS.filter(r=>!S.relics.includes(r.id));if(!left.length)return null;
 const r=pick(left);S.relics.push(r.id);if(r.id==="tank"){S.maxHp+=12;S.hp+=12}
 if(!silent)toast(`${r.art} Relic gained: ${r.n}`);return r}
function usePotion(i){const id=S.potions[i];if(!id)return;
 if(id==="hp")S.hp=clamp(S.hp+12,0,S.maxHp);
 else if(screen==="combat"&&S.combat){const C=S.combat;
  if(id==="block")C.block+=14;else if(id==="energy")C.energy+=2;else if(id==="draw")drawCards(3);
  else if(id==="str")C.str+=2;else if(id==="dmg"){const e=C.foes[selectedEnemy];if(e&&e.hp>0)hurtEnemy(e,16,document.querySelector(`[data-foe="${selectedEnemy}"]`))}
  C_log(`🧪 Used ${POTIONS.find(p=>p.id===id).n}.`)}
 else{toast("🧪 Save that for combat!");return}
 S.potions.splice(i,1);sfx.coin();
 if(screen==="combat"&&checkCombatEnd())return;render()}

function renderCombat(){
 const C=S.combat;
 app.innerHTML=topbar()+`<div class="arena">
  <div class="fighter"><div class="avatar">🤿</div><h3 style="margin:4px">You · Salvage Diver</h3>
   <div class="hpbar"><div class="hpfill" style="width:${100*S.hp/S.maxHp}%"></div><div class="hptext">❤️ ${S.hp}/${S.maxHp}</div></div>
   <div><span class="status">⚡ Energy ${C.energy}/3</span><span class="status">🛡️ Block ${C.block}</span>${C.str?`<span class="status">💪 Strength ${C.str}</span>`:""}</div>
   <p class="small">Turn ${C.turn} · Draw ${C.draw.length} · Discard ${C.discard.length} · Exhaust ${C.exhaust.length}</p>
   <button class="btn gold" id="endTurn" style="font-size:18px">End Turn ⏭️ <span class="kbd">Space</span></button></div>
  <div><div class="enemies">${C.foes.map((e,i)=>e.hp<=0?`<div class="fighter enemy" style="opacity:.35"><div class="avatar">💀</div><h3>${esc(e.n)}</h3><p class="small">Salvaged!</p></div>`:
   `<div class="fighter enemy targetable ${i===selectedEnemy?"selected":""}" data-foe="${i}" tabindex="0" role="button" aria-label="Target ${esc(e.n)}">
    <div><span class="intent">${intent(e)}</span></div><div class="avatar">${e.art}</div><h3 style="margin:4px">${esc(e.n)}${i===selectedEnemy?" 🎯":""}</h3>
    <div class="hpbar"><div class="hpfill" style="width:${100*e.hp/e.maxHp}%"></div><div class="hptext">❤️ ${e.hp}/${e.maxHp}</div></div>
    <div>${e.block?`<span class="status">🛡️ ${e.block}</span>`:""}${e.vuln?`<span class="status">🎯 Vulnerable ${e.vuln}</span>`:""}${e.weak?`<span class="status">🫠 Weak ${e.weak}</span>`:""}${e.poison?`<span class="status">🧪 Corrosion ${e.poison}</span>`:""}${e.str?`<span class="status">💪 +${e.str}</span>`:""}</div></div>`).join("")}</div>
   <div class="log" style="margin-top:14px">${C.log.slice(-6).map(esc).join("<br>")}</div></div></div>
 <div class="center small">Click an enemy to target it, then click a card (or press 1–9).</div>
 <div class="hand">${C.hand.map((inst,i)=>cardHTML(inst,`data-card="${i}" ${cardDef(inst).c>C.energy?"disabled":""}`)).join("")||'<p class="small">No cards in hand — end your turn.</p>'}</div>`;
 bindTop();$("#endTurn").onclick=endTurn;
 document.querySelectorAll("[data-foe]").forEach(el=>{const sel=()=>{selectedEnemy=+el.dataset.foe;sfx.play();render()};el.onclick=sel;el.onkeydown=e=>{if(e.key==="Enter")sel()}});
 document.querySelectorAll("[data-card]").forEach(b=>b.onclick=()=>playCard(+b.dataset.card,b));
 const log=$(".log");if(log)log.scrollTop=9999;
}
function renderReward(){
 const R=S.reward;
 app.innerHTML=topbar()+`<div class="panel center" style="margin-top:18px"><h2>🎁 Salvage recovered!</h2>
 <p>+<b style="color:#ffe66d">${R.gold} gold</b>${R.relic?` · Relic: <b>${R.relic.art} ${esc(R.relic.n)}</b> — ${esc(R.relic.desc)}`:""}</p>
 <p class="small">Draft one card into your deck — or skip to keep it lean.</p>
 <div class="rewardCards">${R.choices.map(id=>cardHTML({id,up:0},`data-draft="${id}"`)).join("")}</div>
 <p><button class="btn ghost" id="skip">Skip card →</button></p></div>`;
 bindTop();
 document.querySelectorAll("[data-draft]").forEach(b=>b.onclick=()=>{S.deck.push({id:b.dataset.draft,up:0});toast(`🃏 Added ${byId(b.dataset.draft).n}`);sfx.coin();screen="map";render()});
 $("#skip").onclick=()=>{screen="map";render()};
}

/* ---------- shop / rest / events ---------- */
function price(base){return Math.round(base*(hasRelic("map")?.8:1))}
function openShop(){
 const cards=[];while(cards.length<4){const c=pick(CARDS);if(!cards.includes(c.id))cards.push(c.id)}
 S.shop={cards:cards.map(id=>({id,price:price(byId(id).r==="rare"?150:byId(id).r==="uncommon"?95:60),sold:false})),
  relic:RELICS.some(r=>!S.relics.includes(r.id))?{...pick(RELICS.filter(r=>!S.relics.includes(r.id))),price:price(160),sold:false}:null,
  potion:{...pick(POTIONS),price:price(45),sold:false},removePrice:price(75),removed:false};
 screen="shop";render();
}
function renderShop(){const sh=S.shop;
 app.innerHTML=topbar()+`<div class="panel" style="margin-top:18px"><h2 class="center">🛒 The Sunken Bazaar</h2>
 <p class="center small">A hermit crab in a bow tie accepts only gold. You have <b style="color:#ffe66d">${S.gold} gold</b>.</p>
 <div class="rewardCards">${sh.cards.map((it,i)=>`<div class="shopItem">${cardHTML({id:it.id,up:0},it.sold||S.gold<it.price?"disabled":"")}<div class="price">${it.sold?"SOLD":"🪙 "+it.price}</div>${it.sold?"":`<button class="btn" data-buy="${i}" ${S.gold<it.price?"disabled":""}>Buy</button>`}</div>`).join("")}</div>
 <div class="grid cols3" style="margin-top:18px">
  <div class="panel center"><div style="font-size:52px">${sh.relic?sh.relic.art:"—"}</div><h3>${sh.relic?esc(sh.relic.n):"No relics left"}</h3><p class="small">${sh.relic?esc(sh.relic.desc):""}</p>${sh.relic&&!sh.relic.sold?`<button class="btn gold" id="buyRelic" ${S.gold<sh.relic.price?"disabled":""}>Buy · 🪙 ${sh.relic.price}</button>`:"<p class='small'>SOLD</p>"}</div>
  <div class="panel center"><div style="font-size:52px">${sh.potion.art}</div><h3>${esc(sh.potion.n)}</h3><p class="small">${esc(sh.potion.desc)}</p>${!sh.potion.sold?`<button class="btn gold" id="buyPotion" ${S.gold<sh.potion.price||S.potions.length>=3?"disabled":""}>Buy · 🪙 ${sh.potion.price}</button>`:"<p class='small'>SOLD</p>"}</div>
  <div class="panel center"><div style="font-size:52px">✂️</div><h3>Card Removal</h3><p class="small">Thin your deck: remove one card forever.</p>${!sh.removed?`<button class="btn danger" id="removeCard" ${S.gold<sh.removePrice?"disabled":""}>Remove · 🪙 ${sh.removePrice}</button>`:"<p class='small'>Done.</p>"}</div>
 </div><p class="center"><button class="btn gold" id="leaveShop" style="font-size:18px">Leave shop →</button></p></div>`;
 bindTop();
 document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{const it=sh.cards[+b.dataset.buy];S.gold-=it.price;it.sold=true;S.deck.push({id:it.id,up:0});sfx.coin();render()});
 const br=$("#buyRelic");if(br)br.onclick=()=>{S.gold-=sh.relic.price;sh.relic.sold=true;S.relics.push(sh.relic.id);if(sh.relic.id==="tank"){S.maxHp+=12;S.hp+=12}sfx.coin();render()};
 const bp=$("#buyPotion");if(bp)bp.onclick=()=>{S.gold-=sh.potion.price;sh.potion.sold=true;S.potions.push(sh.potion.id);sfx.coin();render()};
 const rc=$("#removeCard");if(rc)rc.onclick=()=>pickCard("✂️ Choose a card to remove forever",inst=>{S.deck.splice(S.deck.indexOf(inst),1);S.gold-=sh.removePrice;sh.removed=true;screen="shop";render()});
 $("#leaveShop").onclick=()=>{screen="map";render()};
}
function pickCard(title,cb,filter=()=>true){
 const m=document.createElement("div");m.className="modal";
 m.innerHTML=`<div class="panel"><h2>${title}</h2><div class="deckGrid">${S.deck.map((inst,i)=>filter(inst)?cardHTML(inst,`data-pick="${i}"`):"").join("")}</div>
 <p><button class="btn ghost" id="cancelPick">Cancel</button></p></div>`;
 document.body.appendChild(m);
 m.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{m.remove();cb(S.deck[+b.dataset.pick])});
 m.querySelector("#cancelPick").onclick=()=>m.remove();
}
function renderRest(){
 app.innerHTML=topbar()+`<div class="panel center" style="margin-top:18px"><div style="font-size:84px">🏕️</div><h2>Airlock Rest</h2>
 <p class="small">Warm light, dry socks, a kettle that somehow works at 4,000 metres. Hull ${S.hp}/${S.maxHp}.</p>
 <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
  <button class="btn gold" id="heal" style="font-size:18px">😴 Rest — heal ${Math.round(S.maxHp*.3)} HP</button>
  <button class="btn" id="upgrade" style="font-size:18px">🔨 Upgrade a card</button></div></div>`;
 bindTop();
 $("#heal").onclick=()=>{S.hp=clamp(S.hp+Math.round(S.maxHp*.3),0,S.maxHp);toast("😴 Rested. Hull patched.");sfx.win();screen="map";render()};
 $("#upgrade").onclick=()=>pickCard("🔨 Choose a card to upgrade",inst=>{inst.up=1;toast(`🔨 Upgraded ${byId(inst.id).n}!`);sfx.coin();screen="map";render()},inst=>!inst.up);
}
const EVENTS=[
 {art:"🚢",t:"The Wreck of the SS Lullaby",b:"A nursery rhyme drifts from a flooded cabin. A music box glitters inside — so does something with too many teeth.",opts:[
  ["🎵 Take the music box (+70 gold, lose 6 HP)",()=>{S.gold+=70;S.hp-=6;return"You grab it and swim. The singing follows you for a while."}],
  ["🤿 Leave it sleeping (heal 8)",()=>{S.hp=clamp(S.hp+8,0,S.maxHp);return"Some salvage isn't worth it. You rest in the quiet."}]]},
 {art:"🐢",t:"Ancient Turtle",b:"A turtle the size of a bus regards you. Scars spell something almost like a map.",opts:[
  ["🗺️ Follow the scars (gain a relic)",()=>{const r=gainRelic(true);return r?`It leads you to ${r.art} ${r.n}.`:"It leads you in a circle. Rude."}],
  ["🥬 Share your rations (heal 14)",()=>{S.hp=clamp(S.hp+14,0,S.maxHp);return"It blesses your air tanks. Somehow."}]]},
 {art:"🎰",t:"Sunken Slot Machine",b:"It still works. Of course it still works. JACKPOT blinks in the dark.",opts:[
  ["🪙 Pull for 40 gold",()=>{if(S.gold<40)return"You can't afford the pull.";S.gold-=40;if(rng()<.45){S.gold+=140;return"🎉 JACKPOT! +140 gold rains down!"}return"🍋🍋🦀 Nothing. The crab laughs."}],
  ["🚶 Swim on",()=> "You keep your gold and your dignity."] ]},
 {art:"🧜",t:"The Cartographer",b:"A merfolk cartographer offers to redraw your fate — for a memory (one card) or a fee.",opts:[
  ["🃏 Trade a random card for a rare",()=>{const i=ri(0,S.deck.length-1);const old=S.deck[i];const rare=pick(CARDS.filter(c=>c.r==="rare"));S.deck[i]={id:rare.id,up:0};return`Your ${byId(old.id).n} becomes ${rare.n}!`}],
  ["🪙 Pay 50 gold to upgrade a card",()=>{if(S.gold<50)return"Not enough gold.";S.gold-=50;const c=S.deck.find(x=>!x.up);if(c)c.up=1;return"She inks it in gold leaf. Upgraded!"}]]},
 {art:"🌋",t:"Thermal Vent Spa",b:"Mineral water, perfect temperature, faint smell of destiny.",opts:[
  ["♨️ Soak (+10 Max HP, heal 10)",()=>{S.maxHp+=10;S.hp=clamp(S.hp+10,0,S.maxHp);return"You emerge tougher. And pruney."}],
  ["🔥 Bottle the heat (gain Shock Charge)",()=>{if(S.potions.length<3)S.potions.push("dmg");return"You bottle pure geothermal spite."}]]},
 {art:"👻",t:"Ghost Diver",b:"A translucent diver salutes. 'Take my kit, kid. The Warden took the rest.'",opts:[
  ["🎒 Accept the kit (random upgraded card)",()=>{const c=pick(CARDS);S.deck.push({id:c.id,up:1});return`You gain ${c.n}+. He fades, smiling.`}],
  ["🕯️ Light a flare for him (heal 10)",()=>{S.hp=clamp(S.hp+10,0,S.maxHp);return"The light holds the dark back a little longer."}]]},
 {art:"🦀",t:"Crab Parliament",b:"Hundreds of crabs debate your fate in clicks. The Speaker offers a deal.",opts:[
  ["⚖️ Bribe the parliament (−60 gold, gain relic)",()=>{if(S.gold<60)return"The crabs demand more.";S.gold-=60;const r=gainRelic(true);return r?`Motion passed! You gain ${r.art} ${r.n}.`:"Motion passed, but the vault is empty."}],
  ["🗣️ Argue your case (50%: +90 gold)",()=>rng()<.5?(S.gold+=90,"Your closing clicks bring the house down. +90 gold!"):(S.hp-=5,"Contempt of crab. −5 HP.")] ]},
 {art:"🌀",t:"Whirlpool of Echoes",b:"Voices of past divers swirl: 'one more card… one more card…'",opts:[
  ["🌀 Dive in (draft a random card, lose 4 HP)",()=>{const c=pick(CARDS);S.deck.push({id:c.id,up:0});S.hp-=4;return`You surface clutching ${c.n}.`}],
  ["🧭 Anchor yourself (+40 gold)",()=>{S.gold+=40;return"You salvage what the whirlpool dropped. +40 gold."}]]},
];
function openEvent(){S.event=pick(EVENTS);screen="event";render()}
function renderEvent(){const ev=S.event;
 app.innerHTML=topbar()+`<div class="panel center" style="margin-top:18px;max-width:760px;margin-left:auto;margin-right:auto">
 <div style="font-size:88px">${ev.art}</div><h2>${esc(ev.t)}</h2><p style="font-size:18px;line-height:1.55">${esc(ev.b)}</p>
 <div id="evOpts" style="display:grid;gap:12px;max-width:520px;margin:18px auto">${ev.opts.map((o,i)=>`<button class="btn ${i?"ghost":"gold"}" data-ev="${i}" style="font-size:17px">${esc(o[0])}</button>`).join("")}</div></div>`;
 bindTop();
 document.querySelectorAll("[data-ev]").forEach(b=>b.onclick=()=>{const msg=ev.opts[+b.dataset.ev][1]();sfx.coin();
  if(S.hp<=0)return gameOver(false);
  $("#evOpts").innerHTML=`<p style="font-size:18px">${esc(msg)}</p><button class="btn gold" id="evGo">Continue the descent →</button>`;
  $("#evGo").onclick=()=>{screen="map";render()}});
}
function showDeck(){if(!S)return;const m=document.createElement("div");m.className="modal";
 m.innerHTML=`<div class="panel"><h2>🃏 Your deck (${S.deck.length} cards)</h2><div class="deckGrid">${[...S.deck].sort((a,b)=>byId(a.id).n.localeCompare(byId(b.id).n)).map(inst=>cardHTML(inst,"disabled")).join("")}</div>
 <p><button class="btn gold" onclick="this.closest('.modal').remove()">Close</button></p></div>`;
 document.body.appendChild(m);m.onclick=e=>{if(e.target===m)m.remove()}}
function gameOver(won){
 S.over=true;S.won=won;screen="over";
 const score=S.floor*100+S.stats.fights*150+S.gold+S.deck.length*10+(won?2000:0)+(S.asc?750:0);
 const hist=JSON.parse(localStorage.getItem("abyssal-history")||"[]");
 hist.push({seed:S.seed,won,floor:S.floor,score,asc:!!S.asc});localStorage.setItem("abyssal-history",JSON.stringify(hist.slice(-20)));
 won?sfx.win():sfx.lose();S.finalScore=score;render();
}
function renderOver(){const won=S.won;
 app.innerHTML=`<div class="panel center" style="margin-top:30px;max-width:780px;margin-left:auto;margin-right:auto">
 <div style="font-size:110px">${won?"👑":"💀"}</div>
 <h2>${won?"YOU HAULED THE CROWN TO DAYLIGHT!":"THE TRENCH KEEPS YOU"}</h2>
 <p style="font-size:18px">${won?"Sunlight. Air. A crown that hums with old songs. The salvage crews will tell this one forever.":`Your lamp dims at depth ${S.floor} of 15. Somewhere below, the Crown still glitters — dive again.`}</p>
 <div class="grid cols3" style="text-align:left;margin:18px 0">
  <div class="panel">🏆 Score<br><b style="font-size:28px">${S.finalScore}</b>${S.asc?"<br><span class='small'>incl. Ascension bonus</span>":""}</div>
  <div class="panel">⚔️ Fights won<br><b style="font-size:28px">${S.stats.fights}</b><br><span class="small">${S.stats.cards} cards played · ${S.stats.dmg} damage dealt</span></div>
  <div class="panel">🪙 Gold hauled<br><b style="font-size:28px">${S.stats.goldEarned}</b><br><span class="small">Seed ${esc(S.seed)} · deck of ${S.deck.length} · ${S.relics.length} relics</span></div>
 </div>
 <button class="btn gold" id="again" style="font-size:20px">↻ Dive again (same seed)</button>
 <button class="btn" id="fresh">🎲 New random dive</button>
 <button class="btn ghost" id="home">Title</button></div>`;
 $("#again").onclick=()=>newRun(S.seed,S.asc);
 $("#fresh").onclick=()=>newRun("dive-"+Math.floor(Math.random()*89999+10000),S.asc);
 $("#home").onclick=()=>{S=null;screen="title";render()};
}
function render(){
 if(screen==="title")renderTitle();
 else if(screen==="map")renderMap();
 else if(screen==="combat")renderCombat();
 else if(screen==="reward")renderReward();
 else if(screen==="shop")renderShop();
 else if(screen==="rest")renderRest();
 else if(screen==="event")renderEvent();
 else if(screen==="over")renderOver();
 window.scrollTo({top:0});
}
document.addEventListener("keydown",e=>{
 if(e.target.tagName==="INPUT"||e.target.tagName==="SELECT")return;
 if(e.key==="m"||e.key==="M"){muted=!muted;localStorage.setItem("abyssal-muted",muted?"1":"0");render()}
 if((e.key==="d"||e.key==="D")&&S)showDeck();
 if(screen==="combat"&&S.combat){
  if(e.key===" "){e.preventDefault();endTurn()}
  const n=parseInt(e.key);if(n>=1&&n<=9)playCard(n-1)}}
);
window.__abyssal={get state(){return S},get screen(){return screen},newRun,playCard,endTurn,enterNode,openShop,openEvent,startCombat,gameOver,CARDS,RELICS,EVENTS,POTIONS};
render();
