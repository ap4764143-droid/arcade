(() => {
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const modal=$("#gameModal"), canvas=$("#gameCanvas"), ctx=canvas.getContext("2d");
const intro=$("#gameIntro"), overlay=$("#gameOverlay"), memoryBoard=$("#memoryBoard"), puzzleBoard=$("#puzzleBoard");
let activeGame=null, raf=0, lastTime=0, soundOn=true, audioCtx=null, score=0, bests=JSON.parse(localStorage.getItem("anshArcadeBests")||"{}");
const gameInfo={
 snake:{title:"Snake Game",icon:"▦",desc:"Collect the glowing food. Avoid walls and your own tail.",instructions:"Arrow keys / WASD to move. On mobile, use the direction pad.",status:"GROW YOUR SNAKE"},
 space:{title:"Space Shooter",icon:"✦",desc:"Pilot your ship and blast incoming enemy ships.",instructions:"Move with ← → or A / D. Press SPACE to fire.",status:"DEFEND THE GALAXY"},
 "2048":{title:"2048 Puzzle",icon:"▧",desc:"Slide matching numbers together and reach 2048.",instructions:"Use arrow keys or WASD. Swipe on mobile.",status:"MERGE YOUR WAY UP"},
 flappy:{title:"Flappy Flight",icon:"◆",desc:"Tap, click or press SPACE to fly through the gaps.",instructions:"Press SPACE, click or tap to flap.",status:"KEEP YOUR WINGS UP"},
 memory:{title:"Memory Match",icon:"◈",desc:"Find all matching pairs in as few moves as possible.",instructions:"Tap two cards to find a matching pair.",status:"TRAIN YOUR MEMORY"},
 tictactoe:{title:"ANSH TIC TAC TOE",icon:"×",desc:"Choose two-player mode or challenge the computer.",instructions:"Full Signature Edition · 2 Players · Vs Computer · Undo · Scoreboard",status:"THINK · PLAY · WIN"},
 brick:{title:"Brick Breaker",icon:"▤",desc:"Bounce the ball and clear the wall of bricks.",instructions:"Move with ← → / A / D or move your mouse.",status:"BREAK EVERY BRICK"}
};
function beep(freq=440,duration=.07,type="sine"){if(!soundOn)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}}
function setScore(n){score=Math.max(0,Math.floor(n));$("#gameScore").textContent=String(score).padStart(3,"0");const key=activeGame||"none";if(score>(bests[key]||0)){bests[key]=score;localStorage.setItem("anshArcadeBests",JSON.stringify(bests));$("#bestScore").textContent=String(score).padStart(3,"0")}}
function setStatus(t){$("#gameStatus").textContent=t}
function showIntro(show=true){
 intro.hidden=!show;intro.style.display=show?"grid":"none";
 overlay.hidden=true;overlay.style.display="none";
 canvas.style.display="none";
 memoryBoard.hidden=true;memoryBoard.style.display="none";
 puzzleBoard.hidden=true;puzzleBoard.style.display="none";
 const frame=$("#ticTacToeFrame");if(frame)frame.hidden=true;
 $(".game-toolbar").style.display="";$(".game-window-foot").style.display="";
}
function stopLoop(){cancelAnimationFrame(raf);raf=0}
function openGame(id){activeGame=id;const info=gameInfo[id];modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$("#modalTitle").textContent=info.title;$("#introIcon").textContent=info.icon;$("#introTitle").textContent="Ready to play?";$("#introText").textContent=info.desc;$("#gameInstructions").textContent=info.instructions;$("#scoreLabel").textContent=id==="memory"?"MOVES":"SCORE";$("#bestScore").textContent=String(bests[id]||0).padStart(3,"0");setScore(0);setStatus("READY WHEN YOU ARE");showIntro(id!=="tictactoe");stopLoop();if(id==="tictactoe"){const frame=$("#ticTacToeFrame");frame.src="games/tic-tac-toe/index.html";frame.hidden=false;$(".game-toolbar").style.display="none";$(".game-window-foot").style.display="none";}}
function closeGame(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";stopLoop();activeGame=null}
function finishGame(win=false,message="Game over"){
 stopLoop();setStatus(win?"CHALLENGE COMPLETE":"ROUND OVER");
 $("#overlayIcon").textContent=win?"✦":"×";
 $("#overlayTitle").textContent=win?"You did it!":message;
 $("#overlayText").textContent=win?"That was a great run. Ready for another?":"Your score: "+score+" · Give it another shot.";
 overlay.hidden=false;overlay.style.display="grid";
 beep(win?720:180,.18,win?"sine":"triangle");
}
function prepCanvas(){
 canvas.style.display="block";
 intro.hidden=true;intro.style.display="none";
 overlay.hidden=true;overlay.style.display="none";
 memoryBoard.hidden=true;memoryBoard.style.display="none";
 puzzleBoard.hidden=true;puzzleBoard.style.display="none";
}
function startGame(){stopLoop();setScore(0);setStatus(gameInfo[activeGame].status);prepCanvas();if(activeGame==="snake")initSnake();if(activeGame==="space")initSpace();if(activeGame==="2048")init2048();if(activeGame==="flappy")initFlappy();if(activeGame==="memory")initMemory();if(activeGame==="brick")initBrick()}
$("#startGame").addEventListener("click",startGame);$("#restartGame").addEventListener("click",()=>{if(activeGame==="tictactoe"){const f=$("#ticTacToeFrame");f.src="games/tic-tac-toe/index.html";}else if(activeGame)startGame()});$("#playAgain").addEventListener("click",startGame);$("#closeGame").addEventListener("click",closeGame);$("#modalBackdrop").addEventListener("click",closeGame);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeGame()});
$$("[data-game]").forEach(b=>b.addEventListener("click",()=>openGame(b.dataset.game)));
$("#soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("#soundToggle").textContent=soundOn?"♫":"♪";$("#soundToggle").style.opacity=soundOn?"1":".45";beep(550)});
$$(".filter").forEach(btn=>btn.addEventListener("click",()=>{$$(".filter").forEach(b=>b.classList.remove("active"));btn.classList.add("active");filterCards()}));
$("#gameSearch").addEventListener("input",filterCards);
function filterCards(){const cat=$(".filter.active").dataset.filter,q=$("#gameSearch").value.toLowerCase().trim();let count=0;$$(".game-card").forEach(c=>{const okCat=cat==="all"||c.dataset.category.split(" ").includes(cat),okQ=c.dataset.name.includes(q);c.style.display=okCat&&okQ?"":"none";if(okCat&&okQ)count++});$("#noResults").hidden=count>0}
let keyState={};
document.addEventListener("keydown",e=>{keyState[e.key.toLowerCase()]=true;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)&&modal.classList.contains("open"))e.preventDefault()});
document.addEventListener("keyup",e=>keyState[e.key.toLowerCase()]=false);
$$(".mobile-controls button").forEach(b=>{b.addEventListener("click",()=>{const d=b.dataset.dir;if(activeGame==="snake")snakeTurn(d);if(activeGame==="flappy")flap();if(activeGame==="2048")move2048(d);if(activeGame==="space")shipMove(d);if(activeGame==="brick")paddleMove(d)})});
function loop(fn){lastTime=0;const tick=t=>{if(!activeGame)return;const dt=Math.min((t-lastTime)/1000||0,.04);lastTime=t;fn(dt);if(activeGame)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function clear(bg="#09130d"){ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height)}
function text(t,x,y,size=16,color="#b6f36b",align="left"){ctx.fillStyle=color;ctx.font=`${size}px "DM Mono", monospace`;ctx.textAlign=align;ctx.fillText(t,x,y)}

/* SNAKE */
let snake,dir,nextDir,food,snakeTick,snakeElapsed,snakeStarted=false;
function snakeTurn(d){
 const map={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},v=map[d];
 if(!v||activeGame!=="snake")return;
 if(!snakeStarted){
   dir=v;nextDir=v;snakeStarted=true;setStatus("SNAKE IN MOTION");runSnakeLoop();return;
 }
 if(!(v[0]===-dir[0]&&v[1]===-dir[1]))nextDir=v;
}
function initSnake(){
 canvas.width=600;canvas.height=440;
 snake=[{x:8,y:8},{x:7,y:8},{x:6,y:8}];dir=[1,0];nextDir=[1,0];
 snakeTick=0;snakeElapsed=0;snakeStarted=false;placeFood();drawSnake();
 setStatus("PRESS A DIRECTION TO START");
}
function runSnakeLoop(){
 loop(dt=>{
   snakeElapsed+=dt;snakeTick+=dt;
   if(snakeTick>.12){
     snakeTick=0;dir=nextDir;
     const h={x:snake[0].x+dir[0],y:snake[0].y+dir[1]};
     const hitsBody=snake.slice(0,-1).some(p=>p.x===h.x&&p.y===h.y);
     if(h.x<0||h.y<0||h.x>=20||h.y>=14||hitsBody){finishGame(false,"Snake collided");return}
     snake.unshift(h);
     if(h.x===food.x&&h.y===food.y){setScore(score+10);beep(620);placeFood()}else snake.pop();
     drawSnake();
   }
 });
}
function placeFood(){do{food={x:Math.floor(Math.random()*20),y:Math.floor(Math.random()*14)}}while(snake&&snake.some(p=>p.x===food.x&&p.y===food.y))}
function drawSnake(){clear();const s=30,ox=0,oy=10;ctx.strokeStyle="#1a2c20";for(let x=0;x<=600;x+=s){ctx.beginPath();ctx.moveTo(x,oy);ctx.lineTo(x,430);ctx.stroke()}for(let y=oy;y<=430;y+=s){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(600,y);ctx.stroke()}rounded(food.x*s+8,food.y*s+oy+8,14,14,5,"#f49a69");snake.forEach((p,i)=>rounded(p.x*s+3,p.y*s+oy+3,24,24,7,i===0?"#d3ff91":"#78bd4c"));text("SNAKE / SURVIVAL",15,25,10,"#718a75")}
document.addEventListener("keydown",e=>{if(activeGame!=="snake")return;const m={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};if(m[e.key.toLowerCase()])snakeTurn(m[e.key.toLowerCase()])});

/* SPACE SHOOTER */
let ship,bullets,enemies,spawnTimer,spaceTime,spaceKeys;
function shipMove(d){if(!ship)return;if(d==="left")ship.x-=28;if(d==="right")ship.x+=28;ship.x=Math.max(20,Math.min(620,ship.x))}
function initSpace(){canvas.width=640;canvas.height=440;ship={x:320,y:390};bullets=[];enemies=[];spawnTimer=0;spaceTime=0;spaceKeys=0;loop(dt=>{spaceTime+=dt;spawnTimer+=dt;if(keyState.arrowleft||keyState.a)shipMove("left");if(keyState.arrowright||keyState.d)shipMove("right");if(keyState[" "]&&spaceTime-spaceKeys>.23){bullets.push({x:ship.x,y:ship.y-18});spaceKeys=spaceTime;beep(500,.04,"square")}if(spawnTimer>Math.max(.35,1.1-spaceTime*.008)){spawnTimer=0;enemies.push({x:25+Math.random()*590,y:-20,v:65+Math.random()*45+spaceTime*2})}bullets.forEach(b=>b.y-=380*dt);enemies.forEach(e=>e.y+=e.v*dt);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];let hit=bullets.findIndex(b=>Math.hypot(b.x-e.x,b.y-e.y)<22);if(hit>=0){bullets.splice(hit,1);enemies.splice(i,1);setScore(score+10);beep(300,.07,"triangle")}else if(e.y>425||Math.hypot(ship.x-e.x,ship.y-e.y)<22){finishGame(false,"Ship destroyed");return}}bullets=bullets.filter(b=>b.y>0);drawSpace()})}
function drawSpace(){clear("#07111a");for(let i=0;i<45;i++){const x=(i*97)%640,y=(i*53+spaceTime*22)%440;ctx.fillStyle="#8dbba055";ctx.fillRect(x,y,2,2)}ctx.fillStyle="#b6f36b";ctx.beginPath();ctx.moveTo(ship.x,ship.y-19);ctx.lineTo(ship.x-15,ship.y+16);ctx.lineTo(ship.x,ship.y+9);ctx.lineTo(ship.x+15,ship.y+16);ctx.closePath();ctx.fill();bullets.forEach(b=>{ctx.fillStyle="#d5ff9b";ctx.fillRect(b.x-2,b.y-8,4,14)});enemies.forEach(e=>{ctx.fillStyle="#ef9a72";ctx.beginPath();ctx.moveTo(e.x,e.y-14);ctx.lineTo(e.x+14,e.y);ctx.lineTo(e.x,e.y+14);ctx.lineTo(e.x-14,e.y);ctx.closePath();ctx.fill()});text("SECTOR 01 / ELIMINATE HOSTILES",14,22,10,"#8aa7a0")}

