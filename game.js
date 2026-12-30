const $=id=>document.getElementById(id),cv=$('view'),c=cv.getContext('2d'),W=1600,H=900,clamp=(a,b,d)=>Math.max(b,Math.min(d,a));
const image=name=>{let img=new Image;img.crossOrigin='anonymous';img.src=name+'.webp';return img},bg=image('island'),bot=image('bot'),gun=image('rifle');
let t,life,ammo,stock,kills,kits,mode,enemies,x,y,zoom,loading,next,attack,flash,hit,damage,points,pressed,stick,keys={},audio,muted=false,last=0;
function reset(){t=kills=loading=next=flash=hit=damage=0;attack=3;life=100;ammo=30;stock=120;kits=3;mode='ready';x=800;y=450;zoom=pressed=false;stick=[0,0];enemies=[];for(let i=0;i<3;i++)spawn(i);$('overlay').hidden=true;$('scope').classList.remove('active');hud()}
function spawn(i){let dot=document.createElement('b');$('map').append(dot);enemies.push({base:[494,809,1115][i],foot:[622,565,606][i],size:[186,145,170][i],slot:i,hp:100,dot,phase:kills*3+i,ready:t+(kills?1:0)})}
function hud(){$('count').textContent=10-kills;$('kills').textContent=kills;$('mag').textContent=ammo;$('stock').textContent=stock;$('type').textContent=loading?'RELOADING…':'AR-7   /   AUTO';$('hp').textContent=Math.ceil(life)+' / 100';$('bar').style.width=life+'%';$('kits').textContent=kits}
function sound(f,d){if(muted||!audio)return;let a=audio.createOscillator(),g=audio.createGain();a.type='triangle';a.frequency.setValueAtTime(f,audio.currentTime);a.frequency.exponentialRampToValueAtTime(32,audio.currentTime+d);g.gain.value=.4;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);a.connect(g).connect(audio.destination);a.start();a.stop(audio.currentTime+d)}
function start(){if(!audio&&window.AudioContext)audio=new AudioContext();if(mode==='ready')mode='play'}
function end(state){mode=state;pressed=false;keys={};$('overlay').hidden=false;$('result').textContent=state==='pause'?'PAUSED':state==='win'?'VICTORY':'ELIMINATED';$('summary').textContent=`${kills} / 9 enemies down · ${Math.floor(t)}s survived`;$('resume').textContent=state==='pause'?'RESUME':'PLAY AGAIN'}
$('resume').onclick=()=>{if(mode==='pause'){mode='play';$('overlay').hidden=true}else{document.querySelectorAll('#map b').forEach(e=>e.remove());reset()}};
$('pause').onclick=()=>{if(mode==='pause')$('resume').click();else if($('overlay').hidden)end('pause')};document.onvisibilitychange=()=>{if(document.hidden&&mode==='play')end('pause')};
$('sound').onclick=()=>{muted=!muted;$('sound').firstChild.style.setProperty('--icon',`url(volume-${muted?'x':'2'}.svg)`);$('sound').ariaPressed=String(muted)};
$('full').onclick=async()=>{let el=document.querySelector('main');try{if(document.fullscreenElement)await document.exitFullscreen();else await el.requestFullscreen()}catch{el.classList.toggle('big')}};
function reload(){if(!loading&&stock&&ammo<30){loading=t+1.25;sound(530,.15);hud()}}
function shoot(){if(mode!=='play'||loading||t<next)return;if(!ammo){reload();return}ammo--;next=t+.115;flash=t+.07;sound(175,.16);let target=enemies.find(e=>e.ready<=t&&Math.abs(e.x-x)<e.size*.23&&y>e.foot-e.size*.93&&y<e.foot);if(target){points=y<target.foot-target.size*.72?100:40;target.hp-=points;hit=t+.28;if(target.hp<=0){kills++;target.dot.remove();enemies.splice(enemies.indexOf(target),1);if(kills<=6)spawn(target.slot);if(kills===9)end('win')}}if(!ammo){if(stock)reload();else if(kills<9)end('lose')}hud()}
$('med').onclick=()=>{if(kits&&life<100){life=Math.min(100,life+45);kits--;sound(850,.3);hud()}};$('ammo').onclick=$('reload').onclick=reload;$('scope').onclick=()=>{zoom=!zoom;$('scope').classList.toggle('active',zoom)};
function aim(e){let r=cv.getBoundingClientRect(),k=zoom?2:1;x=clamp((e.clientX-r.left)*W/r.width/k+(k-1)*x/k,0,W);y=clamp((e.clientY-r.top)*H/r.height/k+(k-1)*y/k,0,H)}
cv.oncontextmenu=e=>e.preventDefault();cv.onpointermove=e=>{if(zoom&&e.pointerType==='mouse'){x=clamp(x+e.movementX*800/cv.clientWidth,0,W);y=clamp(y+e.movementY*450/cv.clientHeight,0,H)}else if(!zoom||pressed)aim(e)};
for(let el of [cv,$('fire')]){el.onpointerdown=e=>{if(e.button===2){$('scope').click();return}if(el===cv&&(!zoom||e.pointerType!=='mouse'))aim(e);el.setPointerCapture(e.pointerId);pressed=true;start();shoot()};el.onlostpointercapture=()=>pressed=false}
const pad=$('stick');pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let r=pad.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5,m=Math.max(.25,Math.hypot(a,b));stick=[a/m,b/m];pad.firstChild.style.transform=`translate(${stick[0]*55}%,${stick[1]*55}%)`};pad.onlostpointercapture=()=>{stick=[0,0];pad.firstChild.style.transform=''};
window.onkeydown=e=>{let k=e.key.toLowerCase();if(k==='p'||k==='escape'){$('pause').click();return}if(!$('overlay').hidden)return;if(k.startsWith('arrow')||k===' ')e.preventDefault();keys[k]=1;if(e.repeat)return;if(k===' '){start();shoot()}if(k==='r')reload();if(k==='q')$('scope').click();if(k==='h')$('med').click()};window.onkeyup=e=>delete keys[e.key.toLowerCase()];window.onblur=()=>{keys={};pressed=false};
function line(a,b,d,f,color,width){c.beginPath();c.moveTo(a,b);c.lineTo(d,f);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;if(!$('overlay').hidden)return;if(mode==='play')t+=dt;
let speed=dt*(zoom?235:480);x=clamp(x+speed*(stick[0]+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)),0,W);y=clamp(y+speed*(stick[1]+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0)),0,H);
if(loading&&t>=loading){let n=Math.min(30-ammo,stock);ammo+=n;stock-=n;loading=0;hud()}
let remaining=Math.max(0,60-Math.floor(t));$('timer').textContent=remaining?'0'+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'CLOSED';
if(t>=attack){attack=t+1.6;life=Math.max(0,life-(remaining?4:15));damage=t+.23;sound(95,.22);hud();if(!life)end('lose')}
c.save();if(zoom){c.translate(800,450);c.scale(2,2);c.translate(-x,-y)}paint(bg,0,0,W,H);
for(let e of enemies){e.x=e.base+Math.sin(t*1.25+e.phase)*72;e.dot.hidden=t<e.ready;if(e.dot.hidden)continue;e.dot.style.left=e.x/16+'%';e.dot.style.top=(e.foot-420)/5+'%';let s=e.size;c.fillStyle='#0a11197a';c.beginPath();c.ellipse(e.x,e.foot-5,s*.26,s*.048,0,0,7);c.fill();paint(bot,e.x-s*.375,e.foot-s,s*.75,s);c.fillStyle='#ff4936';c.beginPath();c.moveTo(e.x-10,e.foot-s-10);c.lineTo(e.x+10,e.foot-s-10);c.lineTo(e.x,e.foot-s);c.fill();if(e.hp<100)c.fillRect(e.x-25,e.foot-s-20,e.hp*.5,5)}c.restore();
if(pressed||keys[' '])shoot();let ax=zoom?800:x,ay=zoom?450:y;
if(!zoom){let gx=710+(x-800)*.08,gy=375+(y-450)*.1+(loading?175:0)+(flash>t?14:0);paint(gun,gx,gy,940,940);if(flash>t){let a=gx+146,b=gy+230,g=c.createRadialGradient(a,b,0,a,b,95);g.addColorStop(0,'white');g.addColorStop(.3,'#ffcb42');g.addColorStop(1,'#ff493600');c.fillStyle=g;c.fillRect(a-95,b-95,190,190)}}else{c.strokeStyle='#0a1119ed';c.lineWidth=1000;c.beginPath();c.arc(800,450,865,0,7);c.stroke();line(435,450,1165,450,'#0a1119',2);line(800,85,800,815,'#0a1119',2)}
if(damage>t){let g=c.createRadialGradient(800,450,300,800,450,850);g.addColorStop(0,'transparent');g.addColorStop(1,'#ff4936aa');c.fillStyle=g;c.fillRect(0,0,W,H)}
c.save();c.translate(ax,ay);c.shadowColor='#0a1119';c.shadowBlur=4;if(hit>t){c.fillStyle='#ffcb42';c.font='italic bold 40px Arial';c.fillText(points,25,-45);c.rotate(.785)}for(let i=0;i<4;i++){line(0,10,0,28,'white',4);c.rotate(Math.PI/2)}c.fillStyle='#ff4936';c.beginPath();c.arc(0,0,4,0,7);c.fill();c.restore()}
function paint(img,left,top,w,h){
  if(img.complete && img.naturalWidth){c.drawImage(img,left,top,w,h);return}
  c.save();c.translate(left,top);c.scale(w/100,h/100);
  if(img===bg){
    const sky=c.createLinearGradient(0,0,0,100);
    for(const [p,col] of [[0,'#398bc3'],[.46,'#bce7fa'],[.461,'#279aa7'],[.55,'#279aa7'],[.551,'#849847'],[1,'#435a2b']])sky.addColorStop(p,col);
    c.fillStyle=sky;c.fillRect(0,0,100,100);c.fillStyle='#c6a474';c.beginPath();c.moveTo(46,55);c.lineTo(54,55);c.lineTo(80,100);c.lineTo(15,100);c.fill();
    for(let i=0;i<12;i++){const y=39+Math.sin(i)*4;c.fillStyle='#e4c591';c.fillRect(i*9,y,8,17);c.fillStyle='#a4482b';c.fillRect(i*9,y,8,3);c.fillStyle='#253746';c.fillRect(i*9+3,y+7,2,10)}
  }else if(img===bot){
    c.fillStyle='#172532';c.beginPath();c.arc(50,19,12,0,7);c.fill();c.fillRect(31,56,15,40);c.fillRect(54,56,15,40);c.fillStyle='#ce3424';c.fillRect(25,29,50,35);c.fillStyle='#172532';c.fillRect(35,39,32,12);
  }else{
    c.translate(15,24);c.rotate(.68);c.fillStyle='#172532';c.fillRect(0,-2,30,4);c.fillRect(20,-9,95,18);c.fillStyle='#ed8c31';c.fillRect(25,-6,60,4)
  }
  c.restore()
}
reset();frame(performance.now())
