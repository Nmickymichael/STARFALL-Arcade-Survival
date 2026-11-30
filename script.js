(()=>{
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
let W=800,H=500,dpr=1,last=0,raf=0,state='menu',score=0,best=0,lives=3,wave=1,elapsed=0,spawnTimer=0,shotTimer=0,enemyShotTimer=0,shake=0,muted=false,audio=null;
try{best=Number(localStorage.getItem('starfall-best')||0)}catch(e){}
$('best').textContent=fmt(best);
const keys=new Set(),stars=[],bullets=[],enemies=[],enemyBullets=[],particles=[],drops=[];
const player={x:400,y:420,r:14,speed:330,inv:0,shield:0,rapid:0};
function fmt(n){return String(Math.floor(n)).padStart(6,'0')}
function resize(){
 const rect=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);
 W=Math.max(320,rect.width);H=Math.max(300,rect.height);
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(state==='menu'||state==='over')player.y=H*.84;
}
window.addEventListener('resize',resize);resize();
for(let i=0;i<110;i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*1.7,s:.5+Math.random()*1.5});
function sound(freq=440,dur=.07,type='sine',vol=.035){
 if(muted)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
 const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(40,freq*.55),audio.currentTime+dur);g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur);
 }catch(e){}
}
function burst(x,y,color,n=12,power=150){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,v=30+Math.random()*power;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.55,max:.9,size:1+Math.random()*3,color})}}
function reset(){
 score=0;lives=3;wave=1;elapsed=0;spawnTimer=.3;shotTimer=0;enemyShotTimer=1;shake=0;
 bullets.length=enemies.length=enemyBullets.length=particles.length=drops.length=0;
 player.x=W/2;player.y=H*.84;player.inv=1.8;player.shield=0;player.rapid=0;
 updateHud();state='playing';overlay.classList.add('hidden');$('startPanel').classList.add('hidden');$('pausePanel').classList.add('hidden');$('overPanel').classList.add('hidden');
 last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}
