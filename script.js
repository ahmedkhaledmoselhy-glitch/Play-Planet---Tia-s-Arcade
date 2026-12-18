const $ = s => document.querySelector(s);
const modal=$("#gameModal"), gameArea=$("#gameArea"), totalStarsEl=$("#totalStars");
let totalStars=Number(localStorage.getItem("ppStars")||0), soundOn=true, audioContext, activeCleanup=null;
let played=new Set(JSON.parse(localStorage.getItem("ppPlayed")||"[]"));
let badges=new Set(JSON.parse(localStorage.getItem("ppBadges")||"[]"));
const badgeInfo=[["first","🌟 First star"],["brain","🧠 Brain boss"],["explorer","🎮 Game explorer"],["fruit","🍎 Fruit hero"],["quick","⚡ Quick hands"]];
function saveProgress(){localStorage.setItem("ppStars",totalStars);localStorage.setItem("ppPlayed",JSON.stringify([...played]));localStorage.setItem("ppBadges",JSON.stringify([...badges]));}
function renderProgress(){
 totalStarsEl.textContent=totalStars;const level=Math.floor(totalStars/10)+1, within=totalStars%10;
 $("#playerLevel").textContent=level;$("#levelProgress").style.width=(within*10)+"%";$("#progressText").textContent=`${within} / 10 stars to level ${level+1}`;$("#badgeCount").textContent=`🏅 ${badges.size} badges`;
 $("#badges").innerHTML=badgeInfo.map(([id,label])=>`<span class="badge ${badges.has(id)?"":"locked"}">${label}</span>`).join("");
 $("#dailyStatus").textContent=`${played.size} / 3 games${played.size>=3?" ✓":""}`;
}
function award(amount,game){totalStars+=amount;played.add(game);if(totalStars>0)badges.add("first");if(game==="memory"||game==="math"||game==="words")badges.add("brain");if(played.size>=3)badges.add("explorer");if(game==="catch"||game==="bug")badges.add("fruit");if(game==="reaction")badges.add("quick");saveProgress();renderProgress();beep(740,.16);}
renderProgress();
function beep(freq=540,duration=.08){if(!soundOn)return;try{audioContext=audioContext||new(window.AudioContext||window.webkitAudioContext)();let o=audioContext.createOscillator(),g=audioContext.createGain();o.connect(g);g.connect(audioContext.destination);o.frequency.value=freq;g.gain.setValueAtTime(.07,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);o.start();o.stop(audioContext.currentTime+duration);}catch(e){}}
$("#soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("#soundToggle").textContent=soundOn?"🔊":"🔇";if(soundOn)beep();});
function setPanel(k,t,i){$("#gameKicker").textContent=k;$("#gameTitle").textContent=t;$("#gameInstructions").textContent=i;}
function openGame(name){if(activeCleanup)activeCleanup();activeCleanup=null;modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";({memory:setupMemory,math:setupMath,catch:setupCatch,reaction:setupReaction,bug:setupBug,words:setupWords})[name]();}
function closeGame(){if(activeCleanup)activeCleanup();activeCleanup=null;modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";}
document.querySelectorAll("[data-game]").forEach(b=>b.addEventListener("click",()=>openGame(b.dataset.game)));
$("#closeGame").addEventListener("click",closeGame);$(".modal-backdrop").addEventListener("click",closeGame);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeGame();});
function result(emoji,title,message,reward,game,replay){gameArea.innerHTML=`<div class="result-box"><div class="result-emoji">${emoji}</div><h3>${title}</h3><p>${message}</p><p><strong>⭐ ${reward} stars earned!</strong></p><button class="game-action" id="replayButton">Play again</button></div>`;award(reward,game);$("#replayButton").addEventListener("click",replay);}
function setupMemory(){
 setPanel("PUZZLE TIME","Memory Match","Find all 6 matching pairs. Try to remember where each picture is!");
 const deck=["🐸","🚀","🍕","🐼","⚽","🦄","🐸","🚀","🍕","🐼","⚽","🦄"].sort(()=>Math.random()-.5);let first=null,lock=false,matches=0,moves=0,hide;
 gameArea.innerHTML=`<div class="game-stats"><span>🎯 Moves: <b id="moves">0</b></span><span>⭐ Pairs: <b id="pairs">0</b>/6</span></div><div class="memory-grid">${deck.map((e,i)=>`<button class="memory-tile" data-i="${i}">?</button>`).join("")}</div><div class="game-message" id="memoryMessage">Tap a card to flip it!</div>`;
 const tiles=[...gameArea.querySelectorAll(".memory-tile")];tiles.forEach(tile=>tile.addEventListener("click",()=>{if(lock||tile.classList.contains("flipped")||tile.classList.contains("matched"))return;let i=+tile.dataset.i;tile.textContent=deck[i];tile.classList.add("flipped");beep(480);if(!first){first=tile;return;}moves++;$("#moves").textContent=moves;if(deck[+first.dataset.i]===deck[i]){first.classList.add("matched");tile.classList.add("matched");first=null;matches++;$("#pairs").textContent=matches;$("#memoryMessage").textContent="Great match!";beep(680);if(matches===6)setTimeout(()=>result("🧠✨","Amazing memory!",`You found all the pairs in ${moves} moves!`,moves<=12?5:3,"memory",setupMemory),400);}else{lock=true;let old=first;first=null;$("#memoryMessage").textContent="Try another pair!";hide=setTimeout(()=>{old.textContent="?";tile.textContent="?";old.classList.remove("flipped");tile.classList.remove("flipped");lock=false;},850);}}));activeCleanup=()=>clearTimeout(hide);
}
function setupMath(){
 setPanel("BRAIN POWER","Number Ninja","Answer 10 questions. Addition and subtraction up to 20!");
 let q=0,score=0;function next(){if(q===10){result("🥷🏆","Ninja challenge complete!",`You got ${score} out of 10 right.`,score>=8?5:score>=5?3:1,"math",setupMath);return;}q++;let a=Math.ceil(Math.random()*10),b=Math.ceil(Math.random()*10),op=Math.random()>.5?"+":"-",left=op==="+"?a:Math.max(a,b),right=op==="+"?b:Math.min(a,b),answer=op==="+"?left+right:left-right;let opts=new Set([answer]);while(opts.size<4)opts.add(Math.max(0,answer+Math.floor(Math.random()*9)-4));gameArea.innerHTML=`<div class="game-stats"><span>❓ Question ${q}/10</span><span>⭐ Score: ${score}</span></div><div class="question">${left} ${op} ${right} = ?</div><div class="answer-grid">${[...opts].sort(()=>Math.random()-.5).map(n=>`<button class="answer-option" data-v="${n}">${n}</button>`).join("")}</div><div class="game-message" id="mathMessage">Choose your answer!</div>`;gameArea.querySelectorAll(".answer-option").forEach(btn=>btn.addEventListener("click",()=>{if(gameArea.dataset.answered)return;gameArea.dataset.answered="yes";let ok=+btn.dataset.v===answer;if(ok){score++;btn.classList.add("correct");$("#mathMessage").textContent="Brilliant! That's right!";beep(700);}else{btn.classList.add("wrong");$("#mathMessage").textContent=`Good try! The answer is ${answer}.`;beep(220);}gameArea.querySelectorAll(".answer-option").forEach(x=>x.disabled=true);let n=document.createElement("button");n.className="game-action";n.textContent=q===10?"See my score":"Next question →";n.onclick=next;gameArea.append(n);}));delete gameArea.dataset.answered;}next();activeCleanup=()=>{};
}
function setupCatch(){
 setPanel("ARCADE TIME","Fruit Catcher","Tap falling fruit to catch it. Avoid the bugs. You have 20 seconds!");
 gameArea.innerHTML=`<div class="game-stats"><span>⏱ Time: <b id="catchTime">20</b>s</span><span>🍎 Caught: <b id="catchScore">0</b></span></div><div class="catch-field" id="catchField"></div><div class="catch-help">Tap fruit to catch it. Watch out for bugs!</div>`;
 let field=$("#catchField"),score=0,time=20,ended=false,spawner,clock,frames=[];
 function spawn(){if(ended)return;let good=Math.random()>.2,item=document.createElement("button");item.className="catch-item";item.textContent=good?["🍎","🍊","🍓","🍐","🍇"][Math.floor(Math.random()*5)]:"🐛";item.style.left=(Math.random()*84+4)+"%";item.style.top="-38px";field.append(item);let y=-38,frame=setInterval(()=>{if(ended){clearInterval(frame);return;}y+=1.8+Math.random()*1.3;item.style.top=y+"px";if(y>field.clientHeight){clearInterval(frame);item.remove();}},25);frames.push(frame);item.onclick=()=>{if(ended)return;clearInterval(frame);item.remove();score=good?score+1:Math.max(0,score-2);$("#catchScore").textContent=score;beep(good?650:180);};}
 function finish(){if(ended)return;ended=true;clearInterval(spawner);clearInterval(clock);frames.forEach(clearInterval);field.innerHTML="";result("🍓🎉","Fruit-tastic!",`You caught ${score} fruits!`,score>=15?5:score>=8?3:1,"catch",setupCatch);}
 spawner=setInterval(spawn,650);clock=setInterval(()=>{time--;$("#catchTime").textContent=time;if(time<=0)finish();},1000);activeCleanup=()=>{ended=true;clearInterval(spawner);clearInterval(clock);frames.forEach(clearInterval);};
}
function setupReaction(){
 setPanel("QUICK GAME","Lightning Tap","Wait for the button to turn GREEN. Then tap as quickly as you can!");
 gameArea.innerHTML=`<div class="game-stats"><span>⚡ Reflex test</span><span>🏁 One round</span></div><button class="reaction-pad waiting" id="reactionPad">Wait for green…</button><div class="game-message" id="reactionMessage">Don't tap too early!</div>`;
 let pad=$("#reactionPad"),state="waiting",start=0,timeout,done=false;
 timeout=setTimeout(()=>{if(done)return;state="go";start=performance.now();pad.className="reaction-pad go";pad.textContent="TAP NOW!";$("#reactionMessage").textContent="GO GO GO!";beep(800);},1800+Math.random()*2500);
 pad.onclick=()=>{if(done)return;if(state==="waiting"){done=true;clearTimeout(timeout);pad.textContent="Too early!";$("#reactionMessage").textContent="Oops! Wait until it turns green.";pad.className="reaction-pad waiting";let b=document.createElement("button");b.className="game-action";b.textContent="Try again";b.onclick=setupReaction;gameArea.append(b);beep(180);return;}done=true;let ms=Math.round(performance.now()-start),reward=ms<350?5:ms<650?3:1;result("⚡","Lightning fast!",`Your reaction time was ${ms} milliseconds!`,reward,"reaction",setupReaction);};
 activeCleanup=()=>{done=true;clearTimeout(timeout);};
}
function setupBug(){
 setPanel("ARCADE TIME","Bug Bop","Tap as many friendly bugs as you can in 15 seconds. Don't tap the snail!");
 gameArea.innerHTML=`<div class="game-stats"><span>⏱ Time: <b id="bugTime">15</b>s</span><span>🐞 Bops: <b id="bugScore">0</b></span></div><div class="bug-grid">${Array.from({length:9},(_,i)=>`<button class="bug-hole" data-i="${i}">🌱</button>`).join("")}</div><div class="game-message">Ready, set, bop!</div>`;
 let holes=[...gameArea.querySelectorAll(".bug-hole")],score=0,time=15,ended=false,current=-1,spawn,clock;
 function pop(){holes.forEach(h=>h.textContent="🌱");let i=Math.floor(Math.random()*9);current=i;holes[i].textContent=Math.random()>.18?"🐞":"🐌";}
 holes.forEach((h,i)=>h.onclick=()=>{if(ended||i!==current)return;if(h.textContent==="🐞"){score++;beep(680);}else if(h.textContent==="🐌"){score=Math.max(0,score-2);beep(170);}else return;$("#bugScore").textContent=score;h.textContent="🌱";current=-1;});
 pop();spawn=setInterval(pop,700);clock=setInterval(()=>{time--;$("#bugTime").textContent=time;if(time<=0){ended=true;clearInterval(spawn);clearInterval(clock);result("🐞✨","Bug bop champion!",`You bopped ${score} friendly bugs!`,score>=15?5:score>=8?3:1,"bug",setupBug);}},1000);activeCleanup=()=>{ended=true;clearInterval(spawn);clearInterval(clock);};
}
function setupWords(){
 setPanel("WORD PLAY","Word Scramble","Unscramble the letters to make a word. Pick the letters in the right order!");
 const words=[["CAT","🐱"],["SUN","☀️"],["DOG","🐶"],["FISH","🐠"],["STAR","⭐"],["MOON","🌙"],["CAKE","🎂"],["TREE","🌳"],["FROG","🐸"],["BOOK","📚"]];
 let round=0,score=0,chosen=[];
 function next(){if(round===8){result("🔤🎉","Word wizard!",`You solved ${score} out of 8 words!`,score>=7?5:score>=4?3:1,"words",setupWords);return;}round++;chosen=[];let [word,emoji]=words[Math.floor(Math.random()*words.length)];let letters=word.split("").sort(()=>Math.random()-.5);if(letters.join("")===word)letters.reverse();render(word,emoji,letters);}
 function render(word,emoji,letters){gameArea.innerHTML=`<div class="game-stats"><span>🔤 Word ${round}/8</span><span>⭐ Score: ${score}</span></div><div class="question">${emoji}</div><div class="word-slots" id="wordSlots">${word.split("").map((_,i)=>`<span class="letter-slot" data-slot="${i}"></span>`).join("")}</div><div class="letter-bank">${letters.map((l,i)=>`<button class="letter-button" data-letter="${i}">${l}</button>`).join("")}</div><div class="game-message" id="wordMessage">Tap letters in the right order!</div><button class="game-action" id="clearWord">Clear letters</button>`;
 let slots=[...gameArea.querySelectorAll(".letter-slot")],buttons=[...gameArea.querySelectorAll(".letter-button")];
 function draw(){slots.forEach((s,i)=>s.textContent=chosen[i]?.letter||"");buttons.forEach((b,i)=>b.disabled=chosen.some(c=>c.index===i));}
 buttons.forEach((b,i)=>b.onclick=()=>{if(chosen.length>=word.length)return;chosen.push({letter:b.textContent,index:i});draw();if(chosen.length===word.length){let answer=chosen.map(c=>c.letter).join("");if(answer===word){score++;$("#wordMessage").textContent="Correct! You're a word wizard!";beep(730);let nextBtn=document.createElement("button");nextBtn.className="game-action";nextBtn.textContent="Next word →";nextBtn.onclick=next;gameArea.append(nextBtn);}else{$("#wordMessage").textContent="Almost! Try again or clear your letters.";beep(220);}}});
 $("#clearWord").onclick=()=>{chosen=[];draw();$("#wordMessage").textContent="Have another go!";};
 }
 next();activeCleanup=()=>{};
}