/* 2048 */
let board2048,won2048;
function init2048(){canvas.style.display="none";puzzleBoard.hidden=false;puzzleBoard.style.display="grid";won2048=false;board2048=Array(16).fill(0);addTile();addTile();render2048();setScore(0)}
function addTile(){const empty=board2048.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(empty.length)board2048[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4}
function render2048(){puzzleBoard.innerHTML="";board2048.forEach(v=>{const d=document.createElement("div");d.className="puzzle-cell"+(v?" v"+Math.min(v,2048):"");d.textContent=v||"";puzzleBoard.appendChild(d)})}
function move2048(direction){if(activeGame!=="2048"||!board2048)return;let changed=false, gained=0;for(let r=0;r<4;r++){let ids=Array.from({length:4},(_,c)=>direction==="left"?r*4+c:direction==="right"?r*4+3-c:direction==="up"?c*4+r:(3-c)*4+r);let vals=ids.map(i=>board2048[i]).filter(Boolean),out=[];for(let i=0;i<vals.length;i++){if(vals[i]===vals[i+1]){out.push(vals[i]*2);gained+=vals[i]*2;i++}else out.push(vals[i])}while(out.length<4)out.push(0);ids.forEach((id,i)=>{if(board2048[id]!==out[i])changed=true;board2048[id]=out[i]})}if(changed){addTile();setScore(score+gained);render2048();beep(380);if(board2048.includes(2048)&&!won2048){won2048=true;setStatus("2048 TILE REACHED!")}if(!canMove2048())finishGame(false,"No more moves")}}
function canMove2048(){for(let i=0;i<16;i++){if(!board2048[i])return true;if(i%4<3&&board2048[i]===board2048[i+1])return true;if(i<12&&board2048[i]===board2048[i+4])return true}return false}
document.addEventListener("keydown",e=>{if(activeGame!=="2048")return;const m={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};if(m[e.key.toLowerCase()])move2048(m[e.key.toLowerCase()])});
let touchStart=null;puzzleBoard.addEventListener("touchstart",e=>{touchStart=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});puzzleBoard.addEventListener("touchend",e=>{if(!touchStart)return;const dx=e.changedTouches[0].clientX-touchStart[0],dy=e.changedTouches[0].clientY-touchStart[1];if(Math.max(Math.abs(dx),Math.abs(dy))>25)move2048(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));touchStart=null},{passive:true});