function updateHud(){$('score').textContent=fmt(score);$('best').textContent=fmt(best);$('lives').textContent='♥ '.repeat(Math.max(0,lives)).trim()||'—';$('wave').textContent=String(wave).padStart(2,'0')}
function addScore(v){score+=v;if(score>best){best=score;try{localStorage.setItem('starfall-best',best)}catch(e){}}updateHud()}
function spawnEnemy(){
 const drone=Math.random()<Math.min(.12+(wave-1)*.025,.32),r=drone?12:15+Math.random()*10;
 enemies.push({x:25+Math.random()*(W-50),y:-30,r,hp:drone?2:1,max:drone?2:1,v:drone?105+wave*5:65+wave*7,phase:Math.random()*6.28,drone,fire:1.2+Math.random()*2});
}
function shoot(){const rapid=player.rapid>0;bullets.push({x:player.x-6,y:player.y-15,vy:-560,r:3},{x:player.x+6,y:player.y-15,vy:-560,r:3});if(rapid&&Math.random()<.55)bullets.push({x:player.x,y:player.y-22,vy:-620,r:3});sound(rapid?620:490,.045,'square',.018)}
function hitPlayer(){
 if(player.inv>0||player.shield>0)return;
 lives--;player.inv=1.5;shake=12;burst(player.x,player.y,'#ff5b91',24,210);sound(110,.25,'sawtooth',.07);updateHud();
 if(lives<=0)gameOver();
}
function gameOver(){
 state='over';overlay.classList.remove('hidden');$('startPanel').classList.add('hidden');$('pausePanel').classList.add('hidden');$('overPanel').classList.remove('hidden');
 $('finalText').textContent=`You scored ${score.toLocaleString()} points and reached wave ${wave}. The stars will remember your run.`;
 $('finalScore').textContent='SCORE '+fmt(score);$('finalBest').textContent='BEST '+fmt(best);$('pauseBtn').textContent='Ⅱ';
}
function pause(){if(state==='playing'){state='paused';overlay.classList.remove('hidden');$('startPanel').classList.add('hidden');$('overPanel').classList.add('hidden');$('pausePanel').classList.remove('hidden');$('pauseBtn').textContent='▶'}else if(state==='paused')resume()}
function resume(){state='playing';overlay.classList.add('hidden');$('pausePanel').classList.add('hidden');$('pauseBtn').textContent='Ⅱ';last=performance.now();raf=requestAnimationFrame(loop)}
function toast(t){const el=$('toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,950)}
function update(dt){
 elapsed+=dt;wave=1+Math.floor(score/180);if(wave!==Number($('wave').textContent)){ $('wave').textContent=String(wave).padStart(2,'0');toast('WAVE '+wave);sound(700,.15,'triangle')}
 stars.forEach(s=>{s.y+=70*s.z*dt;if(s.y>H){s.y=0;s.x=Math.random()*W}});
 let dx=0,dy=0;if(keys.has('ArrowLeft')||keys.has('a')||keys.has('A'))dx--;if(keys.has('ArrowRight')||keys.has('d')||keys.has('D'))dx++;if(keys.has('ArrowUp')||keys.has('w')||keys.has('W'))dy--;if(keys.has('ArrowDown')||keys.has('s')||keys.has('S'))dy++;
 player.x=Math.max(18,Math.min(W-18,player.x+dx*player.speed*dt));player.y=Math.max(H*.42,Math.min(H-25,player.y+dy*player.speed*dt));
 player.inv=Math.max(0,player.inv-dt);player.shield=Math.max(0,player.shield-dt);player.rapid=Math.max(0,player.rapid-dt);
 shotTimer-=dt;if((keys.has(' ')||keys.has('Space'))&&shotTimer<=0){shoot();shotTimer=player.rapid>0?.105:.24}
 spawnTimer-=dt;if(spawnTimer<=0){spawnEnemy();spawnTimer=Math.max(.24,1.05-wave*.055)*(.65+Math.random()*.65)}
 enemyShotTimer-=dt;if(enemyShotTimer<=0){const e=enemies.find(e=>e.drone&&e.y>0);if(e){enemyBullets.push({x:e.x,y:e.y+e.r,vy:180+wave*8,r:4});}enemyShotTimer=Math.max(.65,2.1-wave*.08)}
 bullets.forEach(b=>b.y+=b.vy*dt);enemyBullets.forEach(b=>b.y+=b.vy*dt);
 for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];e.y+=e.v*dt;e.x+=Math.sin(elapsed*2+e.phase)*(e.drone?70:25)*dt;
  if(e.y>H+35){enemies.splice(i,1);hitPlayer();continue}
  if(Math.hypot(e.x-player.x,e.y-player.y)<e.r+player.r-3){enemies.splice(i,1);burst(e.x,e.y,'#ffb35c',14);hitPlayer();continue}
  for(let j=bullets.length-1;j>=0;j--){let b=bullets[j];if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){bullets.splice(j,1);e.hp--;burst(b.x,b.y,'#5cecff',4,55);if(e.hp<=0){enemies.splice(i,1);addScore(e.drone?30:10);burst(e.x,e.y,e.drone?'#ff4fa3':'#ffb65c',e.drone?18:12);sound(e.drone?250:330,.09,'triangle');if(Math.random()<.095)drops.push({x:e.x,y:e.y,r:9,type:Math.random()<.5?'shield':'rapid',vy:100})}break}}
 }
 for(let i=enemyBullets.length-1;i>=0;i--){let b=enemyBullets[i];if(Math.hypot(b.x-player.x,b.y-player.y)<b.r+player.r){enemyBullets.splice(i,1);if(player.shield>0){burst(b.x,b.y,'#55eaff',7)}else hitPlayer()}else if(b.y>H+10)enemyBullets.splice(i,1)}
 for(let i=drops.length-1;i>=0;i--){let d=drops[i];d.y+=d.vy*dt;if(Math.hypot(d.x-player.x,d.y-player.y)<d.r+player.r){if(d.type==='shield')player.shield=7;else player.rapid=7;toast(d.type==='shield'?'SHIELD ONLINE':'RAPID FIRE');sound(880,.18,'sine');burst(d.x,d.y,d.type==='shield'?'#55eaff':'#ff4fa3',16);drops.splice(i,1)}else if(d.y>H+20)drops.splice(i,1)}
 for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.05,dt);p.vy*=Math.pow(.05,dt);p.life-=dt;if(p.life<=0)particles.splice(i,1)}
 for(let i=bullets.length-1;i>=0;i--)if(bullets[i].y<-20)bullets.splice(i,1);
 shake=Math.max(0,shake-dt*28);
}
function drawShip(){
 ctx.save();ctx.translate(player.x,player.y);
 if(player.inv>0&&Math.floor(player.inv*12)%2===0){ctx.restore();return}
 if(player.shield>0){ctx.beginPath();ctx.arc(0,0,25+Math.sin(elapsed*8)*2,0,Math.PI*2);ctx.strokeStyle='#63eaff';ctx.lineWidth=2;ctx.shadowBlur=18;ctx.shadowColor='#4beaff';ctx.stroke()}
 ctx.shadowBlur=20;ctx.shadowColor='#4feaff';ctx.fillStyle='#b8f7ff';ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(14,14);ctx.lineTo(0,8);ctx.lineTo(-14,14);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ff559d';ctx.beginPath();ctx.moveTo(-5,12);ctx.lineTo(0,25+Math.random()*7);ctx.lineTo(5,12);ctx.fill();ctx.restore();
}
function draw(){
 ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 ctx.clearRect(-20,-20,W+40,H+40);
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#080d20');bg.addColorStop(1,'#101d3a');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 stars.forEach(s=>{ctx.globalAlpha=.25+s.z*.35;ctx.fillStyle='#b8eaff';ctx.fillRect(s.x,s.y,s.z*1.5,s.z*1.5)});ctx.globalAlpha=1;
 ctx.strokeStyle='#315a9a22';ctx.lineWidth=1;for(let i=0;i<7;i++){let x=(i*137+elapsed*8)%(W+100)-50;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-80,H);ctx.stroke()}
 bullets.forEach(b=>{ctx.shadowBlur=12;ctx.shadowColor='#62edff';ctx.fillStyle='#bafaff';ctx.fillRect(b.x-2,b.y-8,4,13)});ctx.shadowBlur=0;
 enemies.forEach(e=>{ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.sin(elapsed+e.phase)*.2);ctx.shadowBlur=15;ctx.shadowColor=e.drone?'#ff4fa3':'#ff9d52';ctx.fillStyle=e.drone?'#d84d91':'#a96a50';ctx.strokeStyle=e.drone?'#ff8cbd':'#ffc078';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<8;k++){let a=k*Math.PI/4,rr=e.r*(k%2?.83:1.12);let x=Math.cos(a)*rr,y=Math.sin(a)*rr;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill();ctx.stroke();if(e.drone){ctx.fillStyle='#fff';ctx.fillRect(-4,-3,8,5)}ctx.restore()});
 enemyBullets.forEach(b=>{ctx.beginPath();ctx.fillStyle='#ff659c';ctx.shadowBlur=12;ctx.shadowColor='#ff4f9a';ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill()});ctx.shadowBlur=0;
 drops.forEach(d=>{ctx.save();ctx.translate(d.x,d.y);ctx.rotate(elapsed*2);ctx.shadowBlur=18;ctx.shadowColor=d.type==='shield'?'#55eaff':'#ff4fa3';ctx.fillStyle=d.type==='shield'?'#5beaff':'#ff5da7';ctx.fillRect(-7,-7,14,14);ctx.fillStyle='#071326';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d.type==='shield'?'S':'R',0,1);ctx.restore()});
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/.9);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
 if(state!=='over')drawShip();
 ctx.restore();
}
function loop(t){if(state!=='playing')return;let dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();raf=requestAnimationFrame(loop)}
async function requestLandscape(){
 if(!matchMedia('(pointer:coarse)').matches && !matchMedia('(max-width:700px)').matches)return;
 try{
  if(!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  if(screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
 }catch(e){/* Browser/device may not permit orientation locking. */}
 updateRotationPrompt();
}
function updateRotationPrompt(){
 const phone=matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:700px)').matches;
 document.body.classList.toggle('rotation-needed',phone&&matchMedia('(orientation:portrait)').matches);
}
function start(){requestLandscape();reset();updateRotationPrompt()}
$('startBtn').addEventListener('click',start);$('againBtn').addEventListener('click',start);$('resumeBtn').addEventListener('click',resume);$('restartPause').addEventListener('click',start);$('pauseBtn').addEventListener('click',pause);
$('muteBtn').addEventListener('click',()=>{muted=!muted;$('muteBtn').textContent=muted?'♪̸':'♫';$('muteBtn').setAttribute('aria-label',muted?'Unmute sound':'Mute sound')});
window.addEventListener('keydown',e=>{const k=e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Spacebar'].includes(k))e.preventDefault();keys.add(k);if(k==='p'||k==='P')pause();if((k==='r'||k==='R')&&state!=='playing')start()},{passive:false});
window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());
window.addEventListener('orientationchange',()=>setTimeout(updateRotationPrompt,180));
window.addEventListener('resize',updateRotationPrompt);
$('dismissRotate').addEventListener('click',()=>document.body.classList.remove('rotation-needed'));
document.querySelectorAll('.touch').forEach(btn=>{const k=btn.dataset.key;const down=e=>{e.preventDefault();keys.add(k);btn.setPointerCapture?.(e.pointerId)};const up=e=>{e.preventDefault();keys.delete(k)};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',up)});
function idle(){if(state!=='menu'&&state!=='over')return;stars.forEach(s=>{s.y+=.35*s.z;if(s.y>H)s.y=0});draw();requestAnimationFrame(idle)}
draw();requestAnimationFrame(idle);
})();