/* FLAPPY */
let bird,flapPipes,flapTime,flapStarted;
function flap(){if(activeGame!=="flappy")return;if(!flapStarted){flapStarted=true;setStatus("FLY!");}bird.v=-310;beep(520,.05)}
function initFlappy(){canvas.width=600;canvas.height=440;bird={y:210,v:0};flapPipes=[];flapTime=0;flapStarted=false;let passed=0;canvas.onpointerdown=flap;function frame(dt){flapTime+=dt;if(!flapStarted){drawFlappy();return}bird.v+=850*dt;bird.y+=bird.v*dt;if(flapTime>.1&&(!flapPipes.length||flapPipes[flapPipes.length-1].x<390)){const gap=150+Math.random()*20,top=55+Math.random()*170;flapPipes.push({x:620,top,gap,scored:false})}flapPipes.forEach(p=>{p.x-=175*dt;if(!p.scored&&p.x+58<95){p.scored=true;passed++;setScore(passed);beep(700)}});flapPipes=flapPipes.filter(p=>p.x>-70);if(bird.y>415||bird.y<0||flapPipes.some(p=>95+14>p.x&&95-14<p.x+58&&(bird.y-12<p.top||bird.y+12>p.top+p.gap))){finishGame(false,"Flight ended");return}drawFlappy()}loop(frame)}
function drawFlappy(){clear("#12251d");ctx.fillStyle="#213b2b";for(let i=0;i<5;i++)ctx.fillRect(i*150-(flapTime*25%150),330,90,110);flapPipes.forEach(p=>{rounded(p.x,0,58,p.top,5,"#75b94e");rounded(p.x-5,p.top-17,68,17,4,"#9bdb66");rounded(p.x,p.top+p.gap,58,440-p.top-p.gap,5,"#75b94e");rounded(p.x-5,p.top+p.gap,68,17,4,"#9bdb66")});ctx.fillStyle="#f0d78b";ctx.beginPath();ctx.arc(95,bird.y,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#182318";ctx.beginPath();ctx.arc(100,bird.y-4,2.5,0,Math.PI*2);ctx.fill();text("FLAPPY FLIGHT",15,25,10,"#b6f36b");if(!flapStarted)text("PRESS SPACE / TAP TO FLY",300,220,13,"#d4e6c7","center")}
document.addEventListener("keydown",e=>{if(activeGame==="flappy"&&(e.code==="Space"||e.key==="ArrowUp"))flap()});

/* MEMORY */
let memValues,memOpen,memMatched,memMoves,memLock;
function initMemory(){canvas.style.display="none";memoryBoard.hidden=false;memoryBoard.style.display="grid";memValues=["✦","◈","●","▲","✚","⬟","☾","✿","✦","◈","●","▲","✚","⬟","☾","✿"].sort(()=>Math.random()-.5);memOpen=[];memMatched=new Set();memMoves=0;memLock=false;renderMemory();setScore(0)}
function renderMemory(){memoryBoard.innerHTML="";memValues.forEach((v,i)=>{const b=document.createElement("button");b.className="memory-card";b.textContent=memMatched.has(i)?v:memOpen.includes(i)?v:"?";if(memMatched.has(i))b.classList.add("matched");else if(memOpen.includes(i))b.classList.add("flipped");b.disabled=memMatched.has(i)||memOpen.includes(i)||memLock;b.addEventListener("click",()=>flipMemory(i));memoryBoard.appendChild(b)})}
function flipMemory(i){if(memLock||memOpen.length>=2||memMatched.has(i))return;memOpen.push(i);beep(450);renderMemory();if(memOpen.length===2){memMoves++;setScore(memMoves);if(memValues[memOpen[0]]===memValues[memOpen[1]]){memOpen.forEach(x=>memMatched.add(x));memOpen=[];beep(740);renderMemory();if(memMatched.size===16){finishGame(true,"All pairs matched")}}else{memLock=true;setTimeout(()=>{memOpen=[];memLock=false;renderMemory()},700)}}}

/* BRICK BREAKER */
let paddle,ball,bricks,brickStarted,brickPointer;
function paddleMove(d){if(!paddle)return;if(d==="left")paddle.x-=35;if(d==="right")paddle.x+=35;paddle.x=Math.max(35,Math.min(605,paddle.x))}
function initBrick(){canvas.width=640;canvas.height=440;paddle={x:320};ball={x:320,y:365,vx:180,vy:-210,r:7};bricks=[];brickStarted=true;for(let r=0;r<5;r++)for(let c=0;c<10;c++)bricks.push({x:23+c*60,y:55+r*25,w:53,h:17,alive:true,row:r});canvas.onpointermove=brickPointerMove;drawBrick();loop(dt=>{if(keyState.arrowleft||keyState.a)paddleMove("left");if(keyState.arrowright||keyState.d)paddleMove("right");ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.x<ball.r||ball.x>640-ball.r)ball.vx*=-1;if(ball.y<ball.r)ball.vy*=-1;if(ball.y>430){finishGame(false,"Ball lost");return}if(ball.y+ball.r>393&&ball.y<407&&Math.abs(ball.x-paddle.x)<52&&ball.vy>0){ball.vy=-Math.abs(ball.vy);ball.vx+=(ball.x-paddle.x)*2.2;beep(300)}for(const b of bricks){if(b.alive&&ball.x>b.x&&ball.x<b.x+b.w&&ball.y-ball.r<b.y+b.h&&ball.y+ball.r>b.y){b.alive=false;ball.vy*=-1;setScore(score+10);beep(480);break}}if(bricks.every(b=>!b.alive)){finishGame(true,"Wall cleared");return}drawBrick()})}
function brickPointerMove(e){if(activeGame!=="brick"||!paddle)return;const r=canvas.getBoundingClientRect();paddle.x=(e.clientX-r.left)/r.width*canvas.width;paddle.x=Math.max(35,Math.min(605,paddle.x))}
function drawBrick(){clear("#10180f");bricks.forEach(b=>{if(b.alive)rounded(b.x,b.y,b.w,b.h,4,["#b6f36b","#85c653","#d4b778","#8cbf71","#6d9b51"][b.row])});rounded(paddle.x-48,395,96,9,5,"#d4f59d");ctx.fillStyle="#f1efcf";ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();text("BRICK BREAKER / CLEAR THE WALL",14,25,10,"#8ea98d")}
window.addEventListener("beforeunload",()=>{stopLoop();canvas.removeEventListener("pointermove",brickPointerMove)});
})();