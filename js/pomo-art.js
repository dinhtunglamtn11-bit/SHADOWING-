// Nền Pomodoro: 20 cảnh pixel 240×150, mỗi cảnh 5 chặng + đồng hồ riêng + chạm + âm nền. Gộp từ bản thử zz-pomo.
import { volOf } from './prefs.js';
import { bus } from './util.js';
let cv=null,G=null,g=null;const W=240,H=150;
const inR=(r,x,y)=>r&&x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>B4[(y&3)*4+(x&3)];
const R=(x,y,w,h,c)=>{w=Math.round(w);h=Math.round(h);if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const P=(x,y,c)=>R(x,y,1,1,c);
const line=(x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)P(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)};
const ell=(cx,cy,rx,ry,c)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y/ry)**2)));R(cx-w,cy+y,w*2+1,1,c)}};
const ring=(cx,cy,rx,ry,c)=>{for(let a=0;a<6.28;a+=.08)P(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,c)};
const glow=(x,y,r,c,a)=>{g.globalAlpha=a;ell(x,y,r,r,c);g.globalAlpha=1};
const tint=T=>{if(T&&T.tint){g.globalAlpha=T.tint[1];R(0,0,W,H,T.tint[0]);g.globalAlpha=1}};
function ball(cx,cy,r,pal,out){cx=Math.round(cx);cy=Math.round(cy);if(out)ell(cx,cy,r+1,r+1,out);
for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.6));for(let x=-w;x<=w;x++){const nx=x/r,ny=y/r,l=-(nx*.55+ny*.75)*.6+.45+Math.sqrt(Math.max(0,1-nx*nx-ny*ny))*.35;let k=l*(pal.length-1)+bay(cx+x,cy+y)-.5;k=Math.max(0,Math.min(pal.length-1,Math.round(k)));P(cx+x,cy+y,pal[k])}}}
function sky(pal,top,bot){const n=pal.length-1;for(let y=top;y<bot;y++){const f=(y-top)/(bot-top)*n,i=Math.floor(f),fr=f-i;for(let x=0;x<W;x++)P(x,y,pal[Math.min(n,fr>bay(x,y)?i+1:i)])}}
const CW=['#c9dbee','#e6f0fa','#ffffff'],CP=['#c88aa0','#f0b0b8','#ffe0d8'];
function cloud(x,y,s,pal=CW){[[0,2,6],[7,0,8],[15,3,6],[4,5,5],[11,5,6]].forEach(([dx,dy,r])=>ball(x+dx*s,y+dy*s,Math.max(1,Math.round(r*s)),pal))}
function hill(base,amp,fr,ph,col,col2){for(let x=0;x<W;x++){const h=base-Math.sin(x*fr+ph)*amp-Math.sin(x*fr*2.3+ph*1.7)*amp*.35;for(let y=Math.round(h);y<H;y++)P(x,y,(y-h<2)?col2:col)}}
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const cache={};function bg(key,fn){let c=cache[key];if(!c){c=document.createElement('canvas');c.width=W;c.height=H;const o=g;g=c.getContext('2d');fn();g=o;cache[key]=c}g.drawImage(c,0,0)}
const FONT={A:['010','101','111','101','101'],V:['101','101','101','101','010'],I:['111','010','010','010','111'],O:['111','101','101','101','111'],N:['1001','1101','1011','1001','1001']};
const txt=(s,x,y,c)=>{let cx=x;for(const ch of s){FONT[ch].forEach((row,yy)=>[...row].forEach((b,xx)=>b==='1'&&P(cx+xx,y+yy,c)));cx+=FONT[ch][0].length+1}};
const birds=(t,n,col,y0)=>{const ph=(t%26)/26;if(ph>.5)return;const x=-20+ph*2*290,y=y0+Math.sin(t*.8)*3;for(let i=0;i<n;i++){const bx=x-(i?((i+1)>>1)*7:0),by=y+(i?((i+1)>>1)*4*(i%2?1:-1):0),f=Math.sin(t*9+i)>0;P(bx,by,col);P(bx-1,by-(f?1:0),col);P(bx+1,by-(f?1:0),col);P(bx-2,by-(f?2:-1),col);P(bx+2,by-(f?2:-1),col)}};
const YS=['#ffb43a','#ffd04a','#ffe27a','#fff3b8'],OS=['#e8602a','#ff8a3a','#ffb066','#ffd8a0'];
let ac=null,og=null;const OUT=c=>{if(!og){og=c.createGain();og.connect(c.destination)}og.gain.value=Math.pow(volOf('pomo'),1.5);return og};const AU=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac};
const tone=(f,d,v=.05,type='sine',delay=0,to=0)=>{const c=AU(),o=c.createOscillator(),gg=c.createGain(),tt=c.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,tt);if(to)o.frequency.exponentialRampToValueAtTime(to,tt+d);gg.gain.setValueAtTime(0,tt);gg.gain.linearRampToValueAtTime(v,tt+.01);gg.gain.exponentialRampToValueAtTime(.0005,tt+d);o.connect(gg);gg.connect(OUT(c));o.start(tt);o.stop(tt+d)};
let nb=null;const noise=(d,v=.04,f=800,delay=0,swell=false)=>{const c=AU();if(!nb){nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=c.createBufferSource(),bf=c.createBiquadFilter(),gg=c.createGain(),tt=c.currentTime+delay;s.buffer=nb;s.loop=true;bf.type='lowpass';bf.frequency.value=f;gg.gain.setValueAtTime(0,tt);gg.gain.linearRampToValueAtTime(v,tt+(swell?d/2:.02));gg.gain.exponentialRampToValueAtTime(.0005,tt+d);s.connect(bf);bf.connect(gg);gg.connect(OUT(c));s.start(tt);s.stop(tt+d)};
const chirp=()=>{const n=2+Math.random()*3|0,b=2400+Math.random()*1200;for(let i=0;i<n;i++)tone(b,.07,.025,'sine',i*.11,b*1.4)};
const THEMES=[];const newFx=()=>({leaves:[],ripples:[],rain:0,fishes:[],chestOpen:false,fly:0,beacon:0,wind:0,dig:0,parts:[]});let fx=newFx();
// ---- chữ số đồng hồ 5x7 ----
const D57={0:['01110','10001','10011','10101','11001','10001','01110'],1:['00100','01100','00100','00100','00100','00100','01110'],2:['01110','10001','00001','00010','00100','01000','11111'],3:['11110','00001','00001','01110','00001','00001','11110'],4:['00010','00110','01010','10010','11111','00010','00010'],5:['11111','10000','11110','00001','00001','10001','01110'],6:['00110','01000','10000','11110','10001','10001','01110'],7:['11111','00001','00010','00100','01000','01000','01000'],8:['01110','10001','10001','01110','10001','10001','01110'],9:['01110','10001','10001','01111','00001','00010','01100'],':':['0','0','1','0','1','0','0']};
const digW=(s,sc=2)=>[...s].reduce((a,ch)=>a+(D57[ch][0].length+1)*sc,0)-sc;
// cells: toạ độ từng ô của chữ; o.out viền, o.sh [màu,dx,dy] bóng, col có thể là hàm (x,y,i)
function digCells(s,x,y,sc=2,dy){const cells=[];let cx=x,ci=0;for(const ch of s){const f=D57[ch],oy=dy?dy(ci,cx):0;f.forEach((row,ry)=>[...row].forEach((b,rx)=>{if(b==='1')cells.push([cx+rx*sc,y+oy+ry*sc,ci,rx,ry])}));cx+=(f[0].length+1)*sc;ci++}return cells}
function digits(s,x,y,sc,col,o={}){const cells=digCells(s,x,y,sc,o.dy);if(o.out)cells.forEach(([px,py])=>R(px-1,py-1,sc+2,sc+2,o.out));if(o.sh)cells.forEach(([px,py])=>R(px+o.sh[1],py+o.sh[2],sc,sc,o.sh[0]));cells.forEach((c,i)=>R(c[0],c[1],sc,sc,typeof col==='function'?col(c[0]-x,c[1]-y,i,c):col));if(o.hi)cells.forEach(c=>{if(c[4]===0||!cells.some(d=>d[0]===c[0]&&d[1]===c[1]-sc))R(c[0],c[1],sc,1,o.hi)});return cells}
const panel=(x,y,w,h,fill,edge,hi)=>{R(x+1,y,w-2,h,fill);R(x,y+1,w,h-2,fill);if(edge){R(x+1,y,w-2,1,edge);R(x+1,y+h-1,w-2,1,edge);R(x,y+1,1,h-2,edge);R(x+w-1,y+1,1,h-2,edge)}if(hi)R(x+2,y+1,w-4,1,hi)};
// ---- tiếng báo hết giờ ----
const ENDS=[
['Chuông gió',()=>{[1568,2093,1760,2349,1976,2637,2093].forEach((f,i)=>tone(f,1.8,.04,'sine',i*.22+Math.random()*.05));noise(2.5,.015,900,0,true)}],
['Hộp nhạc',()=>{const N={C3:130.8,D3:146.8,F3:174.6,G3:196,A3:220,C4:261.6,E4:329.6,G4:392,C5:523.3,D5:587.3,E5:659.3,F5:698.5,G5:784,A5:880,B5:987.8,C6:1046.5,D6:1174.7,E6:1318.5},
mel='E5 G5 C6|B5 - A5|G5 - -|E5 G5 A5|G5 - E5|D5 - -|F5 A5 D6|C6 - B5|A5 - G5|E5 F5 D5|C5 - -|E5 G5 C6|E6 - D6|C6 - B5|A5 B5 D6|C6 - -|- - -'.split('|').map(m=>m.split(' ')),
bas=['C3','G3','C3','A3','F3','G3','F3','C3','F3','G3','C3','C3','C3','F3','G3','C3','C3'];
const pl=(f,tt,v=.05)=>{tone(f,1.7,v,'sine',tt);tone(f*2,.5,v*.3,'sine',tt);tone(f*4.2,.12,v*.12,'sine',tt)};
let tt=0;mel.forEach((m,i)=>{const b=.3*(1+Math.max(0,i-12)*.07);pl(N[bas[i]],tt,.035);if(i<16)pl(N[bas[i]]*1.5,tt+b,.018);m.forEach((n,j)=>{if(N[n])pl(N[n],tt+j*b)});tt+=b*3});
['C5','E5','G5','C6','E6'].forEach((n,i)=>pl(N[n],tt-.6+i*.09,.03))}],
['Ding-dong sân bay',()=>{[[784,0],[659,.45],[523,.9],[392,1.35]].forEach(([f,d])=>{tone(f,1.4,.06,'sine',d);tone(f*2.01,.8,.015,'sine',d)})}],
['Chim hót',()=>{for(let k=0;k<4;k++){const b=2600+Math.random()*900;for(let i=0;i<4;i++)tone(b,.07,.03,'sine',k*.55+i*.1,b*1.35)}[1046,1318,1568].forEach((f,i)=>tone(f,1,.04,'sine',2.3+i*.15))}],
['Chuông chùa',()=>{[[196,3.5,.09],[392.5,2.6,.035],[588,1.8,.02],[1046,.9,.012]].forEach(([f,d,v])=>tone(f,d,v,'sine'));setTimeout(()=>[[196,3.5,.06],[392.5,2.6,.025]].forEach(([f,d,v])=>tone(f,d,v,'sine')),2600)}],
['Kèn 8-bit',()=>{[523,659,784,1046,0,784,1046].forEach((f,i)=>f&&tone(f,.18,.04,'square',i*.12));tone(1046,.9,.04,'square',.9);tone(1318,.9,.03,'square',.9)}]];
// ================= 1. MẦM CÂY =================
const GR=['#3d7a35','#4f9a3f','#66b34a','#86cc5c'],LEAF=['#2f6b33','#3f8a3d','#58a84a','#7cc463','#a3dd7d'],BARK=['#4a3020','#6b4529','#8a5a34'];
const TT=[
{sky:['#f2a07e','#f7bc94','#fbd6b0','#f2ead0'],sun:[34,54],sc:OS,tint:['#ff9a70',.07],mt:['#b8a8b8','#cfc0cc'],hl:['#9fb8a4','#b4ccb6']},
{sky:['#86c2f0','#a4d3f4','#c8e5f7','#e4f2df'],sun:[60,28],sc:YS,mt:['#a9bfd0','#c4d4e0'],hl:['#8fc1a0','#a7d3b4']},
{sky:['#6fb3ec','#8cc6f2','#b6dcf7','#dcefd7'],sun:[28,16],sc:YS,mt:['#a9bfd0','#c4d4e0'],hl:['#8fc1a0','#a7d3b4']},
{sky:['#5fa8e6','#86c0ee','#b0d8f3','#e0eed2'],sun:[204,20],sc:YS,mt:['#a3b9cc','#bfd0de'],hl:['#86ba98','#9ecdae']},
{sky:['#e48a5a','#efa66e','#f6c68c','#f6e0ae'],sun:[210,56],sc:OS,tint:['#ff9040',.09],mt:['#b89a9a','#cdb0a8'],hl:['#a8b08a','#bcc49c']}];
function treeBg(st){const T=TT[st];sky(T.sky,0,104);glow(T.sun[0],T.sun[1],17,'#fff6d8',.3);glow(T.sun[0],T.sun[1],13,'#fff6d8',.35);ball(T.sun[0],T.sun[1],9,T.sc);
hill(78,7,.022,.4,T.mt[0],T.mt[1]);for(let x=0;x<W;x++){const h=78-Math.sin(x*.022+.4)*7-Math.sin(x*.0506+.68)*2.45;if(h<73)for(let y=Math.round(h);y<h+3;y++)P(x,y,'#f4f6fa')}
hill(88,5,.03,1,T.hl[0],T.hl[1]);
if(st>=2){seed=21;for(let i=0;i<9;i++){const x=6+i*28+rnd()*8;R(x,86,1,4,BARK[0]);ball(x,84-rnd()*3|0,4,['#3f7a4a','#4f8a5a','#63a06c'])}}
if(st>=3){const fx0=16,fy=74;R(fx0,fy,18,12,'#c8503c');R(fx0,fy,18,1,'#e06a50');for(let k=0;k<7;k++)R(fx0-2+k,fy-1-k,22-2*k,1,k%2?'#7a3a2a':'#8a4a32');R(fx0+7,fy+5,4,7,'#5a2a1a');R(fx0+2,fy+3,3,3,'#ffe9a0');R(fx0+13,fy+3,3,3,'#ffe9a0');R(fx0+14,fy-8,3,5,'#6a4a3a');
for(let y=0;y<20;y++){const w=2+Math.round(y*.2);R(64-w,66+y,w*2,1,y%4?'#e8e2d4':'#c9c0aa')}R(62,80,4,6,'#7a5a3a')}
hill(100,4,.05,2.2,'#79b45c','#93c873');
for(let y=103;y<H;y++)for(let x=0;x<W;x++){if(st===0){const row=(y-103)%5;P(x,y,row===0?'#5e4029':bay(x,y)>.75?'#7a5638':'#8a6444')}else P(x,y,y<106?GR[3]:bay(x,y)>.7?GR[1]:bay(x*2+1,y)>.92?GR[0]:GR[2])}
if(st===0){seed=4;for(let i=0;i<16;i++)R(rnd()*W,105+rnd()*44,2,1,'#b8a48a');
R(58,100,2,12,'#8a5a34');R(51,94,16,8,'#c99a62');R(51,94,16,1,'#e3bd8a');R(54,96,10,1,'#6b4529');R(54,98,7,1,'#6b4529');P(66,101,'#6b4529');
R(84,118,11,8,'#5aa0d0');R(84,118,11,1,'#8ac4ea');R(84,125,11,1,'#3f86b8');line(95,121,100,116,'#5aa0d0');R(99,114,3,2,'#3f86b8');line(85,118,87,114,'#3f86b8');line(87,114,92,114,'#3f86b8');line(92,114,94,118,'#3f86b8');
R(150,112,10,12,'#e0c890');R(150,112,10,2,'#c8ac70');R(152,116,6,5,'#fff6e0');ball(155,118,1,['#5aa84a','#7cc463']);R(160,122,3,1,'#c8a060');P(163,121,'#c8a060');
R(178,98,1,16,'#8a5a34');R(176,113,5,5,'#a0a8b8');R(176,113,5,1,'#c8d0dc');R(176,97,5,1,'#6b4529');
R(26,128,8,1,'#5e4029');R(200,136,8,1,'#5e4029')}
if(st>=1){[[36,122],[41,125],[212,118]].forEach(([x,y])=>{R(x,y,2,3,'#f2ecd8');R(x-2,y-2,6,2,'#d8343f');R(x-1,y-3,4,1,'#d8343f');P(x-1,y-2,'#fff');P(x+2,y-3,'#fff')});
ball(90,128,2,['#7a7f8a','#a8adb8','#c8ccd4']);ball(95,131,1,['#8a8f9a','#b8bcc4'])}
if(st>=2){R(144,116,40,18,'#7a5638');for(let r=0;r<3;r++){R(144,118+r*6,40,1,'#5e4029');for(let c=0;c<6;c++){const x=147+c*6,y=117+r*6;P(x,y+2,'#ff8a2a');P(x+1,y+2,'#e86a1a');P(x,y,'#4f9a3f');P(x+1,y-1,'#66b34a');P(x-1,y-1,'#66b34a');P(x,y-1,'#86cc5c')}}
R(164,96,1,22,'#8a5a34');R(156,101,17,1,'#8a5a34');R(161,101,7,9,'#5a7fd6');R(161,104,7,1,'#ffd23f');R(162,107,1,1,'#c8503c');ball(164,97,3,['#d0b478','#e0c890','#f0dca8']);R(159,93,11,2,'#c99a62');R(161,90,7,3,'#c99a62');R(161,92,7,1,'#c8503c');P(163,97,'#333');P(165,97,'#333');P(164,99,'#8a5a34');R(155,101,2,3,'#e0c890');R(172,101,2,3,'#e0c890');P(161,110,'#e0c890');P(167,110,'#e0c890');
seed=3;const cols=['#ff6f9a','#ffd23f','#b18cff','#ffffff'];for(let i=0;i<(st>=4?18:11);i++){const x=8+rnd()*224|0,y=106+rnd()*26|0;if(Math.abs(x-120)<16||(x>140&&x<188&&y>112)||(st>=3&&x<64&&y>118))continue;const c=cols[i%4];R(x,y-4,1,4,'#3f8a3d');P(x+1,y-2,'#58a84a');P(x-1,y-6,c);P(x+1,y-6,c);P(x,y-7,c);P(x,y-5,c);P(x,y-6,'#ffcf3f')}}
if(st>=3){ell(34,131,28,9,'#3f8ac8');ell(34,130,26,7,'#5fb2e3');ell(30,129,18,4,'#7fc8ee');for(let a=0;a<6.28;a+=.35)ball(34+Math.cos(a)*28,131+Math.sin(a)*9,1,['#8a8f9a','#b8bcc4']);
[[22,132],[46,128],[38,135]].forEach(([x,y])=>{ell(x,y,4,2,'#3f8a3d');P(x+3,y,'#5fb2e3');P(x+2,y,'#5fb2e3');P(x-2,y-1,'#58a84a')});P(46,127,'#ff9ad0');P(45,127,'#ffd0e8');
for(let i=0;i<5;i++){const x=4+i*3,h=8+(i%3)*3;R(x,124-h,1,h,'#5a8a3a');R(x,124-h-3,1,3,'#7a4a2a')}
for(let i=0;i<5;i++){R(194+i*10,97,3,15,'#c99a62');R(194+i*10,97,3,1,'#e3bd8a');P(195+i*10,96,'#c99a62')}R(192,101,48,2,'#b38552');R(192,106,48,2,'#b38552');
ball(232,110,6,LEAF,'#24502a');ball(224,113,4,LEAF,'#24502a');ball(6,106,5,LEAF,'#24502a');
[[118,114],[113,122],[116,131],[111,140],[115,148]].forEach(([x,y])=>{ell(x,y,3,1,'#b8ac90');R(x-2,y-1,4,1,'#d8ccb0')})}
if(st>=4){for(let y=0;y<10;y++)for(let x=0;x<30;x++)P(196+x+Math.round(y*.4),134+y,((x>>2)+(y>>1))%2?'#e8505b':'#fff4ec');
R(198,127,10,7,'#b5733a');R(198,127,10,1,'#d89252');for(let x=0;x<10;x+=2)R(198+x,129,1,5,'#8a5a2a');line(199,127,203,123,'#8a5a2a');line(203,123,207,127,'#8a5a2a');R(209,131,4,3,'#ff6a6a');R(214,132,5,2,'#f0dca8')}}
function tree(st,t,fx){const tx=120,ty=106;fx.tree=null;const sway=i=>Math.round(Math.sin(t*1.6+i*1.3)*.9);
if(st===0){ball(tx,ty,5,['#5e4029','#7a5638','#8a6444']);R(tx,ty-9,1,6,'#4f9a3f');R(tx-4,ty-11,4,2,'#66b34a');P(tx-4,ty-11,'#86cc5c');R(tx+1,ty-12,4,2,'#66b34a');P(tx+4,ty-12,'#a3dd7d');P(tx-1,ty-3,'#fff');fx.tree=[tx-8,ty-14,16,16];return}
if(st===1){R(tx-6,ty-22,1,22,'#b88a55');P(tx-6,ty-15,'#e3d0a8');R(tx-6,ty-14,6,1,'#d9c39a');for(let y=0;y<20;y++)P(tx+Math.round(Math.sin(y*.25)),ty-y,'#4f9a3f');[[-5,-8,-1],[2,-12,1],[-6,-16,-1],[2,-19,1],[-2,-22,0]].forEach(([dx,dy,d],i)=>{const s=sway(i);R(tx+dx+s,ty+dy,5,2,LEAF[2]);P(tx+dx+s+(d>0?4:0),ty+dy,LEAF[4]);P(tx+dx+s+2,ty+dy+1,LEAF[1])});P(tx+4+sway(1),ty-13,'#d8343f');P(tx+5+sway(1),ty-13,'#111');fx.tree=[tx-10,ty-26,20,26];return}
const h=[0,0,24,34,42][st],w=[0,0,3,5,7][st];for(let y=0;y<h;y++){R(tx-w/2,ty-y,w,1,BARK[1]);P(tx-w/2,ty-y,BARK[0]);P(tx+w/2-1,ty-y,BARK[2]);if(y%5===2)P(tx-w/2+1,ty-y,BARK[0])}
if(st>=4){R(tx-w/2-3,ty-1,3,2,BARK[1]);R(tx+w/2,ty-1,4,2,BARK[1]);ell(tx,ty-14,1,2,BARK[0])}
if(st>=3)for(let k=0;k<10;k++){P(tx+w/2+k,ty-h+8-k*.5,BARK[1]);P(tx-w/2-k,ty-h+10-k*.6,BARK[1])}
const cl={2:[[0,-30,10],[-9,-24,8],[9,-24,8],[0,-20,7]],3:[[0,-42,13],[-13,-34,11],[13,-34,11],[-7,-26,9],[8,-26,9],[0,-50,9]],4:[[0,-52,15],[-17,-44,13],[17,-44,13],[-10,-34,11],[11,-34,11],[-24,-34,9],[24,-34,9],[0,-62,10]]}[st];
cl.forEach(([dx,dy,r],i)=>ball(tx+dx+sway(i),ty+dy,r,LEAF,'#24502a'));
if(st===2){seed=13;for(let i=0;i<6;i++){const c=cl[i%4],x=tx+c[0]+(rnd()-.5)*c[2]+sway(i%4),y=ty+c[1]+(rnd()-.5)*c[2];P(x,y,'#fff');P(x+1,y,'#ffd0e0');P(x,y+1,'#ffd0e0')}}
if(st>=3){seed=11;for(let i=0;i<(st>=4?12:7);i++){const c=cl[i%cl.length],a=rnd()*6.28,d=rnd()*c[2]*.7,x=tx+c[0]+Math.cos(a)*d+sway(i%cl.length),y=ty+c[1]+Math.sin(a)*d;ball(x,y,2,['#a0242f','#d8343f','#ff6a6a'],'#5a1418');P(x-1,y-1,'#ffd0d0');P(x,y-3,'#4a3020')}}
const top=ty+Math.min(...cl.map(c=>c[1]-c[2]));fx.tree=[tx-30,top,60,ty-top];
if(st>=3){const bx=tx+14,by=ty-h+4,bl=(t%4)<.15,hop=(t%7)<.3?1:0;R(bx,by-hop,5,4,'#5a7fd6');R(bx+1,by-2-hop,3,2,'#5a7fd6');P(bx+3,by-1-hop,bl?'#5a7fd6':'#111');P(bx+4,by-hop,'#ffb000');R(bx-2,by+1-hop,2,2,'#4a6ac0');P(bx+1,by+2-hop,'#e8505b')}
if(st>=4){const ang=Math.sin(t*1.8)*.35,ox=tx-18,oy=ty-38,L=26,ex=ox+Math.sin(ang)*L,ey=oy+Math.cos(ang)*L;for(let k=0;k<=L;k++){P(ox+Math.sin(ang)*k,oy+Math.cos(ang)*k,'#d9c39a');P(ox+8+Math.sin(ang)*k,oy+Math.cos(ang)*k,'#d9c39a')}R(ex-1,ey,11,2,'#b5733a');R(ex-1,ey,11,1,'#d89252');
R(tx+2,ty-30,7,6,'#c9784a');R(tx+1,ty-32,9,2,'#8a4a2a');R(tx+4,ty-28,2,2,'#2b1a10');R(tx+3,ty-25,4,1,'#8a4a2a');
const p=(t%12)/12;let qx,qy,up=false;if(p<.2){qx=88+p/.2*26;qy=ty+3}else if(p<.4){qx=114;qy=ty+3-(p-.2)/.2*34;up=true}else if(p<.7){qx=113;qy=ty-31}else if(p<.85){qx=114;qy=ty-31+(p-.7)/.15*34;up=true}else{qx=114-(p-.85)/.15*26;qy=ty+3}
if(up){R(qx,qy-4,3,4,'#b06a3a');P(qx+1,qy-5,'#8a4a2a');ball(qx-1,qy+1,2,['#8a4a2a','#b06a3a','#d08a5a'])}else{R(qx,qy-3,4,3,'#b06a3a');R(qx+3,qy-5,2,2,'#b06a3a');P(qx+4,qy-5,'#111');P(qx+3,qy-6,'#8a4a2a');ball(qx-2,qy-5,2,['#8a4a2a','#b06a3a','#d08a5a'])}
const rx=58+Math.abs(((t*8)%80)-40),hop=Math.abs(Math.sin(t*5))*2;R(rx,ty+6-hop,7,5,'#f3efe6');R(rx+5,ty+3-hop,4,4,'#f3efe6');R(rx+6,ty-1-hop,1,4,'#f3efe6');R(rx+8,ty-1-hop,1,4,'#f3efe6');P(rx+6,ty-hop,'#ffc0c8');P(rx+7,ty+4-hop,'#222');P(rx,ty+7-hop,'#fff');fx.rabbit=[rx-3,ty-3,16,16]}}
function treeScene(st,t,fx){bg('t'+st,()=>treeBg(st));const T=TT[st];
const cl=[[((t*4)%320)-60,12,1],[((t*2.5+150)%320)-60,30,.8],[((t*3+260)%320)-60,22,.6]];cl.forEach(c=>cloud(c[0],c[1],c[2],st===0||st===4?['#e8b8a8','#f8d8c8','#fff4ec']:CW));fx.clouds=cl.map(([x,y,s])=>[x-6*s,y-8*s,30*s,20*s]);
if(st>=4){const bx=((t*3)%340)-50,by=30+Math.sin(t*.6)*4;ball(bx,by,7,['#c83a3a','#e85a4a','#ff8a6a']);R(bx-1,by-7,2,14,'#ffd23f');R(bx-6,by-1,12,1,'#ffd23f');line(bx-5,by+5,bx-2,by+11,'#6b4529');line(bx+5,by+5,bx+2,by+11,'#6b4529');R(bx-2,by+11,5,3,'#8a5a34');glow(bx,by+10,1,'#ffb000',.8)}
if(st>=1)birds(t,st>=3?5:3,st===4?'#5a3a3a':'#3a3a4a',st>=3?40:30);
if(st>=3){const a=t*1.2*(fx.wind>0?5:1),cx=64,cy=66;for(let k=0;k<4;k++){const an=a+k*Math.PI/2,c=Math.cos(an),s=Math.sin(an);for(let d=1;d<=11;d++){P(cx+c*d,cy+s*d,'#6b4529');if(d>3){P(cx+c*d-s*1.5,cy+s*d+c*1.5,'#f4efe2');P(cx+c*d-s*2.5,cy+s*d+c*2.5,'#e0d8c4')}}}ball(cx,cy,1,['#6b4529','#8a5a34']);
for(let i=0;i<4;i++){const k=(t*.35+i/4)%1;glow(31+k*8+Math.sin(t+i)*1.5,66-k*16,1+k*3|0,'#eeeef4',(1-k)*.55)}}
if(st>=1){seed=7;for(let i=0;i<70;i++){const x=rnd()*W|0,h=2+rnd()*4|0,sw=Math.round(Math.sin(t*2+x*.3)*.8);if(st>=3&&x<64&&x>4)continue;for(let k=0;k<h;k++)P(x+(k>h/2?sw:0),103-k,k===h-1?GR[3]:GR[1])}}
if(st===0){const h=Math.max(0,Math.sin(t*1.1))*5|0;if(h){R(70,124-h,2,h,'#e88a9a');P(70,124-h,'#111');R(70,124-h+2,2,1,'#d06a7a')}}
if(st>=1&&st<=3){const sx=((t*1.6)%280)-20;ball(sx+3,141,3,['#a8643a','#c88a52','#e0b07a']);P(sx+3,141,'#8a4a2a');P(sx+4,140,'#8a4a2a');R(sx-2,144,10,1,'#d8c8a0');R(sx+6,142,2,2,'#d8c8a0');P(sx+7,140,'#d8c8a0');P(sx+8,140,'#d8c8a0');P(sx+7,139,'#333');P(sx+8,139,'#333')}
if(st>=1&&st<=2){const lx=40+((t*3)%60);P(lx,110,'#d8343f');P(lx+1,110,'#d8343f');P(lx+1,109,'#111');P(lx,110,(t*2)%1<.5?'#111':'#d8343f')}
tree(st,t,fx);
if(st>=3){const fj=fx.frog?t-fx.frog:9,from=fx.frogSide?[46,127]:[22,131],to=fx.frogSide?[22,131]:[46,127];let fxp,fyp;if(fj<.7){const k=fj/.7;fxp=from[0]+(to[0]-from[0])*k;fyp=from[1]+(to[1]-from[1])*k-Math.sin(k*3.14)*12}else{if(fx.frog&&fj<1)fx.frogSide=!fx.frogSide,fx.frog=0;const p=fx.frogSide?[46,127]:[22,131];fxp=p[0];fyp=p[1]}
ell(fxp,fyp-1,3,2,'#4f9a3f');R(fxp-2,fyp-4,2,2,'#4f9a3f');R(fxp+1,fyp-4,2,2,'#4f9a3f');P(fxp-2,fyp-4,'#fff');P(fxp+2,fyp-4,'#fff');P(fxp-1,fyp-4,'#111');P(fxp+1,fyp-4,'#111');R(fxp-1,fyp,3,1,'#c8e09a');fx.pond=[6,121,56,20];
const dx=34+Math.sin(t*1.1)*12,dy=114+Math.sin(t*2.3)*3;R(dx-3,dy,7,1,'#2f8ab8');P(dx+4,dy,'#5fd0ff');g.globalAlpha=.6;R(dx-1,dy-2,2,2,'#e6f7ff');R(dx+1,dy-2,2,2,'#e6f7ff');g.globalAlpha=1}
if(st>=4){const d=Math.cos(t*.3)>0?1:-1,mx=34+Math.sin(t*.3)*12;[[0,0,0],[-7*d,1,1],[-12*d,1,1]].forEach(([o,yo,b])=>{const x=mx+o,y=131+yo;if(b){ell(x,y,2,1,'#ffe27a');P(x+2*d,y-2,'#ffe27a');P(x+3*d,y-2,'#ff9a2a')}else{ell(x,y,4,2,'#fff');R(x+2*d,y-5,3,3,'#fff');R(x+3*d,y-5,1,1,'#3a8a4a');P(x+(d>0?4:-2),y-4,'#ff9a2a');P(x+(d>0?5:-3),y-4,'#ff9a2a');P(x+3*d,y-4,'#111')}})}
if(st>=2)for(let b=0;b<(st>=4?3:2);b++){const bx=40+b*80+Math.sin(t*.7+b)*30,by=70+b*6+Math.sin(t*1.3+b*2)*12,f=(t*8+b)%1<.5;const c=['#ff8fc8','#ffd23f','#8ad8ff'][b];R(bx-(f?3:2),by-2,f?3:2,3,c);R(bx+1,by-2,f?3:2,3,c);P(bx-(f?3:2),by-2,'#fff');R(bx,by-2,1,4,'#333')}
if(st>=2)for(let i=0;i<3;i++){const bx=164+Math.sin(t*3+i*2)*14,by=118+Math.cos(t*4+i)*6;P(bx,by,'#ffd23f');P(bx+1,by,'#111');P(bx+2,by,'#ffd23f');if((t*20+i)%1<.5)P(bx+1,by-1,'#fff')}
if(st>=4){const kx=176+Math.sin(t*.8)*10,ky=32+Math.sin(t*1.3)*5;for(let k=0;k<=24;k++){const f=k/24;P(kx+(206-kx)*f,ky+5+(130-ky-5)*f+Math.sin(f*3.14)*8,'#f2efe6')}
for(let y=-5;y<=5;y++){const w=5-Math.abs(y);R(kx-w,ky+y,w*2+1,1,y<0?'#e8505b':'#ffd23f');P(kx,ky+y,'#fff')}for(let k=0;k<6;k++){const x=kx+Math.sin(t*3+k)*2,y=ky+6+k*3;P(x,y,'#6b4529');if(k%2)R(x-1,y,3,1,['#5a7fd6','#5fd068'][k%4>1?1:0])}fx.kite=[kx-8,ky-8,16,30]}
if(fx.rain>0){g.globalAlpha=.75;seed=5;for(let i=0;i<70;i++){const x=rnd()*W,y=(rnd()*H+t*90)%H;R(x,y,1,3,'#7fb6e6')}g.globalAlpha=1}
fx.ripples=fx.ripples.filter(r=>t-r.t<1.2);for(const r of fx.ripples){const k=(t-r.t)/1.2;g.globalAlpha=1-k;ring(r.x,r.y,2+k*10,1+k*3,'#e6f7ff');g.globalAlpha=1}
for(const l of fx.leaves){if(l.apple)ball(l.x,l.y,1,['#a0242f','#d8343f','#ff6a6a']);else{R(l.x,l.y,3,2,LEAF[3]);P(l.x,l.y,LEAF[4])}}
tint(T)}

// ================= 2. BỂ CÁ =================
const WAT=['#7fd0f0','#4fb0e0','#2f88c8','#1d64a6','#154a86'];
function fish(x,y,dir,c,stripe,t,sz=1){const f=dir>0?1:-1,X=dx=>x+dx*f*sz;const tail=Math.sin(t*10)>0?1:0;
for(let dx=-6;dx<=6;dx++){const hh=Math.round(Math.sqrt(1-(dx/6.5)**2)*3.5*sz);R(Math.min(X(dx),X(dx)+f*sz),y-hh,Math.max(1,sz),hh*2+1,c[1]);P(X(dx),y-hh,c[2])}
if(stripe===1){R(X(-1),y-3*sz,sz,7*sz,'#fff');R(X(3),y-2*sz,sz,5*sz,'#fff');P(X(-1)-f,y-3,'#111')}if(stripe===2){R(Math.min(X(-4),X(2)),y,6*sz,1,'#111')}
R(Math.min(X(-9),X(-7)),y-2-tail,2*sz,5+tail*2,c[0]);P(X(4),y-1,'#111');P(X(4)+f,y-2,'#fff');R(Math.min(X(-1),X(1)),y-5*sz,2,2,c[0])}
function tankBg(st){for(let y=0;y<H;y++){const f=y/H*(WAT.length-1),i=Math.floor(f),fr=f-i;for(let x=0;x<W;x++)P(x,y,WAT[Math.min(WAT.length-1,fr>bay(x,y)?i+1:i)])}
hill(H-24,7,.035,.7,'#2266a2','#2a70ac');hill(H-18,5,.06,2,'#2c78b2','#3482bb');
if(st>=4){const c='#235f9c';for(let y=0;y<14;y++){const w=42-y*1.2;R(26+y*.6,H-42+y,w,1,c)}R(46,H-68,2,26,c);R(36,H-62,20,1,c);R(62,H-58,2,16,c);R(56,H-54,8,1,c);R(30,H-50,12,8,c);for(let k=0;k<3;k++)ell(36+k*10,H-36,1,1,'#1a4f88');line(46,H-68,20,H-44,'#1f5794')}
for(let x=0;x<W;x++){const h=8+Math.sin(x*.09)*3+Math.sin(x*.23)*1.5;for(let y=H-h|0;y<H;y++)P(x,y,y<H-h+1?'#f6e6b0':(bay(x,y)>.75?'#c9ad6e':bay(x*2,y)>.9?'#a88a52':'#e2c88a'))}
seed=9;for(let i=0;i<14;i++){const x=rnd()*W,c=['#f2c0c8','#fff','#e6d3b0','#c8a0d8'][i%4];R(x,H-4-rnd()*4,2,1,c);if(i%4===0){P(x,H-9,c);P(x+1,H-10,c)}}
ball(22,H-12,7,['#4a5566','#66738a','#8592a8']);ball(34,H-9,4,['#5a6577','#77849a']);ball(206,H-11,8,['#4a5566','#66738a','#8592a8']);ball(218,H-9,5,['#5a6577','#77849a']);P(20,H-17,'#5fb070');P(21,H-18,'#5fb070');P(204,H-18,'#5fb070');
if(st>=1){const ax=46;R(ax,H-30,2,17,'#5a6070');ring(ax+.5,H-33,2,2,'#5a6070');R(ax-4,H-26,10,2,'#5a6070');line(ax-6,H-17,ax,H-12,'#5a6070');line(ax+7,H-17,ax+1,H-12,'#5a6070');P(ax-6,H-18,'#5a6070');P(ax+7,H-18,'#5a6070');P(ax,H-29,'#7a8090')}
if(st>=2){const c1='#b8a88a',c2='#9a8a70';R(98,H-36,22,26,c1);R(94,H-46,8,36,c1);R(116,H-46,8,36,c1);for(let k=0;k<3;k++){R(94+k*3,H-48,2,2,c1);R(116+k*3,H-48,2,2,c1)}for(let k=0;k<4;k++)R(99+k*6,H-38,3,2,c1);
for(let y=H-44;y<H-10;y+=4)for(let x=94;x<124;x+=6)R(x+((y>>2)%2)*3,y,3,1,c2);ell(109,H-14,4,6,'#2a1e18');R(105,H-14,9,4,'#2a1e18');R(97,H-40,2,3,'#2a1e18');R(119,H-40,2,3,'#2a1e18');R(108,H-30,3,4,'#2a1e18');
for(let i=0;i<8;i++)P(94+i*4,H-12-(i%3),'#5fb070');R(95,H-50,1,4,'#6a5a48');R(96,H-50,4,2,'#e8505b')}
if(st>=3){for(let k=0;k<3;k++){const cx=152+k*7;for(let y=0;y<16-k*3;y++){P(cx+Math.round(Math.sin(y*.5)*2),H-12-y,'#ff6f8f');if(y%5===2){R(cx+2,H-12-y,3,1,'#ff8fab');R(cx-4,H-14-y,3,1,'#ff8fab')}}}
for(let a=-1;a<=1;a+=.25)line(176,H-12,176+Math.sin(a)*12,H-14-Math.cos(a)*14,'#ff8a3a');for(let k=0;k<20;k++)P(176+Math.sin(-1+k*.1)*(6+k%3*2),H-14-Math.cos(-1+k*.1)*(7+k%3*2),'#ffb066');
ball(190,H-12,5,['#8a4aa8','#a85ac8','#c88ae0']);for(let y=-4;y<4;y+=2)R(186,H-12+y,8,1,'#7a3a98');
[[138,10],[141,7],[144,12]].forEach(([x,h])=>{R(x,H-12-h,3,h,'#ffd23f');R(x,H-12-h,3,1,'#c8a000');P(x+1,H-12-h,'#6a5000')});
const sxp=84,syp=H-8;[[0,-4],[3,-1],[2,3],[-2,3],[-3,-1]].forEach(([dx,dy])=>{for(let k=0;k<4;k++)P(sxp+dx*k/4,syp+dy*k/4,'#ffb43a')});P(sxp,syp,'#ff8a2a');
ball(228,H-26,4,['#a8742a','#d8a040','#ffd070']);ell(229,H-26,2,2,'#1d4a7a');P(228,H-27,'#8ad8ff');R(224,H-22,9,9,'#6a7a8a');R(224,H-22,9,1,'#8a9aaa');R(223,H-20,2,5,'#6a7a8a');R(232,H-20,2,5,'#6a7a8a');R(224,H-13,3,3,'#3a3a40');R(230,H-13,3,3,'#3a3a40');R(233,H-24,2,8,'#c8c8d0')}}
function tankScene(st,t,fx){bg('k'+st,()=>tankBg(st));fx.chest=fx.octo=fx.crab=null;
g.globalAlpha=.1;g.fillStyle='#fff';for(let i=0;i<5;i++){const x0=20+i*50+Math.sin(t*.5+i)*10;g.beginPath();g.moveTo(x0,0);g.lineTo(x0+14,0);g.lineTo(x0+44,H);g.lineTo(x0+24,H);g.fill()}g.globalAlpha=1;
for(let x=0;x<W;x+=2)P(x,1+Math.round(Math.sin(x*.2+t*2)),'#d8f4ff');R(0,0,W,1,'#bfe8ff');
if(st>=4){g.globalAlpha=.3;const mx=((t*7)%380)-70,my=34+Math.sin(t*.5)*3,fl=Math.sin(t*2);for(let dy=-12;dy<=12;dy++){const len=12-Math.abs(dy)*.75;R(mx+Math.abs(dy)*.5-6,my+dy*(1+fl*.08),Math.max(1,len),1,'#0e3a68')}line(mx-6,my,mx-20,my+1,'#0e3a68');g.globalAlpha=1}
const sny=H-24-((t*1.2)%100);ball(4,sny,2,['#a8643a','#c88a52','#e0b07a']);R(2,sny+2,1,4,'#d8c8a0');
if(st>=1){[[12,30],[30,24],[74,36],[132,26],[198,40],[236,30]].forEach(([bx,h],s)=>{for(let k=0;k<h;k++){const sw=Math.round(Math.sin(t*1.5+k*.18+s)*k/9);R(bx+sw,H-10-k,2,1,k%6<3?'#2f8a4a':'#3fa95c');if(k%7===3)R(bx+sw+(s%2?2:-2),H-10-k,2,1,'#55c070')}});
const sx=30+Math.sin(t*.5)*3,sy=H-20,tw=Math.sin(t*8)>.6?1:0;R(sx,sy,4,2,'#ff9a7a');R(sx+3,sy+1,2,2,'#ff9a7a');P(sx-1,sy+1,'#ff9a7a');P(sx,sy,'#111');line(sx,sy,sx-5,sy-3-tw,'#ffc0a8');line(sx+1,sy,sx-4,sy-4+tw,'#ffc0a8');P(sx+2,sy+2,'#e07a5a')}
if(st>=2){for(let i=0;i<10;i++){const bx=128+i*1.6;for(let k=0;k<8;k++)P(bx+Math.round(Math.sin(t*2+i+k*.5)*k/4),H-14-k,k>5?'#ffd0e8':'#ff9ad0')}ell(136,H-12,8,2,'#a85ac8')}
if(st>=3){const hy=70+Math.sin(t*1.2)*4,hx=200;const c='#ffb43a',d='#d8862a';R(hx,hy,3,4,c);R(hx+1,hy+4,3,5,c);R(hx+2,hy+9,2,3,c);P(hx+3,hy+12,c);P(hx+2,hy+13,c);P(hx+1,hy+12,c);R(hx-3,hy+1,3,1,c);P(hx+1,hy+1,'#111');P(hx+4,hy+5+(Math.sin(t*12)>0?0:1),'#ffe27a');P(hx+2,hy-1,d);P(hx,hy+5,d);P(hx+1,hy+7,d);
const sn=fx.crabSnap?t-fx.crabSnap:9,cx=100+Math.sin(t*.4)*44,cy=H-9-(sn<.5?Math.sin(sn/.5*3.14)*6:0),lg=Math.sin(t*12)>0?1:0;ell(cx,cy,4,2,'#d8443a');R(cx-3,cy-2,7,1,'#ff6a5a');[-2,2].forEach(dd=>{R(cx+dd,cy-4,1,2,'#d8443a');P(cx+dd,cy-5,'#111')});for(let k=0;k<3;k++){P(cx-5-(k%2)*lg,cy+1+k,'#b8342a');P(cx+5+(k%2)*(1-lg),cy+1+k,'#b8342a')}const cyy=sn<1?cy-6:cy-2;R(cx-8,cyy,3,3,'#e8504a');R(cx+6,cyy,3,3,'#e8504a');P(cx-8,cyy,'#ff8a7a');P(cx+8,cyy,'#ff8a7a');fx.crab=[cx-10,cy-8,20,12];
const scx=((t*16)%360)-60,scy=52+Math.sin(t*.7)*10;for(let i=0;i<12;i++){const x=scx-(i%4)*6-(i>>2)*2,y=scy+(i>>2)*5+Math.sin(t*3+i)*1.2;R(x,y,3,1,'#d8e4f0');P(x+2,y,'#fff');P(x-1,y-1,'#a8b8c8');P(x-1,y+1,'#a8b8c8')}}
if(st>=4){const pul=(Math.sin(t*2)+1)/2;[[180,40,0],[150,60,2]].forEach(([jx,jy,o])=>{const yy=jy+Math.sin(t+o)*6;g.globalAlpha=.35+pul*.3;ball(jx,yy,6,['#c07bff','#e3b0ff','#ffffff']);g.globalAlpha=.6;for(let k=0;k<4;k++)for(let y=0;y<10;y++)P(jx-5+k*3+Math.round(Math.sin(t*3+y*.6+k)),yy+7+y,'#e3b0ff');g.globalAlpha=1});
const cx=62,cy=H-15,open=fx.chestOpen;R(cx,cy,20,10,'#7a4a22');R(cx,cy,20,1,'#9a6a32');R(cx,cy+4,20,1,'#5a3416');R(cx+3,cy,1,10,'#c8a040');R(cx+16,cy,1,10,'#c8a040');R(cx+9,cy+3,3,3,'#ffd23f');if(open){R(cx,cy-7,20,5,'#8a5a2a');R(cx,cy-7,20,1,'#c8a040');for(let i=0;i<7;i++)P(cx+2+i*2.5,cy-1+(i%2),['#ffe27a','#ffd23f','#ff6a8a','#6fe0ff'][i%4]);glow(cx+10,cy-2,6,'#fff3b8',.25+pul*.2)}else{R(cx,cy-4,20,4,'#9a6a32');R(cx,cy-4,20,1,'#c8a040')}fx.chest=[cx-2,cy-8,24,20];
const tx=((t*12)%320)-40,ty=60+Math.sin(t*.8)*8,fl=Math.sin(t*4)*2;ball(tx,ty,7,['#3f7a5a','#4f9a72','#6fbf92'],'#24503a');for(let k=-4;k<=4;k+=4)R(tx+k-1,ty-2,2,1,'#2f6a4a');R(tx+7,ty-2,5,4,'#7fc39a');P(tx+10,ty-1,'#111');R(tx-3,ty+5+fl,4,2,'#7fc39a');R(tx+3,ty+5-fl,4,2,'#7fc39a');
const oh=fx.octo0?t-fx.octo0:9;if(oh>3){const ox=206,oy=H-22-Math.max(0,Math.sin(t*.7))*3;ball(ox,oy,5,['#7a3a9a','#9a52c0','#c080e0'],'#4a1a60');P(ox-2,oy,'#fff');P(ox+2,oy,'#fff');P(ox-2,oy+1,'#111');P(ox+2,oy+1,'#111');for(let i=0;i<5;i++){const bx=ox-4+i*2;for(let k=0;k<5;k++)P(bx+Math.round(Math.sin(t*3+i+k*.7)*1.2),oy+5+k,'#9a52c0')}fx.octo=[ox-8,oy-8,16,20]}else if(oh<1.5){g.globalAlpha=.6*(1-oh/1.5);ball(206,H-24,4+oh*6|0,['#1a1a2a','#2a2a3a']);g.globalAlpha=1}}
if(st>=2){if(!fx.fishes.length){fx.fishes=[{x:60,y:60,tx:130,ty:100,c:['#c84a00','#ff8a2a','#ffb066'],s:1},{x:150,y:90,tx:140,ty:104,c:['#c84a00','#ff8a2a','#ffb066'],s:1}]}
if(st>=3&&fx.fishes.length<5)fx.fishes.push({x:20,y:40,tx:200,ty:45,c:['#ffd23f','#2f6ad8','#6fa8ff'],s:2},{x:200,y:100,tx:30,ty:95,c:['#a08000','#ffd23f','#fff09a'],s:0},{x:120,y:30,tx:40,ty:50,c:['#ffd23f','#2f6ad8','#6fa8ff'],s:2});
fx.fishes.forEach((f,i)=>{const dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy);if(d<4){if(i<2&&Math.random()<.5){f.tx=128+Math.random()*16;f.ty=H-26+Math.random()*6}else{f.tx=20+Math.random()*200;f.ty=25+Math.random()*90}}else{f.x+=dx/d*.9;f.y+=dy/d*.6}f.dir=Math.abs(dx)>1?Math.sign(dx):(f.dir||1);fish(f.x,f.y,f.dir,f.c,f.s,t+i)})}
const src=[[24,H-18,6]];if(st>=2)src.push([109,H-30,4]);if(st>=3)src.push([230,H-31,5]);if(fx.chestOpen&&st>=4)src.push([72,H-20,4]);
src.forEach(([sx,sy,n],j)=>{for(let i=0;i<n;i++){const k=((t*.3+i/n+j*.13)%1),x=sx+Math.sin(t*2+i)*2,y=sy-k*(sy-4);g.globalAlpha=.75*(1-k*.4);P(x,y,'#e6f7ff');P(x+1,y,'#bfe8ff');if(i%2)P(x,y-1,'#fff');g.globalAlpha=1}})}

// ================= 3. SÂN BAY =================
const AT=[
{sky:['#8fc8f0','#a8d6f4','#c8e6f6','#e8f2e6'],sun:[40,40],sc:YS,mt:'#a8bccc',city:'#9ab0cc',win:'#d4e0ee',lit:0,gr:['#82b85e','#6fa452'],cl:CW,gw:'#6fb3e6'},
{sky:['#5aa2e8','#7ab8ee','#a3cff3','#cde5f5'],sun:[112,14],sc:YS,mt:'#98b0c8',city:'#8fa8c8',win:'#c9d8ea',lit:0,gr:['#82b85e','#6fa452'],cl:CW,gw:'#6fb3e6'},
{sky:['#62a6e4','#88bdec','#b4d6f0','#e6e6d4'],sun:[176,24],sc:YS,mt:'#9aaec0',city:'#8aa2c0',win:'#c9d8ea',lit:0,gr:['#7eb25a','#6a9e4e'],cl:CW,gw:'#6fb3e6'},
{sky:['#5a5c9c','#b0708c','#f09a70','#ffd08a'],sun:[204,76],sc:OS,mt:'#8a6a8a',city:'#6a5a80',win:'#f4c890',lit:.25,gr:['#86a058','#728c4a'],cl:CP,tint:['#ff8a50',.06],gw:'#f4c890'},
{sky:['#121838','#1c2452','#2c3470','#4e4480'],moon:[40,22],mt:'#232a4e',city:'#1e2448',win:'#ffd870',lit:.45,gr:['#2e4a3a','#263e32'],cl:null,gw:'#ffd870',night:1}];
function plane(x,y,s,col,f=1,night=0,t=0){const X=d=>x+d*f*s;R(Math.min(X(-14),X(14)),y-2*s,28*s,5*s,'#f4f6fb');R(Math.min(X(-14),X(14)),y+2*s,28*s,s,'#c9d0e0');R(Math.min(X(12),X(16)),y-s,4*s,3*s,'#f4f6fb');P(X(16),y,'#c9d0e0');R(Math.min(X(12),X(14)),y-s,2*s,s,'#3a5a8a');
for(let k=-9;k<10;k+=3)P(X(k),y-s,'#3a5a8a');R(Math.min(X(-14),X(-9)),y-8*s,5*s,6*s,col);R(Math.min(X(-14),X(-6)),y+s*.5,8*s,s,col);R(Math.min(X(-3),X(5)),y+s,8*s,2*s,'#c9d0e0');R(Math.min(X(-1),X(2)),y+3*s,3*s,2*s,'#8a93ad');
if(night){P(X(-3),y+2*s,'#ff3a3a');P(X(4),y+2*s,'#3aff6a');if((t*1.5)%1<.15){glow(X(-14),y-8*s,2,'#fff',.9)}}}
function portBg(st){const T=AT[st];sky(T.sky,0,92);
if(T.moon){seed=31;for(let i=0;i<46;i++)P(rnd()*W,rnd()*72,rnd()>.7?'#fff':'#a8b0d8');glow(T.moon[0],T.moon[1],12,'#e8e8ff',.15);ball(T.moon[0],T.moon[1],7,['#c8c8b0','#e8e8d0','#fffff0']);ell(T.moon[0]+2,T.moon[1]-2,1,1,'#c8c8b0');ell(T.moon[0]-3,T.moon[1]+2,1,1,'#d0d0b8')}
else{glow(T.sun[0],T.sun[1],15,'#fff6d8',.35);ball(T.sun[0],T.sun[1],st===3?11:8,T.sc)}
hill(84,6,.025,.8,T.mt,T.mt);
seed=2;for(let i=0;i<22;i++){const x=i*11,h=8+rnd()*22|0;R(x,92-h,10,h,T.city);if(rnd()>.6){R(x+4,92-h-5,1,5,T.city);if(T.night)P(x+4,92-h-6,'#ff3a3a')}for(let k=0;k<h-3;k+=4)for(let j=1;j<9;j+=3){const r=rnd();if(T.lit?r<T.lit:r>.5)P(x+j,92-h+2+k,T.win)}}
for(let y=92;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?T.gr[1]:T.gr[0]);
if(st<=1){for(let y=98;y<H;y++)for(let x=0;x<W;x++){const e=((x-130)/104)**2+((y-118)/22)**2;if(e<1)P(x,y,bay(x,y)>.8?'#8a6444':bay(x*3,y)>.9?'#6e4c30':'#a07a52')}
R(14,90,28,13,'#3a7ad0');for(let x=14;x<42;x+=3)R(x,90,1,13,'#2f66b4');R(14,90,28,1,'#6fa0e8');R(18,94,6,4,'#cfeaff');R(32,95,5,8,'#2a4a7a');R(30,86,10,4,'#ffd23f');P(31,87,'#333');P(33,87,'#333');P(35,87,'#333');
ball(212,104,7,['#6e4c30','#8a6444','#a88058']);ball(224,108,5,['#6e4c30','#8a6444','#a88058']);
[[60,112],[96,126],[190,122],[226,128]].forEach(([x,y])=>{R(x,y-6,1,7,'#c99a62');R(x+1,y-6,3,2,'#ff6a3d')})}
if(st===1){R(0,118,W,18,'#b89a70');for(let x=0;x<W;x+=6)P(x+((x/6)%2)*3,126,'#a08058');R(20,100,110,6,'#b8bccb');R(20,100,110,1,'#d8dce6');for(let x=24;x<130;x+=8)R(x,96,1,4,'#8a5a3a');
for(let i=0;i<4;i++)R(140,100+i*2,22,1,i%2?'#8a8f9a':'#a8adb8');for(let i=0;i<5;i++)ell(172+i*4,106,1,1,'#7a7f8a')}
if(st>=2){for(let y=118;y<136;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.7?'#5a5f70':'#686d80');R(0,118,W,1,'#8a8fa2');R(0,135,W,1,'#8a8fa2');for(let x=26;x<W;x+=18)R(x,126,10,2,'#f2efe0');for(let k=0;k<5;k++)R(4+k*4,120,2,14,'#f2efe0');
R(136,106,8,12,'#686d80');R(139,107,1,11,'#ffd23f');
R(20,86,110,20,'#e8edf6');R(20,84,110,3,'#4a4e8c');R(20,104,110,2,'#b8bccb');for(let i=0;i<12;i++){R(24+i*9,90,7,10,T.gw);if(!T.night){P(24+i*9,90,'#c8ecff');P(25+i*9,91,'#c8ecff')}}R(64,96,12,10,'#3a5a8a');R(64,96,12,1,'#8ad8ff');
R(56,76,27,8,'#2b2f5a');R(59,84,1,1,'#2b2f5a');R(79,84,1,1,'#2b2f5a');txt('AVION',58,77,T.night?'#ffe27a':'#ffd23f');
R(130,95,12,4,'#b8bccb');R(130,95,12,1,'#d8dce6');R(138,99,1,8,'#8a8fa2');
[[30,108],[50,108],[96,108],[116,108]].forEach(([x,y])=>{R(x,y-2,1,3,'#6b4529');ball(x,y-4,2,['#3f7a4a','#4f9a5a','#63b06c'])})}
if(st>=3){for(let y=0;y<10;y++){const w=Math.round(Math.sqrt(1-((10-y)/10)**2)*18);R(168-w,80+y,w*2,1,y%3?'#a8acbc':'#8a8fa2')}R(150,90,36,16,'#c8ccd8');for(let x=150;x<186;x+=6)R(x,90,1,16,'#a8acbc');R(156,94,24,12,'#3a3e50');ell(168,102,5,2,'#e8edf6');R(160,98,3,4,'#e8505b');
ell(216,110,10,4,'#58607a');ring(216,110,8,3,'#ffd23f');R(213,108,1,4,'#fff');R(218,108,1,4,'#fff');R(213,110,6,1,'#fff')}
if(st>=4){R(0,138,W,12,'#3e4256');for(let x=0;x<W;x+=14){R(x,140,1,8,'#8a8fa2');R(x+3,142,8,5,['#e8505b','#ffd23f','#e8edf6','#4a90e2','#5fd068'][(x/14)%5]);R(x+4,140,6,2,'#3a4a6a')}for(let x=30;x<W;x+=60){R(x,130,1,8,'#888');R(x-1,130,3,1,'#ccc');glow(x,132,6,'#ffe9a0',.18)}}
tint(T)}
function portScene(st,t,fx){bg('p'+st,()=>portBg(st));const T=AT[st];fx.plane=fx.tower=fx.heli=fx.digger=null;
if(T.cl){cloud(((t*3)%320)-50,16,.9,T.cl);cloud(((t*2+160)%320)-50,34,.7,T.cl)}
if(st<=2)birds(t,4,'#3a3a4a',30);
if(st===3){const k=(t%16)/16,x=-20+k*290,y=26-k*8;for(let i=1;i<60;i++){g.globalAlpha=.6*(1-i/60);P(x-6-i,y+i*.03,'#fff')}g.globalAlpha=1;plane(x,y,.4,'#e8505b')}
if(st===4){seed=33;for(let i=0;i<6;i++){const x=rnd()*W,y=rnd()*60;if((t*1.3+i*.37)%1<.5)P(x,y,'#fff')}const k=(t%20)/20,x=260-k*300;P(x,20,(t*2)%1<.5?'#ff3a3a':'#fff');P(x+3,20,'#3aff6a')}
const twx=192;
if(st===0){const ex=150,ey=104,sp=fx.dig>0?4:1.3;R(ex-10,ey,24,5,'#3a3a40');for(let k=0;k<6;k++)P(ex-8+k*4,ey+2,(k+Math.floor(t*6))%2?'#6a6a70':'#222');R(ex-6,ey-9,14,9,'#ffb000');R(ex-6,ey-9,14,1,'#ffd04a');R(ex+2,ey-8,5,5,'#8ad8ff');P(ex+2,ey-8,'#d8f4ff');R(ex-6,ey-3,8,2,'#d89000');
const a1=.75+Math.sin(t*sp)*.25,bx=ex-5,by=ey-7,b2x=bx-Math.cos(a1)*14,b2y=by-Math.sin(a1)*14,ky=b2y+10+Math.sin(t*sp+1)*4,kx=b2x-4;line(bx,by,b2x,b2y,'#e8a000');line(bx,by+1,b2x,b2y+1,'#c88800');line(b2x,b2y,kx,ky,'#e8a000');R(kx-4,ky,5,3,'#7a7f8a');P(kx-4,ky+3,'#555');P(kx-2,ky+3,'#555');
if(Math.sin(t*sp)<-.6){seed=Math.floor(t*10)+1;for(let i=0;i<5;i++)P(kx-3+rnd()*5,ky+3+rnd()*5,'#8a6444')}fx.digger=[ex-28,ey-28,44,34];
const dx=((t*12)%320)-40;R(dx,104,16,5,'#8a8f9a');R(dx,103,16,1,'#a8adb8');R(dx+2,101,12,2,'#8a6444');R(dx+16,101,7,8,'#ffb000');R(dx+19,102,3,3,'#8ad8ff');[3,13,20].forEach(o=>ball(dx+o,110,2,['#222','#444']))}
if(st<=1){[[(t*5)%200+20,0],[200-(t*4)%180,1]].forEach(([wx,i])=>{const fr=Math.floor(t*6+i)%2;R(wx,110,3,4,'#ff8a2a');R(wx,111,3,1,'#ffe27a');R(wx,108,3,2,'#f2c9a0');R(wx,107,3,1,'#ffd23f');R(wx+fr,114,1,3,'#3a4a8a');R(wx+2-fr,114,1,3,'#3a4a8a')})}
if(st===1){const mx=((t*9)%320)-40;ell(mx+7,104,7,4,'#e8e8f0');const off=Math.floor(t*8)%6;for(let k=0;k<3;k++){const x=mx+1+((k*5+off)%13);R(x,101,1,7,'#e8505b')}R(mx+15,100,7,8,'#4a90e2');R(mx+18,101,3,3,'#8ad8ff');[3,10,18].forEach(o=>ball(mx+o,110,2,['#222','#444']))}
if(st>=1){const built=st===1;for(let y=0;y<38;y++){R(twx,104-y,8,1,built?'#b8bccb':'#5c6188');if(!built)P(twx,104-y,'#4a4e78')}
if(built){for(let y=0;y<38;y+=6)R(twx-4,104-y,16,1,'#d9b36a');R(twx-3,66,1,38,'#d9b36a');R(twx+10,66,1,38,'#d9b36a');const sw=Math.sin(t*1.5)*3;R(twx-30,58,50,2,'#ffb000');for(let x=twx-30;x<twx+20;x+=3)P(x,57,'#d89000');R(twx+18,58,1,24,'#ffb000');R(twx+12,60,6,4,'#8a8f9a');for(let k=0;k<12;k++)P(twx-24+sw*k/12,60+k,'#555');R(twx-27+sw,72,7,5,'#9aa0b5');if((t*7)%1<.4){P(twx+2+Math.random()*4,67,'#fff');P(twx+3,66,'#ffe27a')}}
else{R(twx-5,58,18,8,'#3d4170');R(twx-4,59,16,5,T.night?'#ffe9a0':'#8ad8ff');P(twx-3,59,'#e6f7ff');R(twx-6,56,20,2,'#2b2f5a');const rw=Math.round(Math.abs(Math.cos(t*2))*4)+1;R(twx+4-rw,52,rw*2,2,'#c8ccd8');R(twx+4,54,1,2,'#888');const on=(t*2)%1<.5||fx.beacon>0;P(twx+4,50,on?'#ff3a3a':'#7a2020');if(on)glow(twx+4,50,2,'#ff6a6a',.5)}fx.tower=[twx-8,46,24,60];
const ws=Math.sin(t*3);R(234,90,1,16,'#888');for(let k=0;k<6;k++)P(235+k,90+ws*k/6+k*.2,k%2?'#fff':'#ff6a3d')}
if(st===2){const p=(t%22)/22,fx2=p<.3?260-(p/.3)*68:p<.7?192:192+(p-.7)/.3*80;R(fx2,105,6,7,'#e8505b');R(fx2+1,106,3,3,'#8ad8ff');ell(fx2+14,108,8,3,'#e8edf6');R(fx2+6,108,16,1,'#e8505b');[3,12,20].forEach(o=>ball(fx2+o,113,1,['#222','#444']))}
if(st>=2){if(!fx.fly){plane(160,110,1.5,'#e8505b',1,T.night,t);fx.plane=[130,96,64,22]}else{const k=(t-fx.fly)/3;if(k>1.3)fx.fly=0;else{const x=160+k*k*260,y=110-Math.max(0,k-.35)*120;plane(x,y,1.5,'#e8505b',1,T.night,t)}}}
if(st>=3){for(let i=0;i<14;i++){const on=((t*3-i*.25)%1+1)%1<.3;const c=on?'#ffe27a':(T.night?'#c8a040':'#a08a40');R(6+i*17,117,2,2,c);R(6+i*17,136,2,2,c);if(on&&T.night){glow(7+i*17,118,2,'#ffe27a',.4);glow(7+i*17,137,2,'#ffe27a',.4)}}
const cx=((t*14)%300)-40;R(cx,110,10,5,'#ffb000');R(cx+2,106,5,4,'#8ad8ff');[['#e8505b',12],['#4a90e2',19],['#5fd068',26]].forEach(([c,o])=>{R(cx+o,111,6,4,'#6b6f99');R(cx+o+1,108,4,3,c)});P(cx+2,115,'#222');P(cx+8,115,'#222');
seed=8;for(let i=0;i<6;i++){const px=36+((t*6+i*30)%86),py=107+(i%2),fr=Math.floor(t*5+i)%2;R(px,py,2,4,['#e8505b','#4a90e2','#ffd23f'][i%3]);P(px,py-1,'#f2c9a0');P(px+fr,py+4,'#333');if(i%2)R(px+2,py+2,2,2,'#6a4a3a')}
const hs=fx.heli0?t-fx.heli0:99;let hx=216,hy=106;if(hs<10){if(hs<2.5)hy=106-hs/2.5*50;else if(hs<7.5){hx=216+Math.sin((hs-2.5)/5*6.28)*60;hy=56+Math.sin((hs-2.5)*2)*3}else hy=56+(hs-7.5)/2.5*50}
ell(hx,hy,6,3,'#e8505b');R(hx+1,hy-2,4,3,'#8ad8ff');line(hx-6,hy-1,hx-16,hy-2,'#c83a3a');R(hx-17,hy-5,2,4,'#c83a3a');const rl=Math.round(Math.abs(Math.cos(t*25))*12)+2;R(hx-rl,hy-5,rl*2,1,'#333');P(hx,hy-4,'#333');R(hx-4,hy+4,10,1,'#555');P(hx-3,hy+3,'#555');P(hx+4,hy+3,'#555');if(T.night&&(t*2)%1<.3)P(hx-17,hy-5,'#ff3a3a');fx.heli=[hx-18,hy-8,26,14]}
if(st>=4){const k=(t%14)/14;let x,y;if(k<.45){x=-40+k/.45*170;y=60+k/.45*64}else if(k<.75){const q=(k-.45)/.3;x=130+(1-(1-q)*(1-q))*70;y=124}if(x!==undefined){plane(x,y,1,'#4a90e2',1,1,t);if(k<.45)glow(x+16,y,3,'#fff6d0',.6)}}
tint(T)}

// ---- đăng ký 3 nền đầu ----
THEMES.push({name:'Mầm cây',draw:treeScene,
stages:['Bình minh: đất vừa xới, hạt nảy mầm, giun ngoi lên, bình tưới, xẻng, túi hạt','Sáng: cây non có cọc, cỏ mọc, nấm, bọ rùa, ốc sên, chim bay qua','Trưa: cây nhỏ ra hoa, luống cà rốt, bù nhìn, bướm, ong, rặng cây xa','Chiều: cây ra táo, ao có ếch, chuồn chuồn, trang trại, cối xay gió, hàng rào','Hoàng hôn: cổ thụ, xích đu, chuồng chim, sóc, thỏ, vịt con, diều, khinh khí cầu, picnic'],
tip:'Chạm: cây (rung, rụng lá/táo) · mây (mưa) · ao (ếch nhảy) · cối xay gió (quay nhanh) · diều.',
amb(st){if(st===0)noise(2.5,.02,500,0,true);else{chirp();if(st>=3&&Math.random()<.3)tone(180,.15,.03,'triangle',.5,140)}},
tap(x,y,t,st){if(st>=4&&inR(fx.kite,x,y)){tone(700,.3,.04,'triangle',0,1100);noise(.5,.03,2000);return}
if(st>=3&&inR(fx.pond,x,y)){fx.ripples.push({x,y,t});if(!fx.frog)fx.frog=t;tone(180,.12,.05,'square',0,120);tone(160,.12,.04,'square',.15,110);return}
if(st>=3&&Math.hypot(x-64,y-66)<13){fx.wind=3;noise(1.2,.04,1200,0,true);return}
if(fx.clouds&&fx.clouds.some(c=>inR(c,x,y))){fx.rain=2.5;for(let i=0;i<8;i++)tone(1100+Math.random()*900,.08,.02,'sine',i*.1);return}
if(inR(fx.tree,x,y)){for(let i=0;i<4;i++)fx.leaves.push({x:fx.tree[0]+Math.random()*fx.tree[2],y:fx.tree[1]+Math.random()*fx.tree[3]*.5});if(st>=3)fx.leaves.push({apple:true,x:fx.tree[0]+10+Math.random()*40,y:fx.tree[1]+20,ground:110+Math.random()*8});tone(330,.25,.05,'triangle');tone(440,.2,.03,'triangle',.08);if(st>=3)tone(200,.1,.05,'sine',.5,120);return}
if(st>=4&&inR(fx.rabbit,x,y)){tone(900,.08,.04,'sine',0,1400);tone(1200,.08,.03,'sine',.1,1600)}},
// bảng gỗ treo dây, chữ khắc; góc bảng mọc lá theo chặng
clock(st,t,s){const w=digW(s)+12,x=Math.round(120-w/2+Math.sin(t*1.2)*1),y=5;line(x+6,0,x+6,y,'#c8a878');line(x+w-7,0,x+w-7,y,'#c8a878');
panel(x,y,w,21,'#b5733a','#6b4529','#d89252');R(x+1,y+10,w-2,1,'#8a5a2a');seed=40;for(let i=0;i<10;i++)R(x+2+rnd()*(w-8),y+2+rnd()*17,3+rnd()*5,1,'#a0652f');[[x+2,y+2],[x+w-3,y+2],[x+2,y+18],[x+w-3,y+18]].forEach(([a,b])=>P(a,b,'#e3d0a8'));
digits(s,x+6,y+4,2,'#4a2a14',{sh:['#e3a868',0,1]});for(let i=0;i<=st;i++){const lx=x+w-2+(i%2?2:-1),ly=y+16-i*3;R(lx,ly,2,1,LEAF[3]);P(lx+1,ly-1,LEAF[4])}}});
THEMES.push({name:'Bể cá',draw:tankScene,
stages:['Bể trống: cát, đá, vỏ sò, ốc bám kính, bọt nước','Rong biển, mỏ neo, tôm nhỏ','Lâu đài, hải quỳ, đôi cá hề','San hô, bọt biển, sao biển, cá ngựa, cua, đàn cá nhỏ, thợ lặn','Xác tàu đắm, cá đuối, rùa biển, sứa, bạch tuộc, rương báu'],
tip:'Chạm: nước (cá bơi tới) · rương (mở) · bạch tuộc (phun mực, trốn) · cua (giơ càng nhảy).',
amb(){for(let i=0;i<3;i++)tone(300+Math.random()*200,.09,.025,'sine',i*.13,900)},
tap(x,y,t,st){if(inR(fx.chest,x,y)){fx.chestOpen=!fx.chestOpen;[784,988,1318].forEach((f,i)=>tone(f,.4,.05,'sine',i*.1));return}
if(inR(fx.octo,x,y)){fx.octo0=t;noise(.6,.05,600);tone(400,.3,.04,'sine',0,150);return}
if(inR(fx.crab,x,y)){fx.crabSnap=t;tone(1500,.04,.05,'square');tone(1500,.04,.05,'square',.12);return}
fx.fishes.forEach((f,i)=>{f.tx=x+(i-1)*10;f.ty=y+(i%2)*6});tone(700,.15,.03,'sine',0,1100);tone(900,.15,.03,'sine',.08,1300)},
// chữ trong veo màu nước, gợn sóng từng số, bọt nhỏ bay lên từ chữ
clock(st,t,s){const w=digW(s,3),x=Math.round(120-w/2),y=12,dy=(ci)=>Math.round(Math.sin(t*1.8+ci*.9)*1.5);
g.globalAlpha=.22;digits(s,x+1,y+2,3,'#0e3a68',{dy});g.globalAlpha=.5;digits(s,x,y,3,(px,py)=>py<6?'#ffffff':'#d8f4ff',{dy});g.globalAlpha=.85;digCells(s,x,y,3,dy).forEach(c=>{if(c[4]===0)R(c[0],c[1],3,1,'#ffffff')});
for(let i=0;i<6;i++){const k=(t*.4+i/6)%1;g.globalAlpha=.7*(1-k);P(x+6+i*((w-12)/5),y-2-k*12,'#ffffff')}g.globalAlpha=1}});
THEMES.push({name:'Sân bay',draw:portScene,
stages:['Sáng: bãi đất trống, lán công trường, máy xúc, xe ben, công nhân','Trưa: đổ móng, san đường băng, dựng tháp, cần cẩu, xe bồn trộn','Chiều: nhà ga AVION, tháp điều khiển có radar, máy bay đầu tiên, xe tiếp dầu','Hoàng hôn: nhà chứa máy bay, trực thăng, xe hành lý, hành khách, đèn đường băng','Đêm: thành phố lên đèn, bãi đỗ xe, máy bay hạ cánh, đèn nháy trên trời'],
tip:'Chạm: máy xúc (đào nhanh) · máy bay (cất cánh) · tháp (đèn hiệu) · trực thăng (bay một vòng).',
amb(st){if(st<=1){tone(220,.06,.03,'square');tone(220,.06,.03,'square',.25);noise(.3,.02,1500,.1)}else if(Math.random()<.3){tone(660,.5,.035,'sine');tone(550,.6,.035,'sine',.35)}else noise(2.6,.025,400,0,true)},
tap(x,y,t,st){if(inR(fx.digger,x,y)){fx.dig=3;noise(1.5,.04,300);tone(110,.4,.03,'sawtooth');return}
if(inR(fx.heli,x,y)&&!(fx.heli0&&t-fx.heli0<10)){fx.heli0=t;noise(4,.04,900,0,true);return}
if(inR(fx.plane,x,y)){fx.fly=t;noise(3,.05,700,0,true);tone(180,2,.03,'sawtooth',0,320);return}
if(inR(fx.tower,x,y)){fx.beacon=1.5;tone(880,.12,.04,'square');tone(880,.12,.04,'square',.22)}},
// bảng lật DEPARTURES: mỗi số một ô, đổi số thì lật nửa trên
clock(st,t,s){const x=88,y=4,cw=13,ch=18;panel(x,y,66,29,'#1d2142','#4a4f86','#2e3366');txt('AVION',x+4,y+2,'#ffd23f');R(x+28,y+4,9,1,'#8a90c8');P(x+33,y+3,'#8a90c8');P(x+34,y+5,'#8a90c8');R(x+40,y+3,23,3,'#2e3366');for(let i=0;i<3;i++)P(x+42+i*8,y+4,(t*2+i)%3<1?'#5fd068':'#2e3366');
fx.flap=fx.flap||{};let cx=x+3;[...s].forEach((c,i)=>{if(c===':'){if((t%1)<.6){R(cx+1,y+15,2,2,'#ffd23f');R(cx+1,y+21,2,2,'#ffd23f')}cx+=5;return}
if(fx.flap[i]!==c){fx.flap[i]=c;fx.flap['t'+i]=t}R(cx,y+9,cw-1,ch,'#0c0f24');R(cx+1,y+10,cw-3,ch-2,'#262a52');digits(c,cx+1,y+11,2,'#ffd23f');R(cx,y+9+ch/2,cw-1,1,'#0c0f24');
const ft=t-(fx.flap['t'+i]||-9);if(ft<.15){R(cx+1,y+10+(ft/.15)*(ch/2-1),cw-3,ch/2-1-(ft/.15)*(ch/2-1),'#3a3f70')}cx+=cw})}});
// ===== Nền 4–8: Bãi biển, Vũ trụ, Làng tuyết, Vườn Nhật, Quán cà phê =====
const person=(x,y,shirt,hair,t=0,walk=0,skin='#f2c9a0')=>{const fr=walk?Math.floor(t*6)%2:0;R(x,y-12,4,2,hair);R(x,y-10,4,3,skin);P(x+3,y-9,'#222');R(x-1,y-7,6,5,shirt);R(x,y-2,1,2+fr,'#3a4a6a');R(x+3,y-2,1,3-fr,'#3a4a6a')};
const skyBy=(T)=>sky(T.sky,0,T.hz||100);
const stars=(n,s,h,col='#fff')=>{seed=s;for(let i=0;i<n;i++){const x=rnd()*W,y=rnd()*h,b=rnd();P(x,y,b>.8?col:b>.4?'#a8b0d8':'#6a7098')}};
const twinkle=(n,s,h,t)=>{seed=s;for(let i=0;i<n;i++){const x=rnd()*W,y=rnd()*h;if((t*1.3+i*.37)%1<.4)P(x,y,'#fff')}};

// ---------- 4. BÃI BIỂN ----------
const BE=[
{sky:['#f4a8a0','#f8c4a8','#fbdcc0','#fdeedc'],sun:[40,60],sc:OS,sea:['#7fb8d8','#5a9ac8','#3f7ab0'],tint:['#ff9a80',.05]},
{sky:['#7cc0f0','#9ad0f4','#bce0f6','#dcf0f8'],sun:[60,26],sc:YS,sea:['#4fc0e0','#2fa0d0','#1f80b8']},
{sky:['#5ab0ec','#80c4f0','#a8d8f4','#d0ecf8'],sun:[120,14],sc:YS,sea:['#3fc8d8','#1fa8c8','#1a88b8']},
{sky:['#64a8e0','#8ac0e8','#b4d4ec','#f0e4c8'],sun:[190,30],sc:YS,sea:['#3fb0d0','#2a90c0','#1f70a8']},
{sky:['#4a3a7a','#b0607a','#f08a5a','#ffc070'],sun:[120,68],sc:OS,sea:['#a86a7a','#7a5080','#4a3a70'],tint:['#ff7040',.07],night:1}];
function beachBg(st){const T=BE[st];sky(T.sky,0,70);glow(T.sun[0],T.sun[1],16,'#fff6d8',.3);ball(T.sun[0],T.sun[1],st===4?12:8,T.sc);
ell(56,70,22,4,st===4?'#4a3050':'#6a9a8a');R(50,60,1,8,st===4?'#3a2040':'#5a7a5a');ell(48,60,4,1,st===4?'#3a2040':'#4a8a4a');ell(54,60,4,1,st===4?'#3a2040':'#4a8a4a');
for(let y=70;y<102;y++){const f=(y-70)/32*2,i=Math.floor(f),fr=f-i;for(let x=0;x<W;x++)P(x,y,T.sea[Math.min(2,fr>bay(x,y)?i+1:i)])}R(0,70,W,1,'#ffffff');
for(let y=100;y<H;y++)for(let x=0;x<W;x++)P(x,y,y<106?(bay(x,y)>.5?'#d8bc80':'#cfb070'):bay(x,y)>.8?'#e6c888':bay(x*3,y)>.95?'#c8a868':'#f2dca0');
seed=50;for(let i=0;i<12;i++){const x=rnd()*W,y=110+rnd()*36;R(x,y,2,1,['#fff','#f2c0c8','#e6d3b0'][i%3])}
if(st===0){for(let i=0;i<9;i++){const x=150+i*9,y=140-i*3;ell(x,y,1,1,'#d8bc80');ell(x+3,y+2,1,1,'#d8bc80')}const sx=196,sy=118;[[0,-4],[3,-1],[2,3],[-2,3],[-3,-1]].forEach(([dx,dy])=>{for(let k=0;k<4;k++)P(sx+dx*k/4,sy+dy*k/4,'#ff8a5a')});
R(58,120,9,8,'#e8505b');R(57,119,11,2,'#ff7a7a');R(59,122,7,1,'#c83a3a');line(70,112,66,124,'#8a5a34');R(69,110,4,3,'#ffd23f')}
if(st>=1){const cx=60,cy=126,big=st>=2;R(cx-12,cy-6,24,8,'#d8b878');R(cx-12,cy-6,24,1,'#f0d8a0');R(cx-4,cy-16,8,10,'#d8b878');for(let k=0;k<3;k++)R(cx-4+k*3,cy-18,2,2,'#d8b878');R(cx-1,cy-4,3,4,'#a88a52');
if(big){[[-12],[8]].forEach(([o])=>{R(cx+o,cy-14,5,8,'#d8b878');R(cx+o,cy-16,2,2,'#d8b878');R(cx+o+3,cy-16,2,2,'#d8b878')});R(cx,cy-24,1,8,'#8a5a34');R(cx+1,cy-24,4,3,'#e8505b')}
R(140,104,1,20,'#888');for(let k=0;k<8;k++){const w=k*2.2;R(140-w,96+k,w*2+1,1,(k>>1)%2?'#fff':'#e8505b')}R(126,122,24,6,'#5a9ae8');for(let x=126;x<150;x+=4)R(x,122,2,6,'#fff')}
if(st>=2){for(let k=0;k<26;k++){const x=22+Math.sin(k*.08)*4-k*.15,y=124-k*1.6;R(x,y,3,2,k%3?'#8a6a42':'#a8845a')}
[[156,118],[172,118]].forEach(([x,y])=>{line(x,y,x+10,y-6,'#e8e8f0');line(x,y,x+3,y+6,'#c8c8d0');line(x+10,y-6,x+11,y+6,'#c8c8d0');for(let k=0;k<6;k++)line(x+1+k*1.6,y-1-k,x+2+k*1.6,y+3-k*.6,k%2?'#ffd23f':'#4a90e2')});R(186,118,8,6,'#4a90e2');R(186,118,8,2,'#fff')}
if(st>=3){for(let y=50;y<H;y++){const w=Math.max(0,(y-50)*.8);if(y<104)R(W-14-w*.4,y,14+w*.4,1,bay(0,y)>.5?'#8a7a6a':'#7a6a5a')}ell(228,52,12,3,'#6a5a4a');
for(let y=0;y<20;y++)R(222,30+y,8,1,(y>>2)%2?'#fff':'#e8505b');R(220,26,12,4,'#3a3a4a');R(222,24,8,2,'#ffe27a');R(221,22,10,2,'#3a3a4a');R(225,20,2,2,'#3a3a4a')}
if(st>=4){for(let x=150;x<210;x+=1)P(x,88,'#8a6a4a');R(150,89,60,2,'#a8845a');for(let x=152;x<210;x+=10)R(x,91,2,10,'#6a4a3a');R(116,124,10,2,'#6a4a2a');R(118,122,2,6,'#5a3a1a');
R(130,124,4,6,'#c87a3a');ell(132,122,3,3,'#c87a3a');R(132,112,1,10,'#4a2a1a')}
tint(T)}
function beachScene(st,t){bg('be'+st,()=>beachBg(st));const T=BE[st];fx.sea=[0,70,W,32];
cloud(((t*3)%320)-50,14,.8,st===4?CP:CW);cloud(((t*2+170)%320)-50,30,.6,st===4?CP:CW);birds(t,st+2,'#5a5a6a',36);
for(let i=0;i<30;i++){const x=(i*37+t*6)%W,y=72+(i*7)%26;P(x,y,'#e6f7ff');P(x+1,y,'#e6f7ff')}
if(st===4)for(let y=72;y<100;y+=2){const w=12-(y-72)*.25+Math.sin(t*3+y)*2;g.globalAlpha=.6;R(120-w,y,w*2,1,'#ffd08a');g.globalAlpha=1}
if(st>=3){const bx=70+Math.sin(t*.12)*40,by=84+Math.sin(t*1.5)*1;R(bx-7,by,14,3,'#8a4a2a');R(bx-5,by+3,10,1,'#6a3a1a');R(bx,by-14,1,14,'#5a3a1a');for(let k=0;k<12;k++)R(bx+1,by-13+k,k*.6,1,'#fff');for(let k=0;k<9;k++)R(bx-k*.5,by-10+k,k*.5,1,'#ffd8d8')}
const sh=101+Math.sin(t*.8)*2.5+(fx.wave?Math.max(0,4-(t-fx.wave)*3):0);for(let x=0;x<W;x++){const y=sh+Math.sin(x*.25+t*2)*1;P(x,y,'#ffffff');if(bay(x,3)>.5)P(x,y+1,'#e6f7ff');g.globalAlpha=.35;R(x,y-3,1,3,'#ffffff');g.globalAlpha=1}
if(st>=2){const sw=Math.sin(t*1.2)*1.5,tx=18,ty=82;for(let f=0;f<6;f++){const a=-2.6+f*.55;for(let k=0;k<14;k++){const x=tx+Math.cos(a)*k+sw*k/14,y=ty+Math.sin(a)*k*.6+k*k*.04;P(x,y,k%3?'#3f8a3d':'#58a84a');P(x,y+1,'#2f6b33')}}ball(tx+1,ty+3,2,['#6a4a2a','#8a6a3a']);ball(tx+4,ty+2,2,['#6a4a2a','#8a6a3a'])}
if(st>=3){const hid=fx.crab0&&t-fx.crab0<3;if(!hid){const cx=170+Math.sin(t*.5)*30,cy=136,lg=Math.sin(t*12)>0;ell(cx,cy,3,2,'#e8504a');P(cx-1,cy-3,'#111');P(cx+1,cy-3,'#111');R(cx-6,cy-3,2,2,'#e8504a');R(cx+5,cy-3,2,2,'#e8504a');P(cx-4+(lg?1:0),cy+2,'#c8342a');P(cx+4-(lg?1:0),cy+2,'#c8342a');fx.crab=[cx-8,cy-6,16,10]}else fx.crab=null;
const bx=100+Math.abs(((t*14)%120)-60),by=128-Math.abs(Math.sin(t*3))*10;ball(bx,by,3,['#e8505b','#ffd23f','#fff']);fx.ball=[bx-5,by-5,10,10];
const bt=(t*.8)%6.28,bl=Math.cos(bt);if(bl>0){g.globalAlpha=.18*bl;g.fillStyle='#fff6b0';g.beginPath();g.moveTo(226,25);g.lineTo(226-120*bl,8);g.lineTo(226-120*bl,44);g.fill();g.globalAlpha=1}glow(226,25,2+(fx.horn&&t-fx.horn<1?3:0),'#fff3a0',.8);fx.light=[216,16,20,40]}
if(st>=4){for(let x=152;x<210;x+=6)glow(x,86+Math.sin(x)*1,1,(Math.floor(t*2+x/6)%2)?'#ffe27a':'#ff9a6a',.9);
const fl=Math.sin(t*20)*1;ball(121,119,3,['#e8602a','#ff8a3a','#ffd23f']);ball(121+fl,115,2,['#ff8a3a','#ffd23f','#fff3b8']);glow(121,118,9,'#ffb060',.12);for(let i=0;i<4;i++){const k=(t*.7+i/4)%1;g.globalAlpha=1-k;P(121+Math.sin(t*4+i)*3,112-k*20,'#ffd23f');g.globalAlpha=1}}
fx.castle=[44,100,34,30];tint(T)}
THEMES.push({name:'Bãi biển',draw:beachScene,
stages:['Bình minh: bãi cát vắng, vỏ sò, sao biển, dấu chân, xô và xẻng','Sáng: lâu đài cát nhỏ, ô dù, khăn tắm','Trưa: lâu đài cát có cờ, cây dừa, ghế nằm, thùng đá','Chiều: vách đá, hải đăng quay đèn, thuyền buồm, cua, bóng biển','Hoàng hôn: cầu gỗ giăng đèn, lửa trại, đàn guitar, mặt trời lặn trên biển'],
tip:'Chạm: biển (sóng đánh) · cua (trốn vào cát) · hải đăng (còi) · lâu đài cát · bóng biển.',
amb(st){noise(3,.03,600,0,true);if(Math.random()<.4)for(let i=0;i<2;i++)tone(1800,.12,.02,'sine',i*.2,1300)},
tap(x,y,t,st){if(st>=3&&inR(fx.crab,x,y)){fx.crab0=t;tone(1200,.05,.04,'square');return}if(st>=3&&inR(fx.light,x,y)){fx.horn=t;tone(110,1.2,.06,'sawtooth');tone(146,1.2,.04,'sawtooth');return}
if(st>=3&&inR(fx.ball,x,y)){tone(300,.1,.05,'sine',0,600);return}if(st>=1&&inR(fx.castle,x,y)){[1046,1318,1568].forEach((f,i)=>tone(f,.3,.04,'sine',i*.08));return}
if(inR(fx.sea,x,y)||y>95&&y<108){fx.wave=t;noise(1.8,.06,900,0,true)}},
// chữ viết trên cát ướt ở mép bãi
clock(st,t,s){const w=digW(s),x=Math.round(120-w/2),y=134;digits(s,x,y,2,'#b8935a',{sh:['#fff2cc',0,1]});digCells(s,x,y,2).forEach(c=>{if(c[3]===0&&c[4]===0)P(c[0]-1,c[1]-1,'#c8a46a')})}});

// ---------- 5. VŨ TRỤ ----------
function spaceBg(st){sky(['#05051a','#0b0b28','#151238','#22164a'],0,110);stars(90,61,108);
g.globalAlpha=.12;ell(70,40,40,14,'#a050c0');ell(90,48,30,10,'#5070e0');ell(170,70,36,10,'#c05080');g.globalAlpha=1;
ball(192,34,14,['#1a4a9a','#2a6ad0','#4a90e8','#8ac0f8']);seed=62;for(let i=0;i<18;i++){const a=rnd()*6.28,d=rnd()*11;R(192+Math.cos(a)*d,34+Math.sin(a)*d,2,1,i%3?'#3f9a4a':'#5fb85a')}g.globalAlpha=.6;R(184,28,8,1,'#fff');R(194,40,6,1,'#fff');g.globalAlpha=1;
if(st>=3){ball(46,28,8,['#a8743a','#d8a050','#f0c878']);ring(46,28,14,3,'#e8d0a0');R(40,26,12,1,'#c8904a')}
for(let y=104;y<H;y++)for(let x=0;x<W;x++){const top=106+Math.sin(x*.03)*3;if(y>=top)P(x,y,y-top<2?'#c8c8d0':bay(x,y)>.75?'#8a8a96':bay(x*2,y)>.9?'#6a6a76':'#a8a8b4')}
[[30,130,7],[150,138,5],[200,124,4],[96,144,3]].forEach(([x,y,r])=>{ell(x,y,r,r*.35|0,'#7a7a86');ell(x,y-1,r-1,Math.max(1,r*.25|0),'#6a6a76');for(let k=-r;k<=r;k++)P(x+k,y+r*.35+1,'#d0d0d8')});
if(st>=0){const lx=60,ly=110;R(lx-6,ly-10,12,7,'#d8a838');R(lx-5,ly-9,10,1,'#ffd870');R(lx-4,ly-14,8,4,'#c8c8d0');R(lx-2,ly-13,3,2,'#3a4a8a');line(lx-6,ly-3,lx-10,ly+2,'#888');line(lx+5,ly-3,lx+9,ly+2,'#888');R(lx-11,ly+2,3,1,'#888');R(lx+8,ly+2,3,1,'#888');R(lx+14,ly-14,1,16,'#ddd');R(lx+15,ly-14,7,5,'#e8505b');R(lx+15,ly-12,7,1,'#fff')}
if(st>=1){for(let y=-18;y<=0;y++){const w=Math.round(Math.sqrt(324-y*y));g.globalAlpha=.55;R(120-w,110+y,w*2,1,y<-12?'#bfe6ff':'#8ac8f0');g.globalAlpha=1;P(120-w,110+y,'#d0d8e0');P(120+w,110+y,'#d0d8e0')}for(let a=.3;a<3;a+=.6)line(120,92,120+Math.cos(a+3.14)*18*-1,110,'#c0c8d0');R(100,108,40,4,'#c8c8d0');R(114,102,4,6,'#3a3a4a');R(124,100,3,3,'#ffe27a');
for(let i=0;i<3;i++){R(170+i*12,104,1,6,'#888');for(let k=0;k<3;k++)R(166+i*12,96+k*3,9,2,k%2?'#2a4a9a':'#3a6ad0');R(166+i*12,96,9,1,'#8ac0f8')}}
if(st>=2){for(let y=-12;y<=0;y++){const w=Math.round(Math.sqrt(144-y*y));g.globalAlpha=.5;R(84-w,114+y,w*2,1,'#bfeacf');g.globalAlpha=1}seed=63;for(let i=0;i<10;i++)ball(76+rnd()*16,110-rnd()*7,1,['#3f8a3d','#5fb85a']);R(72,112,24,3,'#c8c8d0');R(150,92,1,16,'#ccc');ell(150,92,3,1,'#ddd')}
if(st>=3){for(let y=0;y<46;y++){R(210,62+y,1,1,'#c83a3a');R(220,62+y,1,1,'#c83a3a');if(y%6===0)line(210,62+y,220,68+y,'#c83a3a')}R(206,106,20,3,'#888')}
if(st>=4){[[24,112,10],[182,116,9]].forEach(([x,y,r])=>{for(let k=-r;k<=0;k++){const w=Math.round(Math.sqrt(r*r-k*k));g.globalAlpha=.55;R(x-w,y+k,w*2,1,'#8ac8f0');g.globalAlpha=1}R(x-r,y,r*2,2,'#c8c8d0');for(let k=-r+3;k<r-2;k+=4)R(x+k,y-4,2,2,'#ffe27a')});R(34,108,66,2,'#c8c8d0');R(140,110,32,2,'#c8c8d0')}}
function spaceScene(st,t){bg('sp'+st,()=>spaceBg(st));twinkle(14,64,100,t);
const ss=(t%9)/9;if(ss<.12){const k=ss/.12,x=20+k*120,y=10+k*30;for(let i=0;i<8;i++){g.globalAlpha=1-i/8;P(x-i*2,y-i*.5,'#fff')}g.globalAlpha=1}
if(st>=4){const k=(t%18)/18,x=-30+k*300,y=58-Math.sin(k*3.14)*14;R(x-8,y,16,2,'#c8c8d0');R(x-2,y-3,4,8,'#e8e8f0');R(x-14,y-2,6,6,'#2a4a9a');R(x+8,y-2,6,6,'#2a4a9a');if((t*2)%1<.3)P(x,y-4,'#ff3a3a')}
const jmp=fx.jump?t-fx.jump:9,ax=96+Math.sin(t*.25)*30,ay=118-Math.abs(Math.sin(t*1.6))*3-(jmp<2.5?Math.sin(jmp/2.5*3.14)*30:0),fr=Math.floor(t*3)%2;R(ax-3,ay-10,7,7,'#f0f0f4');R(ax-1,ay-9,4,3,'#d8a838');P(ax,ay-9,'#fff6c0');R(ax-3,ay-3,7,5,'#e0e0e8');R(ax-5,ay-8,2,4,'#c8c8d0');R(ax-3,ay+2,2,2+fr,'#d0d0d8');R(ax+2,ay+2,2,3-fr,'#d0d0d8');fx.astro=[ax-7,ay-12,15,18];
if(st>=2){const rx=((t*8)%280)-30;R(rx,124,14,4,'#e8e8f0');R(rx+2,121,6,3,'#c8c8d0');R(rx+10,118,1,6,'#aaa');P(rx+10,117,(t*3)%1<.5?'#ff3a3a':'#555');[2,7,12].forEach(o=>ball(rx+o,129,1,['#333','#555']))}
if(st>=3){const a=t*.8+(fx.dish&&t-fx.dish<2?t*6:0),c=Math.cos(a);R(28,96,1,12,'#ccc');ell(28,94,Math.max(1,Math.abs(c)*6|0),3,'#e8e8f0');P(28+c*3,92,'#888');
const lt=fx.launch?t-fx.launch:99,ry=lt<6?100-Math.pow(lt,2)*12:100;if(ry>-40){R(212,ry-20,8,20,'#f4f4f8');R(213,ry-24,6,4,'#f4f4f8');R(214,ry-26,4,2,'#e8505b');R(209,ry-6,3,6,'#e8505b');R(220,ry-6,3,6,'#e8505b');R(214,ry-16,4,3,'#4a90e2');if(lt<6){ball(216,ry+3,3,['#e8602a','#ffb43a','#fff3b8']);for(let i=0;i<6;i++){g.globalAlpha=.5;ball(212+Math.sin(i)*6,Math.min(108,ry+8+i*6),2+i/2|0,['#aaa','#ddd']);g.globalAlpha=1}}}fx.rocket=[206,ry-28,20,30];
if(lt>8&&lt<99)fx.launch=0}
if(st>=4){for(let i=0;i<10;i++)if((t*2+i*.3)%1<.5)P(30+i*20,112-(i%3)*2,'#ffe27a')}}
THEMES.push({name:'Vũ trụ',draw:spaceScene,
stages:['Tàu đổ bộ, lá cờ, phi hành gia đi dạo trên mặt trăng','Nhà vòm kính, tấm pin mặt trời','Nhà kính trồng cây, xe tự hành, ăng-ten','Tháp phóng tên lửa, chảo vệ tinh, hành tinh có vành','Thành phố vòm sáng đèn, trạm vũ trụ bay qua'],
tip:'Chạm: phi hành gia (nhảy cao) · tên lửa (phóng) · chảo vệ tinh (quay nhanh, kêu bíp).',
amb(){tone(80+Math.random()*40,2.5,.02,'sine');if(Math.random()<.4)tone(1800,.08,.015,'square',.5)},
tap(x,y,t,st){if(inR(fx.astro,x,y)){fx.jump=t;tone(300,.6,.04,'sine',0,700);return}if(st>=3&&inR(fx.rocket,x,y)&&!fx.launch){fx.launch=t;noise(5,.07,500,0,true);return}if(st>=3&&Math.hypot(x-28,y-94)<9){fx.dish=t;for(let i=0;i<4;i++)tone(1600,.06,.03,'square',i*.15)}},
// chữ hologram xanh ngọc, có vạch quét và chớp nhiễu
clock(st,t,s){const w=digW(s),x=Math.round(120-w/2)+((t%3.7)<.08?2:0),y=8,sl=Math.floor(t*20);g.globalAlpha=.18;R(x-6,y-3,w+12,20,'#2af0ff');g.globalAlpha=1;
[[x-6,y-3],[x+w+3,y-3],[x-6,y+14],[x+w+3,y+14]].forEach(([a,b],i)=>{R(a,b,3,1,'#6ff0ff');R(a+(i%2?2:0),b+(i>1?-2:0),1,3,'#6ff0ff')});
digits(s,x,y,2,(px,py)=>(py+sl)%4===0?'#2ab8d0':'#9ff8ff',{});g.globalAlpha=.3;digits(s,x,y+1,2,'#2af0ff');g.globalAlpha=1}});

// ---------- 6. LÀNG TUYẾT ----------
const WI=[{sky:['#a8c0e0','#c0d4ec','#d8e4f2','#eef2f8'],sun:[200,26]},{sky:['#6aaee8','#8cc2ee','#b4d8f4','#e0eef8'],sun:[180,18]},{sky:['#7ab0e0','#9cc4e8','#c0d8ee','#e8eef4'],sun:[60,22]},{sky:['#5a5a9a','#a07aa8','#e0a0a8','#f8d0b0'],sun:[40,70],tint:['#ff9ab0',.05]},{sky:['#080e2a','#101a40','#1a2856','#28386a'],night:1}];
function winterBg(st){const T=WI[st];sky(T.sky,0,100);if(T.night)stars(70,71,80);else{glow(T.sun[0],T.sun[1],14,'#fff8e0',.35);ball(T.sun[0],T.sun[1],7,st===3?OS:['#fff0c0','#fff8e0','#ffffff'])}
const n=T.night;hill(76,9,.02,1.4,n?'#3a4a7a':'#b8c8e0',n?'#c8d4ec':'#ffffff');hill(90,5,.04,.3,n?'#2a3a66':'#d0dcec',n?'#dde6f4':'#ffffff');
const pine=(x,y,s,c)=>{R(x,y,1,3*s,'#4a3020');for(let k=0;k<3;k++){const yy=y-k*4*s;for(let r=0;r<5*s;r++){const w=(r*.8+(2-k))*s*.6;R(x-w,yy-5*s+r,w*2+1,1,c);if(r<2)R(x-w,yy-5*s+r,w*2+1,1,'#f4f8ff')}}};
seed=72;for(let i=0;i<10;i++)pine(6+i*25+rnd()*8,92,1,n?'#1a3a3a':'#2f6a5a');
for(let y=96;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.85?(n?'#8a9ac8':'#c8d8ec'):(n?'#b8c4e0':'#f4f8ff'));
if(st===0){for(let i=0;i<10;i++){ell(40+i*14,140-i*2,1,1,n?'#8a9ac8':'#c8d4e8');ell(46+i*14,142-i*2,1,1,n?'#8a9ac8':'#c8d4e8')}R(180,128,16,2,'#c83a3a');R(180,126,1,2,'#c83a3a');R(195,124,1,4,'#c83a3a')}
if(st>=1){pine(16,118,2,n?'#1a4a3a':'#2f7a5a');pine(222,122,2,n?'#1a4a3a':'#2f7a5a')}
if(st>=2){const cx=176,cy=96;R(cx,cy,34,18,'#8a5a34');for(let y=cy;y<cy+18;y+=3)R(cx,y,34,1,'#6b4529');for(let k=0;k<10;k++)R(cx-3+k,cy-1-k,40-2*k,1,k<3?'#f4f8ff':'#7a3a2a');R(cx+2,cy-6,36,2,'#f4f8ff');R(cx+24,cy-14,4,8,'#6a4a3a');R(cx+24,cy-15,4,1,'#fff');R(cx+6,cy+5,7,6,'#3a3a5a');R(cx+20,cy+7,6,11,'#4a2a1a');R(cx,cy+17,34,2,'#fff')}
if(st>=3){ell(46,136,30,7,'#a8d8f0');ell(46,135,28,5,'#c8ecff');R(30,133,8,1,'#fff');R(56,136,6,1,'#fff');for(let i=0;i<6;i++){R(70+i*6,120,1,8,'#8a5a34')}R(70,122,32,1,'#8a5a34')}
tint(T)}
function winterScene(st,t){bg('wi'+st,()=>winterBg(st));const T=WI[st];
if(T.night){for(let b=0;b<3;b++){for(let x=0;x<W;x+=2){const y=20+b*8+Math.sin(x*.05+t*.6+b)*8,h=14+Math.sin(x*.08+t+b)*6;g.globalAlpha=.12;R(x,y,2,h,b===1?'#c080ff':'#5aff9a');g.globalAlpha=1}}}
if(!T.night){cloud(((t*2)%320)-50,18,.7)}
if(st>=2){for(let i=0;i<5;i++){const k=(t*.3+i/5)%1;glow(202+k*6+Math.sin(t+i)*2,80-k*20,1+k*3|0,'#e8eef8',(1-k)*.5)}const lit=T.night||st===3||fx.cabin;if(lit){R(183,101,7,6,'#ffd870');glow(186,104,6,'#ffd870',.2)}else{R(183,101,7,6,'#8ac0e8');P(183,101,'#d8f0ff')}fx.cab=[176,82,40,32]}
if(st>=1){const cx=80,hb=fx.hat?Math.max(0,1-(t-fx.hat))*Math.abs(Math.sin((t-fx.hat)*12))*6:0;ball(cx,130,8,['#c8d4ec','#e8eef8','#ffffff']);ball(cx,116,6,['#c8d4ec','#e8eef8','#ffffff']);
if(st>=2){ball(cx,105,5,['#c8d4ec','#e8eef8','#ffffff']);P(cx-2,104,'#222');P(cx+1,104,'#222');R(cx,106,4,1,'#ff8a2a');P(cx+4,106,'#e86a1a');for(let k=0;k<3;k++)P(cx-1+k,108,'#555');R(cx-5,110,11,2,'#e8505b');R(cx+3,111,2,5,'#e8505b');R(cx-4,97-hb,9,2,'#222');R(cx-3,91-hb,7,6,'#222');R(cx-3,95-hb,7,1,'#c83a3a');
line(cx-6,115,cx-14,110+Math.sin(t*2)*1,'#6b4529');line(cx+6,115,cx+14,109,'#6b4529');P(cx-1,115,'#333');P(cx-1,119,'#333')}else{R(cx-7,108,14,3,'#e8eef8')}fx.snowman=[cx-10,88,20,52]}
if(st>=3){const a=t*.9,sx=46+Math.cos(a)*20,sy=135+Math.sin(a)*4,d=Math.sin(a)>0?-1:1;R(sx,sy-10,3,6,'#4a90e2');R(sx,sy-13,3,3,'#f2c9a0');R(sx,sy-14,3,1,'#e8505b');R(sx-1+d,sy-4,2,4,'#333');R(sx+2,sy-4,1,4,'#333');R(sx-2,sy,6,1,'#aaa');R(sx-1*d,sy-9,2,1,'#e8505b')}
if(st>=4){const tx=130,ty=114;for(let r=0;r<20;r++){const w=r*.6;R(tx-w,ty-26+r,w*2+1,1,r%5<1?'#2f7a5a':'#1f5a4a')}R(tx-1,ty-6,3,5,'#4a3020');ball(tx,ty-28,1,['#ffd23f','#fff3a0']);seed=74;for(let i=0;i<14;i++){const r=4+rnd()*15,x=tx+(rnd()-.5)*r*1.1;if((t*2+i*.37)%1<.6)P(x,ty-26+r,['#ff5a5a','#ffd23f','#5ab0ff','#8aff8a'][i%4])}
for(const lx of [30,214]){R(lx,104,1,14,'#333');R(lx-2,102,5,3,'#333');glow(lx,103,5,'#ffe9a0',.25);P(lx,103,'#ffe9a0')}}
const heavy=fx.snow&&t-fx.snow<4;const n=st===3?30:heavy?140:60;seed=75;for(let i=0;i<n;i++){const x=(rnd()*W+Math.sin(t+i)*6+t*4)%W,y=(rnd()*H+t*(10+rnd()*14))%H;P(x,y,'#ffffff');if(i%5===0)P(x+1,y,'#ffffff')}
for(const p of fx.parts){p.y+=p.vy;p.x+=p.vx;p.vy+=.05;P(p.x,p.y,'#fff')}fx.parts=fx.parts.filter(p=>p.y<H);tint(T)}
THEMES.push({name:'Làng tuyết',draw:winterScene,
stages:['Sáng sớm: đồng tuyết, dấu chân, xe trượt, rừng thông xa','Hai quả cầu tuyết đầu tiên, thêm cây thông','Người tuyết đội mũ, quàng khăn; nhà gỗ có khói bếp','Chiều tím: hồ băng có người trượt, hàng rào','Đêm: cực quang, cây thông Noel lấp lánh, đèn đường'],
tip:'Chạm: người tuyết (mũ nảy) · cây thông (rũ tuyết) · nhà gỗ (bật đèn) · bầu trời (tuyết dày).',
amb(st){noise(3,.02,350,0,true);if(st>=4&&Math.random()<.4)[1568,1760,2093].forEach((f,i)=>tone(f,.6,.02,'sine',i*.2))},
tap(x,y,t,st){if(st>=1&&inR(fx.snowman,x,y)){fx.hat=t;tone(200,.3,.05,'sine',0,500);return}if(st>=2&&inR(fx.cab,x,y)){fx.cabin=!fx.cabin;tone(1200,.05,.04,'square');return}
if(y>80&&y<126&&(x<30||x>206)){for(let i=0;i<20;i++)fx.parts.push({x:x+(Math.random()-.5)*10,y:y-10+Math.random()*10,vx:(Math.random()-.5)*.6,vy:Math.random()*.5});noise(.6,.03,3000);return}
if(y<80){fx.snow=t;noise(2,.02,4000,0,true)}},
// chữ băng: trong xanh, viền xanh đậm, nhũ băng rủ dưới chân số
clock(st,t,s){const x=10,y=8;const cells=digits(s,x,y,2,(px,py)=>py<4?'#ffffff':'#cdeeff',{out:'#3a6a9a'});cells.forEach(c=>{if(c[4]===6&&(c[3]+c[2])%2===0){const L=2+((c[3]*7+c[2]*3)%3);R(c[0],c[1]+2,1,L,'#bfe6ff');P(c[0],c[1]+2+L,'#ffffff')}})}});

// ---------- 7. VƯỜN NHẬT ----------
const JA=[{sky:['#f0b0b8','#f4c8c0','#f8dcd0','#fcece4'],sun:[60,50],sc:['#ff8a7a','#ffa898','#ffc8b8'],tint:['#ffa0b0',.05]},{sky:['#8ac4ee','#a6d4f2','#c4e2f6','#e4f2f8'],sun:[50,24],sc:YS},{sky:['#70b4ec','#90c6f0','#b4daf4','#dcecf6'],sun:[120,14],sc:YS},{sky:['#e8b070','#f0c488','#f6d8a8','#fae8c8'],sun:[110,40],sc:OS,tint:['#ffb060',.06]},{sky:['#2a2050','#4a3070','#7a4a80','#a86a88'],moon:[60,24],night:1}];
function japanBg(st){const T=JA[st];sky(T.sky,0,96);if(T.moon){stars(40,81,60);glow(60,24,12,'#fff4d0',.2);ball(60,24,8,['#e8dcb0','#f8f0d0','#fffff0'])}else{glow(T.sun[0],T.sun[1],14,'#fff6d8',.3);ball(T.sun[0],T.sun[1],8,T.sc)}
const n=T.night;for(let y=0;y<46;y++){const w=y*1.5+y*y*.012;R(170-w,40+y,w*2,1,y<10?'#ffffff':n?'#3a3a6a':'#7a8ab8');if(y>=10&&y<14)for(let x=-w;x<w;x+=3)P(170+x,40+y,'#ffffff')}
hill(86,5,.03,1,n?'#2a3a4a':'#6a9a7a',n?'#3a4a5a':'#7aaa8a');
for(let y=94;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?(n?'#2a4a3a':'#4f8a4a'):(n?'#345a44':'#5f9a56'));
ell(110,128,52,14,n?'#2a3a6a':'#3f7ab0');ell(110,127,50,12,n?'#3a4a7a':'#5a9ac8');for(let a=0;a<6.28;a+=.3)ball(110+Math.cos(a)*52,128+Math.sin(a)*14,1,['#7a7a80','#a8a8b0']);
if(st>=3){R(220,64,14,2,'#8a2a2a');for(let k=0;k<4;k++){R(222-k,58-k*6,10+k*2,2,'#6a2a2a');R(223,60-k*6,8,4,'#c84a3a')}R(226,40,2,6,'#3a2a2a');
R(192,92,2,24,'#c8302a');R(210,92,2,24,'#c8302a');R(188,90,28,3,'#2a1a1a');R(190,94,24,2,'#c8302a');R(200,94,2,4,'#c8302a')}
const lx=st>=3?228:206;R(lx-1,116,4,2,'#8a8a90');R(lx,108,2,8,'#a8a8b0');R(lx-3,104,8,4,'#9a9aa0');R(lx-1,105,4,2,n?'#ffe27a':'#5a5a60');R(lx-4,102,10,2,'#7a7a80');R(lx-1,100,4,2,'#7a7a80');
if(st>=2){for(let x=60;x<=160;x++){const k=(x-110)/50,y=116+k*k*12-0;R(x,y,1,3,'#c8302a');if(x%6===0)R(x,y-6,1,6,'#c8302a')}for(let x=60;x<=160;x++){const k=(x-110)/50;P(x,110+k*k*12,'#a82020')}}
[[160,142],[176,146],[196,140],[214,146]].forEach(([x,y])=>ell(x,y,4,1,'#a8a8a0'));
R(28,96,4,40,'#4a3028');R(27,120,6,16,'#4a3028');for(let k=0;k<12;k++){P(32+k,96-k*.6,'#4a3028');P(28-k,100-k*.8,'#4a3028');P(30+k*.3,90-k,'#4a3028')}
tint(T)}
function japanScene(st,t){bg('ja'+st,()=>japanBg(st));const T=JA[st];if(!T.night)cloud(((t*2.5)%320)-50,20,.7,st===3?['#e8c0a0','#f8d8c0','#fff0e0']:CW);
if(st>=1&&st<=3){const ph=(t%22)/22;if(ph<.5){const x=-10+ph*2*260,y=30+Math.sin(t)*3,f=Math.sin(t*5)>0;R(x,y,6,2,'#fff');P(x+6,y-1,'#fff');P(x+7,y-2,'#e8302a');R(x+1,y-(f?3:-2),4,2,'#f4f4f4');P(x-1,y+1,'#222')}}
const cl=[[30,84,10],[44,80,9],[18,82,8],[34,72,9],[50,90,7],[14,92,7]];
if(st>=1){cl.forEach(([x,y,r],i)=>{if(st===1){seed=82+i;for(let k=0;k<5;k++)P(x+(rnd()-.5)*r*2,y+(rnd()-.5)*r,'#ff9ab8')}else if(st===2&&i<4)ball(x,y,r-2,['#e87aa0','#f8a8c4','#ffd0e0'])
else if(st>=3)ball(x+Math.sin(t+i)*.5,y,r,['#d86a90','#f09ab8','#ffc8dc','#fff0f6'])})}fx.tree=[8,62,52,74];
if(st>=1){for(let i=0;i<(st>=3?3:2);i++){const a=t*.5+i*2.1,boost=fx.feed&&t-fx.feed<3,cx=boost?fx.fx_:110,cy=boost?fx.fy_:128,r=boost?6:34,kx=cx+Math.cos(a*(boost?2:1))*r,ky=cy+Math.sin(a*(boost?2:1))*(boost?3:8),d=Math.sin(a)>0?-1:1;ell(kx,ky,4,1,i%2?'#ffffff':'#ff8a3a');P(kx-4*d,ky,i%2?'#ff8a3a':'#ffffff');P(kx+3*d,ky,'#e8302a');R(kx-6*d,ky-1+(Math.sin(t*8)>0?1:0),2,2,i%2?'#fff':'#ff8a3a')}fx.pond=[58,114,104,28];
const sh=(t%6)/6,tilt=sh>.9?1:sh/0.9*0,tip=sh>.9;const bx=172,by=118;R(bx+8,by-6,1,12,'#8a6a3a');R(bx-6,by-4,2,10,'#5a8a3a');R(bx-8,by-12,10,2,'#6aa04a');if(tip){line(bx,by-6,bx+16,by+2,'#7ab05a');line(bx,by-5,bx+16,by+3,'#5a8a3a')}else{line(bx,by-8,bx+16,by-12,'#7ab05a');line(bx,by-7,bx+16,by-11,'#5a8a3a');for(let k=0;k<4;k++)P(bx-1,by-10+((t*20+k*3)%6),'#bfe6ff')}if(tip&&!fx.tipped){fx.tipped=1;fx.ripples.push({x:bx+16,y:by+6,t});if(fx.ambOn)tone(900,.05,.05,'square')}if(!tip)fx.tipped=0;fx.bamboo=[bx-10,by-16,30,24]}
fx.ripples=fx.ripples.filter(r=>t-r.t<1.2);for(const r of fx.ripples){const k=(t-r.t)/1.2;g.globalAlpha=1-k;ring(r.x,r.y,2+k*10,1+k*3,'#e6f7ff');g.globalAlpha=1}
if(st>=2){const n=st>=3?24:10;seed=85;for(let i=0;i<n;i++){const x=(rnd()*90+t*(6+rnd()*6)+Math.sin(t*2+i)*4)%W,y=(rnd()*H+t*(8+rnd()*6))%H;P(x,y,'#ffb8d0');if(i%3===0)P(x+1,y,'#ffd8e8')}}
for(const p of fx.parts){p.y+=p.vy;p.x+=p.vx;p.vy=Math.min(.6,p.vy+.02);P(p.x,p.y,'#ffb8d0')}fx.parts=fx.parts.filter(p=>p.y<H);
if(st>=4){for(let x=0;x<=W;x++)P(x,10+Math.sin(x/W*3.14)*12,'#3a2a2a');for(let i=0;i<8;i++){const x=14+i*30,y=10+Math.sin(x/W*3.14)*12+5+Math.sin(t*1.5+i)*.8;R(x,y-3,1,2,'#222');ell(x,y+2,3,4,i%2?'#ff5a3a':'#ffd060');R(x-3,y-2,7,1,'#222');R(x-3,y+6,7,1,'#222');glow(x,y+2,7,'#ffb060',.15)}
for(let i=0;i<10;i++){const x=(i*29+Math.sin(t*.7+i)*12+W)%W,y=100+Math.sin(t*1.1+i*2)*14;if((t*1.5+i*.3)%1<.6){P(x,y,'#e0ff8a');glow(x,y,2,'#e0ff8a',.3)}}}
tint(T)}
THEMES.push({name:'Vườn Nhật',draw:japanScene,
stages:['Bình minh: cành anh đào trơ, hồ nước, đèn đá, núi Phú Sĩ','Cành ra nụ, cá koi bơi, ống tre gõ nước, hạc bay','Hoa nở lác đác, cầu đỏ cong qua hồ, cánh hoa bay','Chiều vàng: hoa nở rộ, cổng torii, chùa năm tầng','Đêm trăng: đèn lồng giấy, đom đóm, hoa rơi'],
tip:'Chạm: hồ (cá koi bơi tới) · cây anh đào (hoa bay) · ống tre (gõ cạch).',
amb(st){fx.ambOn=1;if(st>=4){tone(392,1.2,.02,'triangle');tone(523,1.2,.015,'triangle',.6)}else noise(2.5,.02,800,0,true);if(Math.random()<.5)tone(587+Math.random()*300,.9,.025,'triangle')},
tap(x,y,t,st){if(st>=1&&inR(fx.bamboo,x,y)){tone(900,.05,.06,'square');tone(600,.08,.03,'square',.05);return}if(st>=1&&inR(fx.pond,x,y)){fx.feed=t;fx.fx_=x;fx.fy_=y;fx.ripples.push({x,y,t});tone(500,.2,.03,'sine',0,900);return}
if(inR(fx.tree,x,y)){for(let i=0;i<24;i++)fx.parts.push({x:20+Math.random()*40,y:70+Math.random()*24,vx:.2+Math.random()*.6,vy:Math.random()*.3});[784,988,1175].forEach((f,i)=>tone(f,.8,.03,'triangle',i*.15))}},
// cuộn giấy treo: trục gỗ, mực đen, triện đỏ
clock(st,t,s){const w=digW(s)+18,x=Math.round(120-w/2),y=4;R(x+2,y+3,w-4,18,'#f4ecd8');for(let i=0;i<w-6;i+=3)P(x+3+i,y+4+(i*7)%15,'#e8dcc0');R(x-1,y+1,w+2,3,'#4a2a1a');R(x-1,y+21,w+2,3,'#4a2a1a');R(x-3,y+1,2,3,'#c8a040');R(x+w+1,y+1,2,3,'#c8a040');R(x-3,y+21,2,3,'#c8a040');R(x+w+1,y+21,2,3,'#c8a040');line(x+w/2-6,y+1,x+w/2,y-4,'#4a2a1a');line(x+w/2+6,y+1,x+w/2,y-4,'#4a2a1a');
digits(s,x+5,y+6,2,(px,py,i)=>i%9===0?'#3a3a3a':'#111111');R(x+w-9,y+14,5,5,'#c8302a');P(x+w-8,y+15,'#f4ecd8');P(x+w-6,y+17,'#f4ecd8')}});

// ---------- 8. QUÁN CÀ PHÊ ----------
const CA=[{out:['#9ad0f4','#c4e4f8'],wall:'#e8dcc8',wall2:'#dccfb8'},{out:['#7ac0f0','#b0dcf6'],wall:'#e8d4b8',wall2:'#dcc6a8'},{out:['#6ab4ec','#a8d4f2'],wall:'#d8c0a0',wall2:'#ccb290'},{out:['#e89a70','#f8c890'],wall:'#d0b090',wall2:'#c4a280',tint:['#ffb070',.05]},{out:['#141c40','#2a3060'],wall:'#a88868',wall2:'#9a7a5a',tint:['#ff9a40',.1],night:1}];
function cafeBg(st){const T=CA[st];for(let y=0;y<112;y++)for(let x=0;x<W;x++)P(x,y,(x%16<1&&st>=1)?T.wall2:bay(x,y)>.93?T.wall2:T.wall);
for(let y=112;y<H;y++)for(let x=0;x<W;x++)P(x,y,((x+(Math.floor((y-112)/6)%2)*12)%24===0||(y-112)%6===0)?'#6b4529':bay(x,y)>.8?'#8a5a34':'#9a6a3e');R(0,110,W,2,'#5a3a20');
const wx=158,wy=12;for(let y=0;y<50;y++){const f=y/50;for(let x=0;x<74;x++)P(wx+x,wy+y,f+bay(x,y)*.3>.6?T.out[1]:T.out[0])}
if(T.night){stars(8,91,0);for(let i=0;i<8;i++)P(wx+5+i*9,wy+4+(i*13)%20,'#fff');R(wx+50,wy+30,1,20,'#333');glow(wx+50,wy+30,6,'#ffe9a0',.3);ball(wx+50,wy+30,1,['#ffe9a0','#fff'])}
else{ball(wx+14,wy+12,5,st===3?OS:YS);R(wx+30,wy+30,18,20,'#c8b8a8');R(wx+52,wy+22,20,28,'#b8a8c0');for(let k=0;k<4;k++)R(wx+33+k*4,wy+34,2,3,'#8ac0e8')}
R(wx-3,wy-3,80,3,'#6b4529');R(wx-3,wy+50,80,4,'#6b4529');R(wx-3,wy,3,50,'#6b4529');R(wx+74,wy,3,50,'#6b4529');R(wx+36,wy,2,50,'#6b4529');R(wx,wy+24,74,2,'#6b4529');
if(st===0){R(20,94,16,16,'#c8a070');R(22,96,12,1,'#a88050');R(26,80,14,14,'#d0a878');R(120,90,1,20,'#8a5a34');ell(120,110,4,1,'#c8a040');for(let k=0;k<6;k++)R(200+k*1.5,112-k*12,14,1,'#a8a8b0');R(200,40,1,72,'#a8a8b0');R(214,40,1,72,'#a8a8b0');R(70,102,10,8,'#e8e8f0');R(70,102,10,2,'#5a9ae8')}
if(st>=1){R(0,86,100,26,'#7a4a28');R(0,84,104,3,'#4a2a18');for(let x=4;x<100;x+=12)R(x,90,8,18,'#8a5a34');R(22,70,16,14,'#c8ccd8');R(24,72,12,6,'#3a3a40');R(28,80,4,4,'#555');R(22,70,16,2,'#e8ecf4');
for(const tx of [150,206]){R(tx-8,118,16,2,'#4a2a18');R(tx-1,120,2,18,'#4a2a18');R(tx-6,138,12,2,'#4a2a18')}
R(8,24,84,2,'#6b4529');R(8,44,84,2,'#6b4529')}
if(st>=2){seed=92;for(let i=0;i<14;i++){const x=10+i*6,c=['#e8505b','#4a90e2','#ffd23f','#5fd068','#f4f4f4'][i%5];R(x,18,4,6,c);R(x,18,4,1,'#fff')}for(let i=0;i<9;i++){const x=12+i*9;R(x,38,5,6,['#c87a3a','#e8e0d0','#8a5a34'][i%3]);R(x,37,5,1,'#fff')}
R(232,96,8,14,'#c86a3a');R(231,94,10,3,'#a8542a');for(let k=0;k<6;k++){const a=-2.6+k*.5;for(let r=0;r<10;r++)P(236+Math.cos(a)*r,92+Math.sin(a)*r*1.2,r%3?'#2f8a4a':'#3fa95c')}}
if(st>=3){R(42,74,40,10,'#e8f4f8');R(42,74,40,1,'#fff');for(let i=0;i<6;i++){const x=45+i*6;R(x,78,5,4,['#ff9ab8','#8a5a34','#ffe0a0','#c8e8a0','#f4f4f4','#e8505b'][i]);R(x,77,5,1,'#fff')}}
tint(T)}
function cafeScene(st,t){bg('ca'+st,()=>cafeBg(st));const T=CA[st];
if(T.night){g.globalAlpha=.5;seed=93;for(let i=0;i<24;i++){const x=158+rnd()*74,y=(12+rnd()*50+t*40)%50+12;R(x,y,1,2,'#9ac0e8')}g.globalAlpha=1}
if(st>=2){const fs=t*(st>=3?6:3);R(118,0,1,8,'#333');for(let k=0;k<4;k++){const a=fs+k*1.57,c=Math.cos(a);R(118-(c<0?-c*12:0)+(c<0?0:0),8,Math.max(1,Math.abs(c)*12),1,'#6b4529');}const sw=Math.sin(t*.8);[60,96].forEach((x,i)=>{const lx=x+sw*(i?1:-1);line(x,0,lx,16,'#333');ell(lx,19,4,3,T.night?'#ffd870':'#2a4a3a');if(T.night||st===3)glow(lx,24,10,'#ffd870',.15)})}
if(st>=1){for(let i=0;i<4;i++){const k=(t*.5+i/4)%1,boost=fx.hiss&&t-fx.hiss<1.5;g.globalAlpha=(1-k)*(boost?.9:.5);ball(30+Math.sin(t*2+i)*2,68-k*(boost?30:14),1+k*(boost?4:2)|0,['#e8e8f0','#ffffff']);g.globalAlpha=1}fx.machine=[18,64,24,24]}
if(st>=2){person(146,118,'#e8505b','#3a2a1a',t);R(150,112,3,3,'#fff');for(let i=0;i<3;i++){const k=(t*.6+i/3)%1;g.globalAlpha=(1-k)*.6;P(151+Math.sin(t*3+i),110-k*8,'#fff');g.globalAlpha=1}}
if(st>=3){const bx=60+Math.sin(t*.7)*14;person(bx,84,'#2a2a2a','#5a3a1a',t,1);R(bx-1,77,6,2,'#fff');person(202,118,'#4a90e2','#222',t);person(212,118,'#ffd23f','#8a4a2a',t);R(206,112,3,3,'#fff');
const cx=176,cy=60;R(cx,cy,10,4,'#f4a050');R(cx+8,cy-3,4,4,'#f4a050');P(cx+9,cy-4,'#f4a050');P(cx+11,cy-4,'#f4a050');P(cx+10,cy-2,'#222');const tl=Math.sin(t*2)*2;line(cx,cy+1,cx-5,cy-2+tl,'#f4a050');fx.cat=[cx-6,cy-6,20,12]}
if(st>=4){for(let x=0;x<W;x+=2){const y=4+Math.sin(x/W*6.28*2)*3;P(x,y,'#3a2a1a')}for(let i=0;i<20;i++){const x=6+i*12,y=6+Math.sin(x/W*6.28*2)*3;const on=(t*2+i*.3)%1<.7;P(x,y+1,on?['#ffd870','#ff9a8a','#9ad8ff'][i%3]:'#7a6a5a');if(on)glow(x,y+1,2,'#ffd870',.3)}
[150,206].forEach(x=>{R(x+3,114,2,4,'#f4ecd8');P(x+3,113+Math.sin(t*9)*.6,'#ffd23f');glow(x+4,113,4,'#ffd870',.25)})}
tint(T)}
THEMES.push({name:'Quán cà phê',draw:cafeScene,
stages:['Phòng trống: thùng đồ, thang, chổi, xô sơn','Quầy bar, máy pha cà phê, kệ, bàn ghế','Kệ đầy cốc lọ, đèn thả, chậu cây, khách đầu tiên','Tủ bánh ngọt, người pha chế, khách đông, mèo nằm cửa sổ','Tối mưa: dây đèn nhỏ, nến trên bàn, đèn đường ngoài cửa'],
tip:'Chạm: máy pha cà phê (xì hơi) · mèo (meo) · cửa sổ (chuông gió cửa).',
amb(st){if(st>=1&&Math.random()<.4){tone(2000,.04,.02,'sine');tone(2400,.04,.015,'sine',.06)}else noise(2,.015,700,0,true);if(st>=4)noise(3,.02,2500,0,true)},
tap(x,y,t,st){if(st>=1&&inR(fx.machine,x,y)){fx.hiss=t;noise(1.2,.05,5000);return}if(st>=3&&inR(fx.cat,x,y)){tone(700,.35,.04,'triangle',0,500);tone(900,.2,.02,'sine',.05,600);return}if(x>156&&y<64)[2093,2637,3136].forEach((f,i)=>tone(f,.9,.025,'sine',i*.12))},
// bảng phấn treo tường, khung gỗ, chữ phấn lấm tấm, vẽ cốc cà phê
clock(st,t,s){const x=94,y=10,w=60,h=26;R(x,y,w,h,'#6b4529');R(x+2,y+2,w-4,h-4,'#24332a');seed=95;for(let i=0;i<30;i++)P(x+3+rnd()*(w-6),y+3+rnd()*(h-6),'#2e3e34');
digits(s,x+5,y+5,2,(px,py,i)=>(i*7)%11===0?'#a8b0a8':'#f2f2ea');R(x+7,y+20,5,3,'#f2f2ea');R(x+12,y+21,1,1,'#f2f2ea');P(x+8,y+19,'#c8c8c0');P(x+10,y+18,'#c8c8c0');R(x+16,y+21,40,1,'#8a9a8a');R(x+w-12,y+h-3,6,1,'#e8e8e0')}});
// ===== Nền 9–13: Thành phố, Ruộng bậc thang, Khủng long, Sa mạc, Rừng nhiệt đới =====
const DAY5=[{sky:['#a8d0f0','#bcdcf4','#d4e8f6','#ecf4f8'],sun:[40,40],sc:YS},{sky:['#5aa8ec','#7cbcf0','#a4d2f4','#d0e8f6'],sun:[120,14],sc:YS},{sky:['#68aee8','#8cc2ec','#b4d6f0','#e4e6d8'],sun:[190,26],sc:YS},{sky:['#5a5c9c','#b0708c','#f09a70','#ffd08a'],sun:[200,70],sc:OS,tint:['#ff8a50',.06]},{sky:['#0e1434','#18204c','#262e66','#3a3a78'],night:1}];
const fireworks=(t,list,seedBase)=>{for(const f of list){const k=(t-f.t);if(k<0||k>2.2)continue;if(k<.6){P(f.x,f.y+(1-k/.6)*60,'#fff3c0');continue}const r=(k-.6)*22,a=Math.max(0,1-(k-.6)/1.6);g.globalAlpha=a;for(let i=0;i<14;i++){const an=i/14*6.28;P(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r+(k-.6)*4,f.c);P(f.x+Math.cos(an)*r*.6,f.y+Math.sin(an)*r*.6+(k-.6)*3,'#fff')}g.globalAlpha=1}};

// ---------- 9. THÀNH PHỐ ----------
function bld(x,w,h,col,win,lit,s){const y=116-h;R(x,y,w,h,col);R(x,y,w,1,'#ffffff30');R(x+w-1,y,1,h,'#00000030');seed=s;for(let yy=y+3;yy<114;yy+=4)for(let xx=x+2;xx<x+w-2;xx+=3){const r=rnd();P(xx,yy,lit?(r<.55?win:'#2a2e50'):(r<.5?win:'#00000025'))}}
function cityBg(st){const T=DAY5[st],n=T.night;sky(T.sky,0,116);if(n)stars(50,101,70);else{glow(T.sun[0],T.sun[1],14,'#fff6d8',.3);ball(T.sun[0],T.sun[1],st===3?11:8,T.sc)}
hill(96,8,.02,.5,n?'#1a2048':'#a8bcd0',n?'#1a2048':'#a8bcd0');
const wc=n?'#ffd870':st===3?'#f4c890':'#cfe6f8';
if(st>=3){[[8,22,92,'#5a7aa8'],[64,18,100,'#4a6a98'],[150,24,86,'#6a8ab8'],[196,20,96,'#5a7aa8']].forEach(([x,w,h,c],i)=>{bld(x,w,h,n?'#1e2648':c,wc,n,200+i);if(!n)for(let k=0;k<h;k+=6)R(x+2,116-h+k,2,3,'#ffffff40');R(x+w/2-1,116-h-8,1,8,'#888');if(n)P(x+w/2-1,116-h-9,'#ff3a3a')})}
if(st>=2){[[30,20,58,'#8a7aa0'],[92,26,64,'#7a8aa8'],[126,18,52,'#9a8a8a'],[176,20,60,'#8a9aa8'],[218,22,54,'#9a8aa0']].forEach(([x,w,h,c],i)=>bld(x,w,h,n?'#262a4e':c,wc,n,210+i))}
if(st>=1){[[0,22,22,'#c8a880'],[24,18,18,'#d0b8a0'],[44,26,24,'#b8a088'],[74,20,16,'#c8b090'],[100,24,20,'#d8c0a0'],[160,22,18,'#c0a890'],[184,30,22,'#b8a090'],[216,24,20,'#c8b098']].forEach(([x,w,h,c],i)=>{bld(x,w,h,n?'#3a3048':c,wc,n,220+i);R(x+2,108,w-4,3,['#e8505b','#4a90e2','#5fd068','#ffd23f'][i%4]);for(let k=x+2;k<x+w-2;k+=2)P(k,111,'#fff')})}
if(st===0){for(let x=0;x<W;x+=6)R(x,104,1,12,'#c8a070');R(0,106,W,1,'#c8a070');R(0,110,W,1,'#c8a070');R(40,98,16,14,'#e8d8c0');for(let k=0;k<6;k++)R(38+k,98-k,20-2*k,1,'#c8503c');R(46,104,4,8,'#8a5a34')}
for(let y=116;y<132;y++)for(let x=0;x<W;x++)P(x,y,y<120?(bay(x,y)>.7?'#a8a8b0':'#b8b8c0'):bay(x,y)>.8?'#44485a':'#50546a');for(let x=0;x<W;x+=16)R(x,125,8,1,'#f2efe0');
for(let y=132;y<H;y++)for(let x=0;x<W;x++)P(x,y,st>=3?(bay(x,y)>.6?(n?'#1a2a5a':'#3a7ab0'):(n?'#22346a':'#4a8ac0')):(bay(x,y)>.8?'#5f9a4a':'#6faa54'));
if(st>=3){for(let x=140;x<W;x++){const y=134+((x-190)/50)**2*6;P(x,y,'#c8302a');if(x%8===0)R(x,y,1,H-y,'#a82020')}R(140,133,100,2,'#8a8a90');for(let x=0;x<W;x+=24)R(x+10,100,3,16,'#8a8a96');R(0,98,W,3,'#a8a8b0')}
for(let x=0;x<W;x+=40){R(x+20,104,1,12,'#555');R(x+18,103,4,1,'#555')}tint(T)}
function cityScene(st,t){bg('ci'+st,()=>cityBg(st));const T=DAY5[st],n=T.night;if(!n)cloud(((t*3)%320)-50,18,.8,st===3?CP:CW);if(st<=2)birds(t,3,'#3a3a4a',36);
if(n){seed=230;for(let i=0;i<12;i++){const x=rnd()*W,y=30+rnd()*80;if((t*.5+i*.31)%1<.1)P(x,y,'#2a2e50')}}
if(st<=2){const cx=st===0?150:120,top=st===0?60:40;R(cx,top,2,116-top,'#ffb000');for(let y=top;y<116;y+=4)line(cx,y,cx+2,y+4,'#d89000');R(cx-30,top,56,2,'#ffb000');R(cx+18,top+2,8,4,'#888');const hk=cx-22+Math.sin(t*.6)*10,hl=20+Math.sin(t*.9)*8;line(hk,top+2,hk,top+2+hl,'#444');R(hk-3,top+2+hl,7,3,'#8a5a34');if(st>=1){for(let y=0;y<30;y++)R(cx-14,86+y,12,1,y%4?'#a8a8b0':'#888')}}
for(let i=0;i<5;i++){const dir=i%2?1:-1,sp=14+i*4,x=dir>0?((t*sp+i*60)%300)-30:W-((t*sp+i*60)%300)+30,y=dir>0?127:121,c=['#e8505b','#4a90e2','#ffd23f','#f4f4f4','#5fd068'][i];R(x,y-3,12,4,c);R(x+3,y-5,6,2,c);R(x+4,y-5,4,2,'#8ad8ff');P(x+2,y+1,'#222');P(x+9,y+1,'#222');if(n){glow(x+(dir>0?13:-1),y-1,2,'#fff6c0',.8);P(x+(dir>0?-1:12),y-1,'#ff3a3a')}}
if(st>=3){const tx=((t*30)%400)-80;R(tx,92,60,6,'#e8e8f0');for(let k=0;k<10;k++)R(tx+3+k*6,93,4,2,n?'#ffe27a':'#5a7aa8');R(tx,97,60,1,'#e8505b');for(let x=0;x<W;x+=3)P(x,138+Math.sin(x*.3+t*2)*.6|0,n?'#4a5a8a':'#8ac8f0')}
if(st>=4){if(!fx.fw||!fx.fw.length||t-fx.fw[fx.fw.length-1].t>1.4){fx.fw=(fx.fw||[]).filter(f=>t-f.t<2.5);fx.fw.push({x:30+Math.random()*180,y:20+Math.random()*30,t,c:['#ff5a8a','#5af0ff','#ffd23f','#8aff8a'][Math.floor(Math.random()*4)]})}fireworks(t,fx.fw)}
tint(T)}
THEMES.push({name:'Thành phố',draw:cityScene,
stages:['Bãi đất trống rào tôn, căn nhà nhỏ, cần cẩu','Dãy cửa hàng mái hiên, tòa nhà đang xây','Thêm nhà cao tầng, xe cộ tấp nập','Hoàng hôn: chọc trời kính, tàu điện trên cao, cầu đỏ qua sông','Đêm: cửa sổ sáng đèn, đèn xe, pháo hoa'],
tip:'Chạm: bầu trời (bắn pháo hoa ở chặng 5) · đường (bóp còi) · nhà (bật/tắt đèn).',
amb(st){noise(2.5,.02,500,0,true);if(Math.random()<.3)tone(440,.15,.02,'square',.3)},
tap(x,y,t,st){if(y>114&&y<132){tone(440,.2,.04,'square');tone(554,.2,.03,'square');return}if(st>=4&&y<70){fx.fw=(fx.fw||[]);fx.fw.push({x,y,t:t-.6,c:'#ffd23f'});noise(.8,.06,900);return}if(y<116){const k='ci'+st;delete cache[k];DAY5[st]._f=!DAY5[st]._f;tone(1200,.05,.03,'square')}},
// biển neon trên nóc nhà: viền neon hồng, số neon xanh ngọc, chập chờn
clock(st,t,s){const x=8,y=6,w=digW(s)+12,n=st>=3,fl=(t%5)<.06;R(x+6,y+24,1,10,'#555');R(x+w-7,y+24,1,10,'#555');panel(x,y,w,24,'#1a1430','#ff5aa8');if(n){g.globalAlpha=.25;R(x-2,y-2,w+4,28,'#ff5aa8');g.globalAlpha=1}
if(!fl){if(n){g.globalAlpha=.35;digits(s,x+6,y+5,2,'#5af0ff',{out:'#5af0ff'});g.globalAlpha=1}digits(s,x+6,y+5,2,(px,py)=>py<2?'#e8ffff':'#5af0ff')}else digits(s,x+6,y+5,2,'#2a6a7a');P(x+3,y+3,'#ffd23f');P(x+w-4,y+20,'#ffd23f')}});

// ---------- 10. RUỘNG BẬC THANG ----------
const RI=[{sky:['#c8d8e8','#d8e2ec','#e6ecf0','#f2f4f2'],sun:[60,36],sc:['#ffe0b0','#fff0d0','#fff8e8'],f:'w'},{sky:['#8ac4ee','#a6d4f2','#c4e2f6','#e4f2f4'],sun:[80,22],sc:YS,f:'p'},{sky:['#6ab4ec','#8cc6f0','#b0daf4','#dcf0f0'],sun:[130,14],sc:YS,f:'g'},{sky:['#7ab4e4','#9cc6e8','#c4daec','#f0ead0'],sun:[180,24],sc:YS,f:'y'},{sky:['#c87a6a','#e89a70','#f6c080','#fce0a0'],sun:[196,44],sc:OS,f:'o',tint:['#ffa040',.08]}];
const terr=(x,i)=>Math.round(66+i*10+Math.sin(x*.028+i*.9)*5+Math.sin(x*.07+i)*1.5);
function riceBg(st){const T=RI[st];sky(T.sky,0,90);glow(T.sun[0],T.sun[1],14,'#fff6d8',.35);ball(T.sun[0],T.sun[1],8,T.sc);
hill(54,10,.02,.4,'#8aa8b8','#9ab8c8');hill(62,8,.035,2,'#6a9a7a','#7aaa8a');hill(70,5,.05,1,'#5a8a5a','#6a9a6a');
const fill={w:['#a8cce0','#bcd8e8','#94bcd4'],p:['#9cc4d8','#7ab86a','#8cbcd4'],g:['#5fb84a','#4fa83f','#6fc85a'],y:['#a8c84a','#98b83f','#b8d45a'],o:['#e8b83a','#d8a02f','#f4c84a']}[T.f];
for(let i=0;i<9;i++)for(let x=0;x<W;x++){const a=terr(x,i),b=terr(x,i+1);for(let y=a;y<Math.min(H,b);y++){let c=fill[bay(x,y)>.75?1:bay(x*3,y)>.9?2:0];if(T.f==='p'&&(x+i*3)%6===0&&(y-a)%3===1)c='#5fa84a';if(T.f==='w'&&y-a<2)c='#e8f2f8';P(x,y,c)}for(let k=0;k<2;k++)P(x,a+k,k?'#8a6a3a':'#6a8a3a')}
if(st>=3){const hx=198,hy=60;for(let k=0;k<4;k++)R(hx+2+k*8,hy,2,12,'#5a3a1a');R(hx,hy-10,30,10,'#a87a4a');for(let x=hx;x<hx+30;x+=3)R(x,hy-10,1,10,'#8a5a34');for(let k=0;k<9;k++)R(hx-4+k,hy-11-k,38-2*k,1,k%2?'#c8a868':'#b8945a');R(hx+12,hy-7,5,5,'#3a2a1a');
for(let y=20;y<64;y++){R(28+Math.sin(y*.2)*1,y,4,1,'#cfe8f4')}}
if(st>=4){for(let i=0;i<6;i++){const x=30+i*28,y=terr(x,6)+4;R(x,y-6,4,7,'#d8a840');R(x-1,y-7,6,2,'#c89830');R(x+1,y-3,2,1,'#8a6a20')}}tint(T)}
function riceScene(st,t){bg('ri'+st,()=>riceBg(st));const T=RI[st];cloud(((t*2.5)%320)-50,16,.7,st===4?CP:CW);
if(st<=1){for(let b=0;b<3;b++){g.globalAlpha=.25;for(let x=0;x<W;x+=2){const y=58+b*14+Math.sin(x*.04+t*.4+b)*3;R(x,y,2,3,'#ffffff')}g.globalAlpha=1}}
if(st>=3){for(let y=20;y<64;y+=1){if(((y+Math.floor(t*20))%5)===0)P(29+Math.sin(y*.2),y,'#ffffff')}ball(30,66,3,['#d8ecf4','#ffffff']);for(let i=0;i<4;i++){const k=(t*.3+i/4)%1;glow(222+k*6+Math.sin(t+i)*2,40-k*16,1+k*3|0,'#e8e8e8',(1-k)*.5)}}
if(st===0){const p=(t*.06)%1,bx=20+p*190,by=terr(bx,5)+7,lg=Math.floor(t*4)%2;R(bx,by-6,14,7,'#4a4a52');R(bx+12,by-8,6,5,'#4a4a52');P(bx+16,by-7,'#111');line(bx+13,by-9,bx+11,by-11,'#ddd');line(bx+17,by-9,bx+19,by-11,'#ddd');R(bx+1,by+1,2,2+lg,'#3a3a42');R(bx+10,by+1,2,3-lg,'#3a3a42');line(bx-2,by-3,bx-10,by+1,'#8a5a34');person(bx-16,by+2,'#5a6a8a','#e8d890',t,1);R(bx-18,by-11,8,1,'#e8d890');R(bx-17,by-12,6,1,'#e8d890');fx.buf=[bx-2,by-12,22,16]}else fx.buf=null;
if(st===1){for(let i=0;i<4;i++){const x=40+i*45,y=terr(x,4+i%3)+8,b=Math.sin(t*1.5+i)>0?1:0;R(x-1,y-11+b*3,8,1,'#e8d890');R(x,y-12+b*3,6,1,'#e8d890');R(x+1,y-10+b*3,4,6,['#4a5a8a','#8a4a4a','#4a7a5a','#6a5a8a'][i]);R(x+1,y-4,1,4,'#3a3a4a');R(x+4,y-4,1,4,'#3a3a4a')}}
if(st>=2){const fl=fx.egret&&t-fx.egret<4;for(let i=0;i<3;i++){let x,y;if(fl){const k=(t-fx.egret)/4;x=60+i*30+k*200;y=100-k*80-i*4}else{x=60+i*40+Math.sin(t*.2+i)*6;y=terr(x,6)+2}const f=fl&&Math.sin(t*10+i)>0;R(x,y-5,4,3,'#ffffff');R(x+3,y-8,1,4,'#ffffff');P(x+4,y-8,'#ffd23f');if(!fl){R(x+1,y-2,1,3,'#333')}else{R(x-2,y-6-(f?2:0),3,1,'#fff');R(x+4,y-6-(f?2:0),3,1,'#fff')}}fx.eg=[50,60,130,50];
const w=(t*30)%300-30;for(let i=0;i<9;i++)for(let x=Math.max(0,w-10);x<Math.min(W,w+10);x++){if(bay(x,i)>.6){const y=terr(x,i)+3+((x+i)%3);P(x,y,st===4?'#fff0b0':st===3?'#d8e88a':'#9ae87a')}}}
if(fx.wind&&fx.wind>0){for(let i=0;i<9;i++)for(let x=0;x<W;x+=2)if(Math.sin(x*.2-t*6+i)>.85)P(x,terr(x,i)+4,'#fff8c0')}
if(st>=4){const kx=150+Math.sin(t*.8)*8,ky=30+Math.sin(t*1.2)*4;for(let y=-4;y<=4;y++){const w=4-Math.abs(y);R(kx-w,ky+y,w*2+1,1,y<0?'#e8302a':'#ffd23f')}for(let k=0;k<20;k++)P(kx+(k/20)*(120-kx)*.5+Math.sin(k*.4+t)*1.5,ky+4+k*2.4,'#f4f0e0');person(120,104,'#e8505b','#222',t)}
tint(T)}
THEMES.push({name:'Ruộng bậc thang',draw:riceScene,
stages:['Sáng sương: ruộng ngập nước soi bóng trời, trâu kéo cày','Gieo mạ: người đội nón cúi cấy từng hàng','Lúa xanh mướt, cò trắng đậu bờ, gió lướt qua ruộng','Lúa ngả vàng, thác nước, nhà sàn có khói bếp','Hoàng hôn mùa gặt: lúa vàng óng, bó lúa, trẻ con thả diều'],
tip:'Chạm: trâu (nghé ọ) · cò (bay lên) · ruộng (gió lướt sóng lúa).',
amb(st){noise(2.5,.02,700,0,true);if(st>=2&&Math.random()<.4)chirp();if(st>=3&&Math.random()<.3)noise(2,.02,3000,.2,true)},
tap(x,y,t,st){if(inR(fx.buf,x,y)){tone(140,.9,.06,'sawtooth',0,100);return}if(st>=2&&inR(fx.eg,x,y)&&y>terr(x,5)){fx.egret=t;noise(.8,.03,3000);return}if(y>66){fx.wind=2.5;noise(2,.03,1500,0,true)}},
// khung tre đan, chữ nâu sẫm
clock(st,t,s){const w=digW(s)+14,x=232-w,y=6;R(x+2,y+2,w-4,20,'#e8d8a8');for(let yy=y+2;yy<y+22;yy++)for(let xx=x+2;xx<x+w-2;xx++)if((xx+yy)%4===0||(xx-yy)%4===0)P(xx,yy,'#d8c490');
[[x,y,w,2],[x,y+21,w,2]].forEach(([a,b,c,d])=>{R(a,b,c,d,'#b8c860');for(let k=a+6;k<a+c;k+=10)R(k,b,1,d,'#7a8a30')});[[x,y],[x+w-2,y]].forEach(([a,b])=>{R(a,b-2,2,27,'#a8b850');for(let k=b+4;k<b+25;k+=8)R(a,k,2,1,'#6a7a20')});
digits(s,x+7,y+5,2,'#4a2a10',{sh:['#f4ecd0',1,1]})}});

// ---------- 11. KHỦNG LONG ----------
const DI=[{sky:['#e8b888','#f0c8a0','#f6d8b8','#f8e8d0'],sun:[50,40],sc:OS},{sky:['#8ac0d8','#a8d0e0','#c8e0e8','#e8f0e0'],sun:[70,24],sc:YS},{sky:['#7ab8d8','#98cae0','#bcdce8','#e4ecd8'],sun:[110,16],sc:YS},{sky:['#88b0c8','#a8c4d0','#ccd8d0','#f0e4c0'],sun:[170,30],sc:YS},{sky:['#5a2a4a','#a0405a','#e0704a','#f8b060'],sun:[60,60],sc:OS,tint:['#ff6030',.08]}];
function dino(x,y,s,t,col,dir=1){const X=d=>x+d*dir*s,bob=Math.round(Math.abs(Math.sin(t*4))*s*.5),bl=(t%4)<.15;y-=bob;
for(let k=0;k<8;k++)R(Math.min(X(-6-k),X(-5-k)),y-4*s+k*s*.4,s,Math.max(1,(3-k*.35)*s),col[1]);
ell(x,y-4*s,4*s,3*s,col[1]);R(Math.min(X(-3),X(3)),y-2*s,6*s,s,col[2]);R(Math.min(X(2),X(5)),y-9*s,3*s,6*s,col[1]);R(Math.min(X(3),X(8)),y-11*s,5*s,3*s,col[1]);R(Math.min(X(3),X(8)),y-9*s,5*s,1,col[0]);P(X(6),y-10*s,bl?col[1]:'#111');P(X(7),y-10*s,bl?col[1]:'#fff');
for(let k=0;k<4;k++)P(X(-3+k*2),y-7*s,col[0]);const lg=Math.floor(t*4)%2;R(Math.min(X(-2),X(0)),y-s,2*s,2*s+(lg?s:0),col[0]);R(Math.min(X(1),X(3)),y-s,2*s,2*s+(lg?0:s),col[0]);R(Math.min(X(3),X(5)),y-5*s,2*s,s,col[0])}
function dinoBg(st){const T=DI[st];sky(T.sky,0,96);glow(T.sun[0],T.sun[1],14,'#fff6d8',.3);ball(T.sun[0],T.sun[1],9,T.sc);hill(70,8,.025,1,'#8a9a8a','#9aaa9a');
for(let y=0;y<56;y++){const w=4+y*.6+y*y*.008;for(let x=-w;x<=w;x++)P(186+x,34+y,y<3?'#3a2a2a':x<-w*.2?(bay(x|0,y)>.85?'#7a5a42':'#8a6a4c'):(bay(x|0,y)>.85?'#5a3e30':'#6a4a3a'))}for(let k=0;k<5;k++)line(186-2+k*2,37,186-14+k*7,88,'#5a3e30');R(182,34,8,2,st>=4?'#ff6a2a':'#3a2a2a');
hill(88,5,.04,2,'#5a8a4a','#6a9a5a');for(let y=96;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?'#4a7a3a':bay(x*2,y)>.93?'#3a6a30':'#5a8a42');
if(st>=1){ell(44,132,32,8,'#3f8ac8');ell(44,131,30,6,'#5aa8d8');R(30,129,10,1,'#bfe6ff')}
const fern=(x,y,s)=>{for(let k=0;k<6;k++){const a=-2.8+k*.45;for(let r=0;r<8*s;r++)P(x+Math.cos(a)*r,y+Math.sin(a)*r*.8+r*r*.02,r%2?'#3f8a3d':'#58a84a')}};
fern(10,112,1);fern(226,118,1.2);if(st>=1){fern(90,108,1);fern(160,112,1)}
if(st>=2){const cyc=(x,y,h)=>{for(let k=0;k<h;k++)R(x,y-k,3,1,k%2?'#8a6a3a':'#6a4a2a');for(let f=0;f<6;f++){const a=-2.8+f*.5;for(let r=0;r<10;r++)P(x+1+Math.cos(a)*r,y-h+Math.sin(a)*r*.6+r*r*.05,'#3f8a3d')}};cyc(200,112,20);cyc(214,116,14)}
ball(130,124,5,['#5a5a62','#7a7a82','#9a9aa2']);ell(122,128,6,3,'#8a6a3a');for(let k=0;k<10;k++)P(116+k,126+Math.sin(k)*1,'#c8a060');
tint(T)}
function dinoScene(st,t){bg('di'+st,()=>dinoBg(st));const T=DI[st];
const er=st>=4||fx.puff&&t-fx.puff<2;for(let i=0;i<5;i++){const k=(t*.25+i/5)%1;g.globalAlpha=(1-k)*.6;ball(186+Math.sin(t*.5+i)*4+k*10,30-k*28,2+k*5|0,er?['#5a4a4a','#7a6a6a']:['#9a9aa0','#c8c8d0']);g.globalAlpha=1}
if(er){glow(186,34,8,'#ff8a2a',.4);for(let i=0;i<8;i++){const k=(t*.8+i/8)%1,a=-1.57+(i-4)*.22;P(186+Math.cos(a)*k*30,34+Math.sin(a)*k*30+k*k*40,k<.5?'#ffd23f':'#ff5a2a')}for(let y=0;y<30;y++)P(182+Math.sin(y*.3)*2+y*.4,36+y,'#ff6a2a')}
if(st>=3){const nx=40+Math.sin(t*.3)*2,ny=82;g.globalAlpha=.7;ell(nx,ny,14,6,'#6a8a8a');for(let k=0;k<22;k++)R(nx+8+k*.6+Math.sin(t*.5)*k*.08,ny-4-k*1.4,4,2,'#6a8a8a');R(nx+20+Math.sin(t*.5)*1.8,ny-36,7,3,'#6a8a8a');for(let k=0;k<4;k++)R(nx-12+k*7,ny+4,3,6,'#5a7a7a');g.globalAlpha=1}
if(st>=3){const k=(t%14)/14,px=-30+k*300,py=30+Math.sin(k*9)*6,f=Math.sin(t*6)>0;R(px,py,8,3,'#a86a5a');R(px+7,py-2,4,2,'#a86a5a');R(px+10,py-1,4,1,'#c88a6a');P(px+8,py-2,'#111');for(let w=0;w<10;w++){P(px+2-w*.3,py+(f?-w*.5:w*.4),'#8a5a4a');P(px+6+w*.3,py+(f?-w*.5:w*.4),'#8a5a4a')}fx.ptero=[px-6,py-8,22,16]}
const sq=fx.roar&&t-fx.roar<.8;
if(st<=1){const wob=st===1?Math.sin(t*8)*(Math.sin(t*.7)>.3?1:0):Math.sin(t*2)*.3;ell(122+wob,118,5,6,'#f0e8d0');R(119+wob,115,2,2,'#c8e0a0');P(124+wob,119,'#c8e0a0');if(st===1){line(119+wob,114,122+wob,117,'#6a5a4a');line(122+wob,117,124+wob,114,'#6a5a4a')}fx.dino=[114,108,16,18]}
else{const sz=st===2?1:st===3?2:3,dx=st===2?122:110+Math.sin(t*.25)*40,dir=st===2?1:(Math.cos(t*.25)>0?1:-1),col=st===4?['#2a6a4a','#3f8a5a','#8ac8a0']:['#3a8a3a','#5aaa4a','#c8e8a0'];dino(dx,st===2?124:134,sz,sq?t*3:t,col,dir);if(sq)for(let i=0;i<3;i++)line(dx+dir*(9*sz+3+i*3),134-11*sz-3,dx+dir*(9*sz+6+i*3),134-11*sz-6+i*3,'#fff');fx.dino=[dx-10*sz,134-14*sz,20*sz,14*sz+4];if(st===2){R(115,120,4,3,'#f0e8d0');R(127,121,4,3,'#f0e8d0')}}
for(let i=0;i<2;i++){const x=60+i*110+Math.sin(t*1.3+i)*20,y=100+Math.sin(t*2.7+i)*6;R(x-3,y,8,1,'#2a6ab8');g.globalAlpha=.5;R(x,y-2,1,2,'#e6f7ff');R(x+2,y-2,1,2,'#e6f7ff');g.globalAlpha=1}tint(T)}
THEMES.push({name:'Khủng long',draw:dinoScene,
stages:['Quả trứng trong tổ, núi lửa xa bốc khói','Trứng rung, nứt vỏ; hồ nước, dương xỉ','Khủng long con ra đời, chuồn chuồn khổng lồ','Khủng long lớn dần đi dạo, thằn lằn bay, cổ dài phía xa','Hoàng hôn: núi lửa phun dung nham, khủng long trưởng thành'],
tip:'Chạm: trứng / khủng long (kêu) · núi lửa (phụt khói) · thằn lằn bay (rít).',
amb(st){noise(2,.02,600,0,true);if(st>=3&&Math.random()<.3)tone(1400,.3,.02,'sawtooth',0,900);if(st>=4&&Math.random()<.4)noise(1.5,.04,200)},
tap(x,y,t,st){if(inR(fx.dino,x,y)){fx.roar=t;if(st<=2)tone(900,.25,.05,'triangle',0,1300);else{tone(120,.7,.06,'sawtooth',0,70);noise(.6,.04,500)}return}if(Math.hypot(x-186,y-40)<16){fx.puff=t;noise(1.6,.06,300);return}if(st>=3&&inR(fx.ptero,x,y))tone(1800,.4,.04,'sawtooth',0,1000)},
// phiến đá khắc chữ, rêu phủ mép trên
clock(st,t,s){const w=digW(s)+14,x=8,y=6;panel(x,y,w,24,'#8a8a8e','#5a5a60','#aaaab0');seed=111;for(let i=0;i<20;i++)P(x+2+rnd()*(w-4),y+2+rnd()*20,'#7a7a80');line(x+w-8,y+2,x+w-12,y+10,'#6a6a70');
digits(s,x+7,y+5,2,'#4a4a52',{sh:['#c0c0c8',0,1]});for(let k=0;k<w;k+=2)if(Math.sin(k*1.7)>-.2){P(x+k,y,'#4f8a3a');if(Math.sin(k*.9)>.4)P(x+k,y+1,'#3a6a2a')}}});

// ---------- 12. SA MẠC ----------
const DE=[{sky:['#f0b880','#f6cc98','#f8dcb0','#fbeacc'],sun:[40,50],sc:OS},{sky:['#68b0e8','#88c2ec','#b0d6ee','#e8e4c8'],sun:[90,18],sc:YS},{sky:['#5aa8e8','#7cbcec','#a8d0ec','#f0e0b8'],sun:[150,14],sc:YS},{sky:['#e89a60','#f0b070','#f6c888','#f8dca8'],sun:[196,40],sc:OS,tint:['#ff9040',.06]},{sky:['#0a0e2e','#141c48','#1e2a5c','#3a3a6a'],night:1}];
const PH=[0,.28,.6,1,1];
function desertBg(st){const T=DE[st],n=T.night;sky(T.sky,0,100);if(n){stars(110,121,90);ball(196,24,6,['#e8e0c0','#fffff0'])}else{glow(T.sun[0],T.sun[1],18,'#fff6d8',.3);ball(T.sun[0],T.sun[1],11,T.sc)}
hill(84,6,.02,.4,n?'#5a5068':'#e8c088',n?'#6a6078':'#f0cc98');
const ph=PH[st];if(ph>0){const bx=120,by=98,hw=40,hh=40,top=Math.round(hh*ph);for(let r=0;r<top;r++){const y=by-r,w=hw-r;for(let x=-w;x<=w;x++)P(bx+x,y,x<-w*.1?(n?'#6a5a5a':'#e8c078'):(n?'#4a3e48':'#c8985a'));if(r%4===0)R(bx-w,y,w*2,1,n?'#3a3040':'#b0844a')}if(ph<1){R(bx-hw+top-2,by-top-1,(hw-top)*2+4,1,n?'#3a3040':'#a07840')}
if(st>=3){R(bx-2,by-hh-1,5,3,'#ffd23f');P(bx,by-hh-2,'#fff3a0')}}
hill(98,5,.035,2,n?'#6a5a68':'#f0d090',n?'#7a6a78':'#f8dca0');for(let y=100;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?(n?'#5a4a58':'#d8b070'):n?'#6a5a66':'#f0d090');
for(let x=0;x<W;x+=5)P(x+Math.sin(x)*2,108+((x*7)%30),n?'#5a4a58':'#e0bc78');
const cactus=(x,y)=>{R(x,y-16,4,16,'#3f8a4a');R(x+1,y-16,1,16,'#5fb05a');R(x-4,y-11,4,2,'#3f8a4a');R(x-4,y-15,2,5,'#3f8a4a');R(x+4,y-8,4,2,'#3f8a4a');R(x+6,y-13,2,6,'#3f8a4a')};cactus(24,124);cactus(214,118);
if(st===0){R(60,132,6,4,'#f4f0e0');P(61,133,'#333');P(64,133,'#333');R(66,134,8,1,'#f4f0e0')}
if(st>=3){R(28,100,26,10,'#d8a858');R(48,92,8,10,'#d8a858');R(49,94,6,3,'#c8984a');R(46,98,3,2,'#c8984a');R(28,106,6,2,'#c8984a');
ell(190,134,22,6,n?'#2a3a6a':'#3fa0c8');ell(190,133,20,4,n?'#3a4a7a':'#5ac0e0');const palm=(x,y,h)=>{for(let k=0;k<h;k++)R(x+Math.sin(k*.1)*2,y-k,2,1,k%3?'#8a6a3a':'#6a4a2a');for(let f=0;f<6;f++){const a=-2.8+f*.5;for(let r=0;r<10;r++)P(x+1+Math.sin(h*.1)*2+Math.cos(a)*r,y-h+Math.sin(a)*r*.5+r*r*.05,r%3?'#3f8a3d':'#58a84a')}};palm(172,128,22);palm(206,126,26)}
if(st>=4){[[150,124],[90,128]].forEach(([x,y])=>{for(let k=0;k<10;k++)R(x-k,y-10+k,k*2+1,1,k%3?'#e8d8b8':'#c8a878');R(x-1,y-4,3,4,'#3a2a2a')})}tint(T)}
function desertScene(st,t){bg('de'+st,()=>desertBg(st));const T=DE[st],n=T.night;
if(!n){g.globalAlpha=.15;for(let y=100;y<110;y+=3)for(let x=0;x<W;x+=4)P(x+Math.sin(t*4+y)*2,y,'#ffffff');g.globalAlpha=1}else twinkle(16,123,90,t);
if(st===0){const vx=120+Math.cos(t*.5)*40,vy=40+Math.sin(t*.5)*10;R(vx-5,vy,11,1,'#3a2a2a');P(vx-6,vy-1,'#3a2a2a');P(vx+6,vy-1,'#3a2a2a');P(vx,vy-1,'#3a2a2a');
const tx=((t*20)%300)-30,ty=126-Math.abs(Math.sin(t*4))*4;ring(tx,ty,4,4,'#a88a5a');ring(tx,ty,2,2,'#8a6a4a')}
if(st===1||st===2){const p=(t*.05)%1,x=20+p*70,y=118;R(x+12,y-6,10,6,'#d8b070');R(x+12,y-6,10,1,'#f0c888');line(x+12,y,x+24,y,'#8a5a34');for(let i=0;i<3;i++){const wx=x-i*6,fr=Math.floor(t*4+i)%2;R(wx,y-8,3,5,'#f4f0e0');R(wx,y-10,3,2,'#b07a4a');R(wx,y-3,1,3+fr,'#b07a4a');R(wx+2,y-3,1,3-fr,'#b07a4a');line(wx+3,y-6,x+12,y-3,'#a88a5a')}}
if(st>=2){const p=(t*.035)%1;for(let i=0;i<3;i++){const cx=-30+p*300-i*22,cy=st>=3?116:120,lg=Math.floor(t*3+i)%2;R(cx,cy-8,12,5,'#c8945a');ell(cx+5,cy-10,3,2,'#c8945a');R(cx+11,cy-14,2,7,'#c8945a');R(cx+11,cy-15,5,3,'#c8945a');P(cx+14,cy-14,'#222');for(const lx of [1,4,8,10])R(cx+lx,cy-3,1,4+((lx+lg)%2),'#a8784a');if(i===0){R(cx+3,cy-12,5,3,'#4a3a8a');R(cx+4,cy-15,3,3,'#e8505b')}else{R(cx+2,cy-11,7,3,['#e8505b','#4a90e2'][i%2])}}fx.camel=[-34+p*300-44,96,70,24]}
if(st>=3){glow(120,58+(st===4?0:0),st===4?8+Math.sin(t*3)*2:4,'#ffe27a',st===4?.35:.2);for(let x=170;x<210;x+=3)P(x,133+Math.sin(x+t*3)*.6|0,'#e6f7ff')}
if(st>=4){const fl=Math.sin(t*18);ball(120,126,3,['#e8602a','#ff8a3a','#ffd23f']);ball(120+fl,122,2,['#ff8a3a','#ffd23f','#fff3b8']);glow(120,124,10,'#ffb060',.15);R(115,128,10,2,'#5a3a1a')}
if(fx.bloom&&t-fx.bloom<6){ball(26,106,2,['#ff5a8a','#ff9ab8','#ffd0e0']);ball(216,100,2,['#ffd23f','#fff3a0'])}tint(T)}
THEMES.push({name:'Sa mạc',draw:desertScene,
stages:['Bình minh: đồi cát, xương rồng, kền kền lượn, cỏ lăn','Đặt móng kim tự tháp, thợ kéo đá trên xe trượt','Kim tự tháp cao nửa chừng, đoàn lạc đà đi ngang','Chiều: kim tự tháp xong có chóp vàng, tượng nhân sư, ốc đảo','Đêm sao: chóp vàng phát sáng, lều trại, lửa trại'],
tip:'Chạm: lạc đà (kêu) · chóp kim tự tháp (lấp lánh) · xương rồng (nở hoa).',
amb(st){noise(3,.025,900,0,true);if(st>=4&&Math.random()<.4)tone(2600,.05,.01,'sine')},
tap(x,y,t,st){if(st>=2&&inR(fx.camel,x,y)){tone(160,.5,.05,'sawtooth',0,110);return}if(st>=3&&Math.hypot(x-120,y-58)<10){[1568,2093,2637].forEach((f,i)=>tone(f,.6,.03,'sine',i*.1));return}if(Math.hypot(x-26,y-114)<10||Math.hypot(x-216,y-108)<10){fx.bloom=t;tone(880,.4,.03,'triangle',0,1320)}},
// khung chữ vàng kiểu cartouche Ai Cập, số màu lam ngọc
clock(st,t,s){const w=digW(s)+16,x=Math.round(120-w/2),y=6,h=24;R(x+4,y,w-8,h,'#d8a838');R(x+2,y+1,w-4,h-2,'#d8a838');R(x,y+3,w,h-6,'#d8a838');R(x+4,y+2,w-8,h-4,'#f4d070');R(x+3,y+4,w-6,h-8,'#f4d070');R(x+4,y+1,w-8,1,'#fff0a0');R(x+4,y+h-1,w-8,1,'#8a5a10');R(x-2,y+8,2,8,'#8a5a10');R(x+w,y+8,2,8,'#8a5a10');
digits(s,x+8,y+5,2,'#1a3a8a',{sh:['#c8902a',1,1]});if(st>=4)glow(x+w/2,y+h/2,w/2,'#ffe27a',.08)}});

// ---------- 13. RỪNG NHIỆT ĐỚI ----------
const JU=[{sky:['#a8d8c8','#c0e4d4','#d8eee0','#ecf6ec'],tint:null},{sky:['#8ad0c8','#a8dcd4','#c8e8e0','#e4f4ec']},{sky:['#7ac8e0','#98d4e8','#bce2ee','#e0f0f0']},{sky:['#e8c070','#f0d088','#f6e0a8','#f8ecc8'],tint:['#ffb040',.05]},{sky:['#1a2a3a','#223848','#2a4656','#345464'],night:1}];
function jungleBg(st){const T=JU[st],n=T.night;sky(T.sky,0,90);
const dk=n?['#142a24','#1a3a2e','#224438']:['#2a5a3a','#356a44','#40784e'];for(let i=0;i<14;i++)ball(i*19,24+(i%3)*6,14,dk);R(0,36,W,34,dk[0]);seed=141;for(let i=0;i<40;i++)ball(rnd()*W,40+rnd()*30,2+rnd()*3|0,dk);
for(let i=0;i<7;i++){const x=6+i*36+((i*13)%11);R(x,30,4+(i%3)*2,90,n?'#2a2018':'#5a3a24');R(x+1,30,1,90,n?'#3a3020':'#7a5a34');for(let k=0;k<5;k++)P(x+(k%2?6:-1),50+k*14,n?'#1a3a2a':'#4a8a3a')}
for(let i=0;i<10;i++)ball(i*27+8,18+(i%2)*8,11,n?['#183428','#1e4030','#264a3a']:['#2f6a3a','#3f8a46','#58a858']);
if(st>=2){for(let y=40;y<112;y++)R(150,y,40,1,bay(0,y)>.5?(n?'#3a3a40':'#6a6a6a'):(n?'#2a2a30':'#5a5a5a'));ball(150,44,8,['#4a4a50','#6a6a70']);ball(190,48,7,['#4a4a50','#6a6a70'])}
for(let y=96;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?(n?'#1a3020':'#3a6a2a'):n?'#22382a':'#4a7a34');
for(let y=118;y<132;y++){const w=40+(y-118)*6;for(let x=0;x<W;x++){const c=x-(60+Math.sin(y*.3)*6+(y-118)*4);if(Math.abs(c)<w*.3)P(x,y,n?'#2a4a6a':'#4aa0c8')}}
if(st>=2){ell(170,118,26,6,n?'#2a4a6a':'#4aa8d0');ell(170,117,24,4,n?'#3a5a7a':'#6ac0e0')}
const big=(x,y,dir,s)=>{for(let k=0;k<5;k++){const a=(dir>0?-1.2:-1.9)+k*.25*dir;for(let r=0;r<22*s;r++){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r+r*r*.03;R(px,py,2,2,r%4?'#2f7a3a':'#3f9a46')}}};big(0,150,1,1.2);big(W,150,-1,1.2);big(120,150,1,.6);
if(st>=2){[[40,108,'#e8303a'],[100,112,'#ff8a3a'],[206,124,'#ff5aa8']].forEach(([x,y,c])=>{for(let k=0;k<5;k++){const a=k*1.256;R(x+Math.cos(a)*2,y+Math.sin(a)*2,2,2,c)}P(x,y,'#ffd23f')})}
if(st>=4){[[30,128],[86,132],[222,110]].forEach(([x,y])=>{R(x,y-3,1,3,'#e8e0c0');ell(x,y-4,3,1,'#5af0c8')})}tint(T)}
function jungleScene(st,t){bg('ju'+st,()=>jungleBg(st));const T=JU[st],n=T.night;
if(!n&&st>=1){g.globalAlpha=.08;g.fillStyle='#fff8c0';for(let i=0;i<3;i++){const x=60+i*60+Math.sin(t*.3+i)*6;g.beginPath();g.moveTo(x,20);g.lineTo(x+8,20);g.lineTo(x+30,H);g.lineTo(x+14,H);g.fill()}g.globalAlpha=1}
for(let y=118;y<132;y+=2)for(let x=0;x<W;x+=6){const xx=(x+t*10+y*3)%W;if(bay(xx|0,y)>.7)P(xx,y,'#bfe6ff')}
if(st>=2){for(let x=156;x<184;x++)for(let y=50;y<114;y++){const k=(y*3-t*60+x*7)%9;if(k<3)P(x,y,k<1?'#ffffff':'#bfe6ff');else if(k<6)P(x,y,'#8ad0f0')}const sp=fx.splash&&t-fx.splash<1.5?2:1;for(let i=0;i<10*sp;i++){const a=i*.6+t*3,r=(t*10+i*3)%10*sp;g.globalAlpha=.6;P(170+Math.cos(a)*r*1.5,114-Math.abs(Math.sin(a))*r,'#ffffff');g.globalAlpha=1}}
if(st>=1){for(let v=0;v<3;v++){const vx=40+v*70,sw=Math.sin(t*.8+v)*3;for(let y=30;y<80;y++)P(vx+sw*(y-30)/50,y,'#3a7a2a');for(let y=34;y<80;y+=6)R(vx+sw*(y-30)/50-1,y,2,1,'#58a848')}}
if(st>=3){const a=Math.sin(t*1.4)*.8*(fx.monk&&t-fx.monk<2?1.4:1),px=110,py=28,L=34,mx=px+Math.sin(a)*L,my=py+Math.cos(a)*L;line(px,py,mx,my,'#3a7a2a');R(mx-2,my,5,6,'#8a5a34');ball(mx,my-1,2,['#6a4a2a','#8a5a34','#c89a6a']);P(mx-1,my-1,'#111');P(mx+1,my-1,'#111');R(mx-1,my+1,3,1,'#c89a6a');line(mx-2,my+5,mx-5,my+9+Math.sin(t*3),'#8a5a34');fx.monkey=[mx-6,my-6,12,16];
const k=(t%12)/12,ppx=-20+k*280,ppy=50+Math.sin(k*12)*6,f=Math.sin(t*10)>0;R(ppx,ppy,7,3,'#e8302a');R(ppx+6,ppy-2,3,3,'#e8302a');P(ppx+9,ppy-1,'#ffd23f');P(ppx+7,ppy-2,'#111');R(ppx-4,ppy+1,4,1,'#4a90e2');R(ppx+1,ppy+(f?-3:2),4,2,f?'#ffd23f':'#4a90e2');fx.parrot=[ppx-6,ppy-6,18,12];
const tx=222,ty=70;R(tx,ty,5,7,'#111');R(tx+4,ty+1,7,3,'#ff8a2a');R(tx+4,ty+1,7,1,'#ffd23f');R(tx,ty+2,3,3,'#fff');P(tx+2,ty+1,(t%5)<.2?'#111':'#4ac8ff');R(tx+1,ty+7,1,2,'#333');
for(let b=0;b<2;b++){const bx=70+b*90+Math.sin(t*.8+b)*20,by=96+Math.sin(t*1.6+b)*8,f=(t*6+b)%1<.5;R(bx-(f?3:2),by-2,f?3:2,3,'#2a8aff');R(bx+1,by-2,f?3:2,3,'#2a8aff');P(bx,by-1,'#111')}}
if(n){for(let i=0;i<18;i++){const x=(i*31+Math.sin(t*.6+i)*14+W)%W,y=60+Math.sin(t*.9+i*2)*30+i*2;if((t*1.2+i*.27)%1<.6){P(x,y,'#e0ff8a');glow(x,y,2,'#e0ff8a',.35)}}[[30,124],[86,128],[222,106]].forEach(([x,y],i)=>glow(x,y,3+Math.sin(t*2+i),'#5af0c8',.3))}
if(fx.rain>0){g.globalAlpha=.6;seed=131;for(let i=0;i<60;i++){const x=rnd()*W,y=(rnd()*H+t*100)%H;R(x,y,1,3,'#bfe0f0')}g.globalAlpha=1}tint(T)}
THEMES.push({name:'Rừng nhiệt đới',draw:jungleScene,
stages:['Sáng sương: suối nhỏ dưới tán rừng, lá chuối lớn','Tia nắng xuyên tán lá, dây leo đung đưa','Thác nước đổ xuống hồ, hoa dâm bụt nở','Chiều: vẹt bay, khỉ đu dây, chim toucan, bướm xanh','Đêm: đom đóm, nấm phát sáng, tiếng ếch'],
tip:'Chạm: thác (bọt tung) · khỉ (đu mạnh, kêu) · vẹt (kêu) · tán lá (mưa rào).',
amb(st){noise(2.5,.02,1200,0,true);if(st>=4){for(let i=0;i<3;i++)tone(220+Math.random()*40,.12,.03,'square',i*.25,180)}else if(Math.random()<.5)chirp()},
tap(x,y,t,st){if(st>=3&&inR(fx.monkey,x,y)){fx.monk=t;for(let i=0;i<4;i++)tone(1200+i*200,.1,.04,'sawtooth',i*.1,1600);return}if(st>=3&&inR(fx.parrot,x,y)){tone(1600,.2,.05,'sawtooth',0,900);return}if(st>=2&&x>150&&x<190&&y>44){fx.splash=t;noise(1.5,.06,2500);return}if(y<60){fx.rain=4;noise(4,.04,3500,0,true)}},
// chữ dây leo: số xanh lá, viền xanh sẫm, mọc lá non, treo bằng dây leo
clock(st,t,s){const w=digW(s),x=Math.round(120-w/2),y=10,sw=Math.round(Math.sin(t*.9)*1);line(x+4,0,x+4+sw,y,'#3a7a2a');line(x+w-5,0,x+w-5+sw,y,'#3a7a2a');
g.globalAlpha=.45;panel(x-5+sw,y-3,w+10,20,'#eaf8e0');g.globalAlpha=1;const cells=digits(s,x+sw,y,2,(px,py)=>py<3?'#8ae070':'#4fb048',{out:'#1a4a22'});cells.forEach((c,i)=>{if(i%7===3){R(c[0]+2,c[1]-1,2,1,'#a8f088');P(c[0]+3,c[1]-2,'#a8f088')}});if(st>=2)[x-2,x+w+1].forEach(a=>{ball(a+sw,y+6,1,['#e8303a','#ff6a6a'])})}});
// ===== Nền 14–20: Nhà ga tàu hỏa, Lễ hội khinh khí cầu, Góc học tập, Lâu đài, Vườn ong, Bắc Cực, Phố cổ Hội An =====
const sunMoon=(T,n)=>{if(n){stars(60,151,80);glow(196,22,12,'#fff4d0',.2);ball(196,22,7,['#e8dcb0','#f8f0d0','#fffff0'])}else{glow(T.sun[0],T.sun[1],14,'#fff6d8',.3);ball(T.sun[0],T.sun[1],st3(T)?11:8,T.sc)}};const st3=T=>T.sc===OS;
const lamp=(x,y,n)=>{R(x,y,1,16,'#333');R(x-2,y-2,5,3,'#333');if(n){P(x,y-1,'#ffe9a0');glow(x,y,6,'#ffe9a0',.25)}};

// ---------- 14. NHÀ GA TÀU HỎA ----------
function trainBg(st){const T=DAY5[st],n=T.night;sky(T.sky,0,100);sunMoon(T,n);hill(80,8,.025,.6,n?'#1e2a48':'#8ab0a0',n?'#24304e':'#9ac0b0');hill(92,5,.04,2,n?'#1a3030':'#6aa060',n?'#20383a':'#7ab070');
for(let y=96;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?(n?'#1e3a2a':'#5f9a48'):(n?'#244432':'#6fac54'));
if(st>=3){for(let y=132;y<H;y++)for(let x=0;x<W;x++)if(Math.abs(x-60)<40-(H-y))P(x,y,n?'#22346a':'#4a8ac0')}
const railTo=st===0?0:st===1?150:W;if(railTo){R(0,120,railTo,3,'#8a6a4a');for(let x=0;x<railTo;x+=5)R(x,119,3,5,'#6a4a2a');R(0,118,railTo,1,'#a8a8b8');R(0,122,railTo,1,'#a8a8b8')}
if(st===1){for(let k=0;k<5;k++)R(170,112-k*2,16,2,k%2?'#6a4a2a':'#8a6a4a');for(let k=0;k<3;k++)R(196,114-k,22,1,'#a8a8b8')}
if(st===0){for(let x=20;x<W;x+=40){R(x,110,1,8,'#c99a62');R(x+1,110,3,2,'#ff6a3d')}}
if(st>=2){const sx=150,sy=116;R(sx,sy-26,60,26,'#b8503c');for(let y=sy-26;y<sy;y+=3)for(let x=sx+((y/3)%2)*3;x<sx+60;x+=6)R(x,y,5,1,'#a8442f');for(let k=0;k<8;k++)R(sx-4+k,sy-27-k,68-2*k,1,'#4a4a5a');for(let i=0;i<4;i++){R(sx+5+i*14,sy-20,8,10,n?'#ffd870':'#8ac0e8');R(sx+5+i*14,sy-20,8,1,'#fff')}R(sx-10,sy-2,80,3,'#a8a8b0');R(sx-10,sy-14,80,2,'#5a5a6a');for(let x=sx-8;x<sx+70;x+=16)R(x,sy-12,1,10,'#5a5a6a');
R(sx+22,sy-34,16,6,'#f4f0e0');R(sx+29,sy-38,2,4,'#333');lamp(140,100,n);lamp(222,100,n)}
if(st>=3){for(let x=20;x<100;x++){const y=118+Math.abs(x-60)*0;if(x%8===0){line(x,119,x+4,131,'#5a5a6a');line(x+4,119,x,131,'#5a5a6a')}}R(20,124,80,2,'#5a5a6a');R(20,131,80,2,'#5a5a6a')}
tint(T)}
function loco(x,t,n){const y=117,sp=fx.trainV||0;R(x+30,y-16,14,12,'#2a2a2e');R(x,y-12,32,10,'#2a2a2e');R(x+2,y-10,28,1,'#e8302a');R(x+4,y-18,5,6,'#2a2a2e');R(x+3,y-19,7,2,'#4a4a4e');R(x+32,y-14,10,5,n?'#ffd870':'#8ac0e8');R(x-3,y-4,4,3,'#e8302a');if(n){glow(x-4,y-8,4,'#fff6c0',.7)}else P(x-2,y-8,'#ffd870');
[[6,3],[16,3],[28,4],[38,4]].forEach(([o,r])=>{ell(x+o,y-r+1,r,r,'#1a1a1e');const a=t*sp*.6;line(x+o,y-r+1,x+o+Math.cos(a)*r,y-r+1+Math.sin(a)*r,'#c8302a')});
for(let c=0;c<3;c++){const cx=x+48+c*36;R(cx,y-16,32,13,'#2f7a4a');R(cx,y-16,32,2,'#3a3a3e');for(let k=0;k<4;k++)R(cx+3+k*7,y-12,5,5,n?'#ffd870':'#cfeaff');ell(cx+6,y-2,2,2,'#1a1a1e');ell(cx+26,y-2,2,2,'#1a1a1e');R(cx-4,y-8,4,1,'#333')}}
function trainScene(st,t){bg('tr'+st,()=>trainBg(st));const T=DAY5[st],n=T.night;if(!n)cloud(((t*3)%320)-50,18,.8,st===3?CP:CW);if(st<=2)birds(t,3,'#3a3a4a',34);
if(st<=1){const cx=60+Math.sin(t*.1)*10;[[cx,112],[cx+30,116]].forEach(([x,y],i)=>{R(x,y-6,12,6,'#f4f4f4');R(x+2,y-5,4,3,'#333');R(x+8,y-3,3,2,'#333');R(x+11,y-8+(Math.sin(t+i)>.5?2:0),4,4,'#f4f4f4');P(x+14,y-6,'#ffb0b0');R(x+1,y,1,3,'#ddd');R(x+9,y,1,3,'#ddd')});fx.cow=[cx-2,100,48,20]}
if(st===1){for(let i=0;i<2;i++){const wx=120+i*16,hit=Math.sin(t*6+i*2)>.7;person(wx,118,'#ff8a2a','#ffd23f',t);line(wx+5,110,wx+8+(hit?2:0),hit?118:108,'#8a5a34');if(hit)P(wx+9,119,'#fff3a0')}}
if(st>=2){const c=(t%24)/24;let x;if(c<.25){const k=c/.25;x=-160+(1-(1-k)*(1-k))*296;fx.trainV=8*(1-k)}else if(c<.5){x=136;fx.trainV=0}else if(c<.75){const k=(c-.5)/.25;x=136+k*k*260;fx.trainV=8*k}else{x=999;fx.trainV=0}
if(x<W){loco(x,t,n);const sm=fx.trainV>0||(t*2)%1<.5;for(let i=0;i<5;i++){const k=(t*(sm?1:.4)+i/5)%1;g.globalAlpha=(1-k)*.7;ball(x+6+k*20,117-20-k*18,1+k*4|0,['#c8c8d0','#ffffff']);g.globalAlpha=1}if(fx.toot&&t-fx.toot<1){g.globalAlpha=.8;ball(x+6,92,3,['#fff']);g.globalAlpha=1}}fx.train=[x-4,96,160,26];
if(c>.25&&c<.5){for(let i=0;i<3;i++){const px=150+((t*8+i*20)%60);person(px,112,['#e8505b','#4a90e2','#ffd23f'][i],'#3a2a1a',t,1)}}}
if(st>=3){const red=fx.sig?!((t%8)<4):(t%8)<4;R(232,86,2,34,'#444');R(230,84,6,10,'#222');P(232,86,red?'#ff3a3a':'#3a1010');P(232,90,red?'#1a3a1a':'#3aff6a');if(n)glow(232,red?86:90,3,red?'#ff3a3a':'#3aff6a',.4);fx.signal=[226,80,14,20];for(let x=22;x<100;x+=4)P(x,140+Math.sin(x*.3+t*2)*.6|0,n?'#4a5a8a':'#8ac8f0')}
tint(T)}
THEMES.push({name:'Nhà ga tàu hỏa',draw:trainScene,
stages:['Sáng: đồng cỏ có bò gặm cỏ, cọc mốc đường ray','Công nhân đặt tà vẹt, đóng đinh ray, đống ray chờ lắp','Nhà ga gạch đỏ, tàu hơi nước vào ga, khách lên xuống','Hoàng hôn: cầu sắt qua sông, đèn tín hiệu','Đêm: ga lên đèn, tàu sáng cửa sổ, đèn pha'],
tip:'Chạm: tàu (kéo còi) · đèn tín hiệu (đổi màu) · bò (ụm bò).',
amb(st){if(st>=2&&Math.random()<.5){for(let i=0;i<4;i++)noise(.15,.03,400,i*.25)}else{noise(2,.02,600,0,true);if(st<=1)chirp()}},
tap(x,y,t,st){if(st>=2&&inR(fx.train,x,y)){fx.toot=t;tone(587,.9,.05,'sawtooth');tone(740,.9,.04,'sawtooth');return}if(st>=3&&inR(fx.signal,x,y)){fx.sig=!fx.sig;tone(1000,.05,.04,'square');return}if(st<=1&&inR(fx.cow,x,y))tone(160,.9,.06,'sawtooth',0,120)},
// biển men xanh tráng men viền trắng, treo bằng giá sắt
clock(st,t,s){const w=digW(s)+14,x=8,y=10;R(x+4,y-6,w-8,2,'#333');R(x+8,y-4,1,4,'#333');R(x+w-9,y-4,1,4,'#333');panel(x,y,w,22,'#1a2a6a','#f4f4f4');R(x+2,y+2,w-4,1,'#2a3a8a');digits(s,x+7,y+4,2,'#f4f4f4',{sh:['#0e1840',1,1]});P(x+3,y+3,'#c8c8d0');P(x+w-4,y+18,'#c8c8d0')}});

// ---------- 15. LỄ HỘI KHINH KHÍ CẦU ----------
const BA=[{sky:['#f0b0a0','#f6c8b0','#fadcc8','#fcecdc'],sun:[40,60],sc:OS},{sky:['#8ac8f0','#a6d6f4','#c4e4f6','#e4f2f6'],sun:[60,24],sc:YS},{sky:['#6ab8ee','#8ccaf2','#b2dcf4','#dceef6'],sun:[120,14],sc:YS},{sky:['#7ab8e8','#9ccaec','#c4dcec','#f4e8cc'],sun:[190,26],sc:YS},{sky:['#5a4a8a','#c07a8a','#f6a070','#ffd090'],sun:[200,66],sc:OS,tint:['#ff8040',.07]}];
const BLS=[[40,0,'#e8303a','#ffd23f',9],[150,1,'#4a90e2','#ffffff',8],[96,2,'#5fd068','#ffd23f',7],[200,2,'#ff8a2a','#8a3ac8',8],[20,3,'#ff5aa8','#ffffff',6],[176,3,'#2ac8c8','#e8303a',7],[70,4,'#ffd23f','#e8303a',6],[124,4,'#8a3ac8','#ffd23f',7]];
function balloon(x,y,r,c1,c2,burn,t){for(let yy=-r;yy<=r+2;yy++){const w=Math.round(Math.sqrt(Math.max(0,r*r-yy*yy*(yy>0?.7:1))));for(let xx=-w;xx<=w;xx++){const seg=Math.floor((xx/(w+1)+1)*3);const shade=xx<-w*.4?0:xx>w*.5?2:1;const base=seg%2?c1:c2;P(x+xx,y+yy,shade===2?'#00000000':base);if(shade===2){g.globalAlpha=.75;P(x+xx,y+yy,base);g.globalAlpha=1}}}
R(x-r*.4,y-r+1,2,2,'#ffffff');line(x-3,y+r+2,x-2,y+r+6,'#6b4529');line(x+3,y+r+2,x+2,y+r+6,'#6b4529');R(x-2,y+r+6,5,4,'#8a5a34');R(x-2,y+r+6,5,1,'#b07a44');if(burn){ball(x,y+r+3,1,['#ff8a2a','#ffd23f']);glow(x,y+r,3,'#ffb060',.4)}}
function balloonBg(st){const T=BA[st];sky(T.sky,0,104);glow(T.sun[0],T.sun[1],14,'#fff6d8',.3);ball(T.sun[0],T.sun[1],st===4?11:8,T.sc);hill(86,8,.025,.4,st===4?'#8a7a9a':'#8ab0c0',st===4?'#9a8aa8':'#9ac0d0');hill(98,5,.04,1.6,st===4?'#8a9a6a':'#6aa860','#7ab870');
for(let y=104;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?'#5f9a48':bay(x*2,y)>.95?'#4f8a3a':'#6fac54');
if(st>=2){[[20,'#e8505b'],[200,'#4a90e2']].forEach(([x,c])=>{for(let k=0;k<10;k++)R(x-k,104+k,k*2+1,1,k%2?c:'#ffffff');R(x-10,114,21,8,'#f4f0e0');R(x-2,116,4,6,'#5a3a2a')})}
if(st===0){for(let yy=-6;yy<=6;yy++){const w=Math.round(Math.sqrt(36-yy*yy)*2.2);R(120-w,128+yy*.6,w*2,1,yy%2?'#e8303a':'#ffd23f')}R(146,126,6,5,'#8a5a34')}tint(T)}
function balloonScene(st,t){bg('ba'+st,()=>balloonBg(st));const T=BA[st];cloud(((t*2)%320)-50,20,.7,st>=4||st===0?CP:CW);if(st>=1&&st<=3)birds(t,3,'#3a3a4a',40);
fx.bl=[];BLS.forEach(([x0,s0,c1,c2,r],i)=>{if(s0>st||(st===0&&i>0))return;let x=x0,y;if(st===0){x=120;y=110-Math.max(0,Math.sin(t*.4))*8;}else{x=(x0+t*(2+i%3)+40)%280-20;y=24+(i%4)*16+Math.sin(t*.7+i)*3-(fx['up'+i]&&t-fx['up'+i]<3?Math.sin((t-fx['up'+i])/3*3.14)*12:0)}
const burn=st===4||(t*.5+i*.37)%3<.4||(fx['up'+i]&&t-fx['up'+i]<1.5);balloon(x,y,r,c1,c2,burn,t);fx.bl.push([x-r,y-r,r*2,r*2+10,i])});
if(st>=3){for(let x=0;x<W;x+=1){const y=96+Math.sin(x/W*6.28*2)*2+(x%40)/40*4;P(x,y,'#555')}for(let i=0;i<24;i++){const x=i*10+3,y=97+Math.sin(x/W*6.28*2)*2+(x%40)/40*4;for(let k=0;k<3;k++)R(x-2+k,y+1+k,5-2*k,1,['#e8303a','#ffd23f','#4a90e2','#5fd068'][i%4])}}
for(let i=0;i<4;i++){const px=40+i*44,wave=Math.sin(t*3+i)>0;person(px,140,['#e8505b','#4a90e2','#ffd23f','#5fd068'][i],'#3a2a1a',t);R(px+(wave?5:-2),128+(wave?0:1),1,4,'#f2c9a0')}
tint(T)}
THEMES.push({name:'Khinh khí cầu',draw:balloonScene,
stages:['Bình minh: khí cầu đầu tiên đang bơm khí trên bãi cỏ','Sáng: hai khí cầu cất cánh, chim bay','Trưa: bốn khí cầu, lều hội chợ','Chiều: sáu khí cầu, dây cờ đuôi nheo','Hoàng hôn: tám khí cầu cùng đốt lửa sáng rực'],
tip:'Chạm: khinh khí cầu (đốt lửa, bay vọt lên).',
amb(st){noise(2.5,.02,600,0,true);if(Math.random()<.4)noise(.8,.04,700,.3)},
tap(x,y,t,st){const b=(fx.bl||[]).find(r=>inR(r,x,y));if(b){fx['up'+b[4]]=t;noise(1.2,.07,800);return}},
// băng rôn vải bay giữa hai quả khí cầu nhỏ, chữ gợn theo gió
clock(st,t,s){const w=digW(s)+12,x=Math.round(120-w/2),y=14;[[x-7,'#e8303a'],[x+w+7,'#4a90e2']].forEach(([bx,c])=>{ball(bx,y-6+Math.sin(t+bx)*1,5,[c,c,'#ffffff']);line(bx,y,bx,y+6,'#6b4529')});
const dy=(ci)=>Math.round(Math.sin(t*2.2+ci*.8)*1.5);for(let i=0;i<w;i++){const o=Math.round(Math.sin(t*2.2+i*.12)*1.5);R(x+i,y+1+o,1,20,'#fff4e0');P(x+i,y+1+o,'#e8303a');P(x+i,y+20+o,'#e8303a')}digits(s,x+6,y+4,2,'#8a1a2a',{dy})}});

// ---------- 16. GÓC HỌC TẬP ----------
const SR=[{out:['#9ad0f4','#c8e6f8'],wall:'#d8e4ec'},{out:['#7ac0f0','#b0dcf6'],wall:'#d4e0e8'},{out:['#6ab4ec','#a8d4f2'],wall:'#cfdce6'},{out:['#7a8aa0','#9aa8b8'],wall:'#c4d0dc',rain:1},{out:['#0e1430','#1e2650'],wall:'#5a6480',night:1,tint:['#ffa040',.08]}];
function studyBg(st){const T=SR[st];for(let y=0;y<100;y++)for(let x=0;x<W;x++)P(x,y,T.wall);for(let y=0;y<100;y++)for(let x=0;x<W;x+=12)P(x,y,T.night?'#4a5470':'#c4d0dc');
const wx=120,wy=10;for(let y=0;y<52;y++)for(let x=0;x<70;x++)P(wx+x,wy+y,y/52+bay(x,y)*.3>.6?T.out[1]:T.out[0]);if(T.night){for(let i=0;i<9;i++)P(wx+4+i*7,wy+4+(i*11)%30,'#fff');ball(wx+54,wy+12,5,['#e8dcb0','#fffff0'])}else if(!T.rain){ball(wx+12,wy+12,5,YS);hill(wy+52,4,.1,1,'#7ab070','#8ac080')}
R(wx-3,wy-3,76,3,'#f4f4f4');R(wx-3,wy+52,76,4,'#f4f4f4');R(wx-3,wy,3,52,'#f4f4f4');R(wx+70,wy,3,52,'#f4f4f4');R(wx+34,wy,2,52,'#f4f4f4');
for(let y=100;y<H;y++)for(let x=0;x<W;x++)P(x,y,(x+((y>>3)%2)*10)%20===0?'#8a6040':bay(x,y)>.8?'#a87850':'#b88458');R(0,98,W,3,'#6a4a30');
R(6,14,40,84,'#8a5a34');for(let k=0;k<4;k++)R(8,20+k*20,36,2,'#6b4529');
R(60,96,170,6,'#c8945a');R(60,96,170,1,'#e0b07a');R(64,102,4,40,'#8a5a34');R(222,102,4,40,'#8a5a34');R(30,110,22,4,'#4a90e2');R(30,114,4,30,'#3a3a4a');R(48,114,4,30,'#3a3a4a');R(46,90,6,24,'#4a90e2');
if(st>=1){seed=161;for(let k=0;k<3;k++)for(let i=0;i<8;i++){const h=10+rnd()*6|0;R(9+i*4,38+k*20-h,3,h,['#e8505b','#4a90e2','#ffd23f','#5fd068','#8a3ac8','#f4f4f4'][(i+k)%6])}
for(let i=0;i<4;i++)R(70,88+i*2,26,2,['#e8505b','#4a90e2','#5fd068','#ffd23f'][i]);R(104,90,30,6,'#f4f4f4');R(118,90,1,6,'#c8c8d0');for(let k=0;k<3;k++){R(106,92+k,10,1,'#a8b0c8');R(121,92+k,10,1,'#a8b0c8')}R(140,86,6,10,'#5a7aa8');for(let k=0;k<3;k++)R(141+k*2,80,1,6,['#e8505b','#ffd23f','#333'][k])}
if(st>=2){R(56,24,20,26,'#f4e8d0');R(58,26,16,12,'#8ac0e8');ball(66,32,3,['#e8505b','#ff8a8a']);R(84,30,24,16,'#ffd8b0');for(let k=0;k<3;k++)R(87,33+k*4,18,1,'#c87a4a');R(46,80,10,8,'#c86a3a');for(let k=0;k<5;k++){const a=-2.8+k*.5;for(let r=0;r<9;r++)P(51+Math.cos(a)*r,79+Math.sin(a)*r,'#3fa95c')}}
if(st>=3){R(124,68,8,7,'#ffe27a');R(134,70,8,7,'#ff9ab8');R(144,68,8,7,'#9ae0ff');R(200,88,10,8,'#f4f4f4');R(210,90,3,4,'#f4f4f4')}tint(T)}
function studyScene(st,t){bg('st'+st,()=>studyBg(st));const T=SR[st],wx=120,wy=10;
if(!T.night&&!T.rain){g.globalAlpha=.9;cloud(wx+((t*3)%90)-20,wy+20,.4);g.globalAlpha=1;R(wx-30,wy,27,52,T.wall);R(wx+73,wy,40,52,T.wall);R(wx-3,wy,3,52,'#f4f4f4');R(wx+70,wy,3,52,'#f4f4f4')}
if(T.rain||fx.rainW){g.globalAlpha=.7;seed=163;for(let i=0;i<30;i++){const x=wx+rnd()*70,y=wy+(rnd()*52+t*50)%52;R(x,y,1,3,'#cfe6ff')}g.globalAlpha=1}
const lampOn=T.night?!fx.lampOff:!!fx.lampOn;if(st>=1){R(176,94,10,2,'#333');line(180,94,186,80,'#333');line(186,80,176,72,'#333');ell(174,74,5,3,'#e8505b');if(lampOn){g.globalAlpha=.18;g.fillStyle='#ffe9a0';g.beginPath();g.moveTo(170,76);g.lineTo(178,76);g.lineTo(200,98);g.lineTo(150,98);g.fill();g.globalAlpha=1;P(174,77,'#fff6c0')}fx.lamp=[166,68,22,30]}
if(st>=2){const br=Math.sin(t*1.5)*.6,cx=80,cy=90;ell(cx,cy,9,4+br,'#8a8a92');ell(cx+8,cy-2,4,3,'#8a8a92');P(cx+10,cy-6,'#8a8a92');P(cx+7,cy-6,'#8a8a92');R(cx+7,cy-2,3,1,'#5a5a62');line(cx-9,cy+2,cx-14,cy-2+Math.sin(t)*2,'#8a8a92');for(let k=0;k<3;k++)R(cx-6+k*4,cy-3,2,1,'#6a6a72');fx.cat=[cx-14,cy-8,26,14];
if(st>=4)for(let i=0;i<3;i++){const k=(t*.4+i/3)%1;g.globalAlpha=1-k;txtZ(cx+12+k*6,cy-10-k*12);g.globalAlpha=1}}
if(st>=3){for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;g.globalAlpha=(1-k)*.6;P(204+Math.sin(t*2+i)*2,86-k*12,'#ffffff');g.globalAlpha=1}}
if(fx.flip&&t-fx.flip<.5){const k=(t-fx.flip)/.5;R(118-(1-Math.abs(1-k*2))*12,88,2,8,'#f4f4f4')}fx.book=[102,86,34,12];
if(st>=4){for(let x=0;x<W;x+=2)P(x,6+Math.sin(x/W*6.28*2)*3,'#3a3a4a');for(let i=0;i<16;i++){const x=8+i*15,y=8+Math.sin(x/W*6.28*2)*3,on=(t*2+i*.3)%1<.7;P(x,y,on?['#ffd870','#ff9ab8','#9ae0ff'][i%3]:'#5a5a6a');if(on)glow(x,y,2,'#ffd870',.3)}}tint(T)}
const txtZ=(x,y)=>{R(x,y,3,1,'#fff');P(x+1,y+1,'#fff');R(x,y+2,3,1,'#fff')};
THEMES.push({name:'Góc học tập',draw:studyScene,
stages:['Bàn học trống, ghế, kệ sách rỗng, cửa sổ sáng','Sách xếp chồng, đèn bàn, vở mở, ống bút','Cây nhỏ, tranh treo tường, mèo nằm ngủ trên bàn','Ngoài trời mưa, giấy nhớ, cốc trà bốc khói','Đêm: đèn bàn sáng ấm, dây đèn nhỏ, trăng sao, mèo ngủ say'],
tip:'Chạm: mèo (gừ gừ) · đèn bàn (bật/tắt) · cửa sổ (mưa) · vở (lật trang).',
amb(st){if(st>=3)noise(3,.025,2500,0,true);else noise(2,.012,500,0,true);if(Math.random()<.3)tone(2200,.03,.01,'square')},
tap(x,y,t,st){if(st>=2&&inR(fx.cat,x,y)){noise(1.2,.04,150);tone(70,1.2,.02,'sawtooth');return}if(st>=1&&inR(fx.lamp,x,y)){if(st>=4)fx.lampOff=!fx.lampOff;else fx.lampOn=!fx.lampOn;tone(1500,.03,.05,'square');return}if(st>=1&&inR(fx.book,x,y)){fx.flip=t;noise(.3,.04,5000);return}if(x>118&&x<192&&y<64){fx.rainW=!fx.rainW;noise(1,.02,3000,0,true)}},
// đồng hồ báo thức LED đỏ đặt trên bàn, hộp gỗ, có vạch số mờ
clock(st,t,s){const w=digW(s)+12,x=50,y=58;R(x-3,y+26,w+6,2,'#8a5a34');R(x,y+28,2,3,'#6b4529');R(x+w-2,y+28,2,3,'#6b4529');R(x,y,w,24,'#6b4529');R(x,y,w,1,'#8a5a34');R(x+3,y+3,w-6,18,'#1a0808');digits('88:88'.slice(0,s.length),x+6,y+5,2,'#3a1010');digits(s,x+6,y+5,2,'#ff3a2a');g.globalAlpha=.25;digits(s,x+6,y+5,2,'#ff8a6a',{out:'#ff3a2a'});g.globalAlpha=1;R(x+3,y+24,4,2,'#4a2a18');R(x+w-7,y+24,4,2,'#4a2a18');R(x+w/2-3,y-2,6,2,'#c8c8d0')}});

// ---------- 17. LÂU ĐÀI ----------
const CS=[{sky:['#a8c8e8','#bcd4ec','#d4e2f0','#eaf0f4'],sun:[40,40],sc:YS},{sky:['#7ab8ec','#98c8f0','#bcdcf4','#e0eef6'],sun:[60,20],sc:YS},{sky:['#6ab0ea','#8cc2ee','#b4d6f2','#dceaf4'],sun:[200,18],sc:YS},{sky:['#8a6aa8','#c88aa8','#f0b090','#ffd8a0'],sun:[200,60],sc:OS,tint:['#ff9a80',.05]},{sky:['#100e30','#1c1848','#2a2460','#3a3070'],night:1}];
const HC=[0,.35,.7,1,1];
function castleBg(st){const T=CS[st],n=T.night;sky(T.sky,0,100);sunMoon(T,n);hill(84,10,.022,.3,n?'#1e2a48':'#9ab8b0',n?'#24304e':'#aac8c0');
for(let y=0;y<50;y++){const w=60+y*2.2;for(let x=-w;x<=w;x++)if(y+60>=0)P(120+x,96+y*.4,'#00000000')}hill(100,10,.012,1.57,n?'#1a3a2a':'#5f9a48',n?'#244432':'#6fac54');
for(let y=100;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?(n?'#1e3a2a':'#5a9444'):(n?'#244432':'#6aa650'));
const k=HC[st],stone=n?['#3a3a52','#2e2e44']:['#b8b4c0','#a09cac'],cx=120,base=100;const wall=(x,y,w,h,full)=>{const hh=Math.round(h*(full?1:k));for(let yy=0;yy<hh;yy++)for(let xx=0;xx<w;xx++)P(x+xx,y-yy,((yy%4===0)||((xx+((yy>>2)%2)*3)%6===0))?stone[1]:stone[0]);if(hh===h)for(let xx=0;xx<w;xx+=4)R(x+xx,y-h-2,2,2,stone[0])};
if(st===0){for(let i=0;i<6;i++)R(70+i*18,96,10,4,stone[0]);R(140,86,12,12,stone[1]);for(let y=72;y<100;y+=6){R(98,y,1,28,'#8a6a42');R(142,y,1,28,'#8a6a42');R(98,y,45,1,'#8a6a42')}}
if(st>=1){wall(cx-40,base,80,24);if(k>=1||st>=1){}const dh=Math.round(14*k);R(cx-6,base-dh,12,dh,st>=3?'#3a2a20':stone[1]);if(st>=3)ell(cx,base-14,6,3,'#3a2a20')}
if(st>=2){wall(cx-52,base,14,44,true);wall(cx+38,base,14,44,true);wall(cx-12,base-24,24,30,true);[[cx-52,14,44],[cx+38,14,44],[cx-12,24,54]].forEach(([x,w,h])=>{for(let r=0;r<10;r++)R(x+w/2-r*.8-1,base-h-12+r,r*1.6+2,1,n?'#3a2a6a':'#5a4aa8')});
for(const [x,y] of [[cx-46,base-30],[cx+44,base-30],[cx-6,base-40],[cx+4,base-40]])R(x,y,3,5,n?'#ffd870':'#3a3a52')}
if(st>=3){for(let y=100;y<108;y++)R(cx-62,y,124,1,n?'#22346a':'#4a8ac0');R(cx-62,100,124,1,'#8ac8f0');R(cx-7,100,14,8,'#8a5a34');for(let x=cx-7;x<cx+7;x+=3)R(x,100,1,8,'#6b4529')}tint(T)}
function castleScene(st,t){bg('cs'+st,()=>castleBg(st));const T=CS[st],n=T.night;if(!n)cloud(((t*2.5)%320)-50,18,.8,st===3?CP:CW);
if(st<=1){for(let i=0;i<3;i++){const p=((t*.08+i/3)%1),x=20+p*80,fr=Math.floor(t*5+i)%2;person(x,118,'#8a5a34','#3a2a1a',t,1);R(x-1,103,6,3,'#b8b4c0')}if(st===1){const hy=60+Math.sin(t*.6)*10;line(160,40,160,hy,'#555');R(156,hy,8,4,'#b8b4c0');R(158,30,2,70,'#8a6a42');R(140,30,26,2,'#8a6a42')}}
if(st>=2){[[120-45,100-56-12],[120+45,100-56-12],[120,100-78-12]].forEach(([x,y],i)=>{R(x,y-10,1,10,'#555');for(let k=0;k<8;k++)R(x+1+k,y-10+Math.sin(t*4+k*.6+i)*1,1,4,i===2?'#e8303a':'#ffd23f')})}
if(st>=3){const k=(t%16)/16,a=k*6.28,dx=120+Math.cos(a)*90,dy=40+Math.sin(a*2)*14,d=Math.sin(a)>0?-1:1,f=Math.sin(t*8)>0;ell(dx,dy,7,3,'#3a8a5a');R(dx+d*6-(d<0?4:0),dy-4,5,4,'#3a8a5a');P(dx+d*8,dy-3,'#ffd23f');line(dx-d*7,dy,dx-d*14,dy+3,'#3a8a5a');for(let w=0;w<8;w++){line(dx-2,dy-2,dx-6+w,dy-(f?10:-6)+w*.5,'#2a6a4a')}
if(fx.fire&&t-fx.fire<1.2){for(let i=0;i<10;i++){const r=i*2;ball(dx+d*(10+r),dy-2+Math.sin(t*20+i),1+i/4|0,['#e8602a','#ffb43a','#fff3b8'])}}fx.dragon=[dx-14,dy-12,28,20];
for(let x=58;x<182;x+=3)P(x,103+Math.sin(x*.3+t*2)*.7|0,'#bfe6ff')}
if(st>=4){if(!fx.fw||!fx.fw.length||t-fx.fw[fx.fw.length-1].t>1.2){fx.fw=(fx.fw||[]).filter(f=>t-f.t<2.5);fx.fw.push({x:30+Math.random()*180,y:16+Math.random()*30,t,c:['#ff5a8a','#5af0ff','#ffd23f','#c08aff'][Math.floor(Math.random()*4)]})}fireworks(t,fx.fw);twinkle(10,171,60,t)}tint(T)}
THEMES.push({name:'Lâu đài',draw:castleScene,
stages:['Đồi trống, đống đá, giàn giáo, thợ khuân đá','Tường thành cao dần, ròng rọc kéo đá','Tháp nhọn mái tím, cờ bay, cửa sổ','Hoàng hôn: hào nước, cầu kéo, rồng xanh bay vòng','Đêm: cửa sổ sáng đèn, pháo hoa trên lâu đài'],
tip:'Chạm: rồng (phun lửa) · bầu trời (pháo hoa ở chặng 5).',
amb(st){if(st<=1){tone(300,.05,.03,'square');tone(300,.05,.03,'square',.3)}else if(Math.random()<.5)[523,659,784].forEach((f,i)=>tone(f,.5,.02,'triangle',i*.2));else noise(2,.02,600,0,true)},
tap(x,y,t,st){if(st>=3&&inR(fx.dragon,x,y)){fx.fire=t;noise(1.2,.07,700);return}if(st>=4&&y<70){fx.fw=(fx.fw||[]);fx.fw.push({x,y,t:t-.6,c:'#ffd23f'});noise(.8,.06,900)}},
// dải lụa giấy da cuộn hai đầu, viền vàng, chữ nâu
clock(st,t,s){const w=digW(s)+12,x=Math.round(120-w/2),y=6;R(x,y,w,20,'#f0e0b8');R(x,y,w,1,'#c8a040');R(x,y+19,w,1,'#c8a040');seed=172;for(let i=0;i<14;i++)P(x+rnd()*w,y+2+rnd()*16,'#e0cc98');[[x-6,-1],[x+w,1]].forEach(([a,d])=>{R(a,y+3,6,16,'#e0cc98');R(a,y+3,6,1,'#c8a040');ell(a+(d<0?1:4),y+19,2,2,'#c8b078');R(a+(d<0?0:5),y+3,1,16,'#a8884a')});digits(s,x+6,y+3,2,'#5a2a10',{sh:['#d8c088',1,1]})}});

// ---------- 18. VƯỜN ONG ----------
const BEE=[{sky:['#b8d8f0','#c8e0f4','#dcecf6','#eef6f8'],sun:[40,40],sc:YS},{sky:['#8ac8f0','#a6d6f4','#c4e4f6','#e4f2f6'],sun:[60,22],sc:YS},{sky:['#6ab8ee','#8ccaf2','#b2dcf4','#dceef6'],sun:[110,14],sc:YS},{sky:['#7ab8e8','#9ccaec','#c4dcec','#f4e8cc'],sun:[160,22],sc:YS},{sky:['#d88a50','#eaa860','#f6c880','#fce0a8'],sun:[200,54],sc:OS,tint:['#ffa030',.08]}];
const FH=[0,12,26,36,40];
function beeBg(st){const T=BEE[st];sky(T.sky,0,96);glow(T.sun[0],T.sun[1],14,'#fff6d8',.3);ball(T.sun[0],T.sun[1],9,T.sc);hill(84,6,.025,.8,'#8ab8a0','#9ac8b0');hill(94,4,.05,2,'#6aa860','#7ab870');
for(let y=96;y<H;y++)for(let x=0;x<W;x++)P(x,y,bay(x,y)>.8?'#5f9a48':'#6fac54');
R(200,30,6,70,'#6b4529');R(201,30,1,70,'#8a5a34');for(let k=0;k<26;k++)P(206+k*.3,40-k*.1,'#6b4529');for(let k=0;k<20;k++)P(200-k,36-k*.4,'#6b4529');ball(204,22,14,LEAF,'#24502a');ball(190,28,10,LEAF,'#24502a');ball(218,30,10,LEAF,'#24502a');
if(st>=2){const hx=184,hy=46;for(let r=0;r<5;r++)ell(hx,hy+r*4,5+r%2*1+(r===2?2:0),2,r%2?'#d8a030':'#f0c040');R(hx-2,hy+12,4,3,'#3a2a10');line(hx,hy-3,hx+3,hy-8,'#6b4529')}
if(st>=4){R(20,118,50,4,'#8a5a34');R(24,122,3,20,'#6b4529');R(64,122,3,20,'#6b4529');for(let i=0;i<3;i++){const x=26+i*14;R(x,106,10,12,'#f0a820');R(x,106,10,1,'#ffd860');R(x-1,104,12,3,'#c83a3a');for(let k=0;k<4;k++)P(x+1+k*2,108+(k%2),'#ffd860')}}tint(T)}
function sunflower(x,base,h,t,i,face){const sw=Math.sin(t*1.2+i)*1;for(let k=0;k<h;k++){P(x+sw*k/h,base-k,'#3f8a3d');if(k===Math.round(h*.4)){R(x+sw*k/h+1,base-k,4,2,'#58a84a');R(x+sw*k/h-4,base-k-3,4,2,'#58a84a')}}const hx=x+sw,hy=base-h;if(h<8){ball(hx,hy,1,['#58a84a','#7cc463']);return}const r=h>30?5:h>20?4:3;for(let a=0;a<12;a++){const an=a/12*6.28+(face||0);R(hx+Math.cos(an)*(r+1)-1,hy+Math.sin(an)*(r+1)-1,2,2,a%2?'#ffd23f':'#ffb000')}ball(hx,hy,r-1,['#4a2a10','#6a3a14','#8a5a24'])}
function beeScene(st,t){bg('bee'+st,()=>beeBg(st));const T=BEE[st];cloud(((t*2.5)%320)-50,16,.7,st===4?CP:CW);
const h=FH[st];for(let i=0;i<9;i++){const x=16+i*20+(i%2)*4;if(st>=4&&x<72)continue;sunflower(x,128+(i%3)*6,h+((i*7)%5),t,i,fx.turn&&t-fx.turn<2?(t-fx.turn)*3:0)}fx.flowers=[0,60,180,90];
if(st===0){seed=181;for(let i=0;i<20;i++){const x=10+rnd()*180,y=110+rnd()*30;P(x,y,'#7cc463');P(x+1,y-1,'#58a84a')}}
const nb=[0,2,4,8,12][st]+(fx.swarm&&t-fx.swarm<4?10:0);for(let i=0;i<nb;i++){const a=t*(.8+i%3*.3)+i*1.7,cx=i%2?184:60+i*8,cy=i%2?56:90,x=cx+Math.cos(a)*(20+i%4*8),y=cy+Math.sin(a*1.3)*(10+i%3*5),f=(t*20+i)%1<.5;P(x,y,'#ffd23f');P(x+1,y,'#222');P(x+2,y,'#ffd23f');P(x+1,y-1,f?'#ffffff':'#d8f0ff')}
if(st>=3){const dl=(t*.3)%1;R(184,60,1,dl*8,'#f0a820');ball(184,60+dl*8,1,['#d89010','#f0b030']);seed=183;for(let i=0;i<5;i++){const x=20+rnd()*170,y=136+rnd()*10;ball(x,y,1,['#ff5a8a','#ff9ab8']);P(x,y,'#ffd23f')}const lb=40+((t*3)%120);R(lb,140,2,2,'#e8302a');P(lb,140,'#111')}
if(st>=4)for(let i=0;i<2;i++){const bx=60+i*80+Math.sin(t*.7+i)*20,by=80+Math.sin(t*1.3+i)*8,f=(t*7+i)%1<.5;R(bx-(f?3:2),by-2,f?3:2,3,'#ffffff');R(bx+1,by-2,f?3:2,3,'#ffffff');R(bx,by-2,1,4,'#333')}fx.hive=[176,40,18,22];tint(T)}
THEMES.push({name:'Vườn ong',draw:beeScene,
stages:['Đất vừa gieo, mầm hướng dương nhú lên','Cây hướng dương non, vài chú ong đầu tiên','Hoa nở vàng, tổ ong treo trên cành','Hoa cao ngang người, mật nhỏ giọt, bọ rùa, hoa dại','Hoàng hôn: hũ mật ong trên bàn, bướm trắng, nắng vàng'],
tip:'Chạm: tổ ong (đàn ong bay ra) · hoa (quay mặt theo nắng).',
amb(st){if(st>=1)tone(210+Math.random()*30,1.4,.015,'sawtooth');if(Math.random()<.4)chirp()},
tap(x,y,t,st){if(st>=2&&inR(fx.hive,x,y)){fx.swarm=t;tone(220,2,.03,'sawtooth',0,260);return}if(st>=1&&y>60&&x<190){fx.turn=t;[880,1175].forEach((f,i)=>tone(f,.4,.03,'triangle',i*.1))}},
// chữ mật ong vàng hổ phách, nhỏ giọt dưới chân, trên tấm sáp hình tổ ong
clock(st,t,s){const w=digW(s)+12,x=10,y=6;R(x,y,w,22,'#ffd860');for(let yy=0;yy<22;yy+=4)for(let xx=(yy/4%2)*3;xx<w;xx+=6){P(x+xx,y+yy,'#e8b830');P(x+xx+1,y+yy+1,'#e8b830');P(x+xx-1,y+yy+1,'#e8b830')}R(x,y,w,1,'#b8861a');R(x,y+21,w,1,'#b8861a');
const cells=digits(s,x+6,y+4,2,(px,py)=>py<3?'#ffc840':'#e89010',{out:'#8a5a10'});cells.forEach((c,i)=>{if(c[4]===6&&i%3===0){const L=1+((t*.4+i*.13)%1)*5;R(c[0],c[1]+2,2,L,'#e89010');ball(c[0]+1,c[1]+2+L,1,['#e89010','#ffc840'])}})}});

// ---------- 19. BẮC CỰC ----------
const PO=[{sky:['#c8d8ec','#d8e4f0','#e6eef4','#f4f8fa'],sun:[40,40]},{sky:['#8ac4ee','#a6d4f2','#c4e2f6','#e4f2f8'],sun:[60,22]},{sky:['#7abaea','#9ccaee','#c0dcf2','#e6f0f6'],sun:[180,20]},{sky:['#8a8ac0','#b8a0c0','#e8c0c0','#f8e0d0'],sun:[200,64]},{sky:['#060c24','#0c1638','#14204a','#1e2c5a'],night:1}];
function polarBg(st){const T=PO[st],n=T.night;sky(T.sky,0,90);if(n)stars(80,191,70);else{glow(T.sun[0],T.sun[1],14,'#fff8e0',.35);ball(T.sun[0],T.sun[1],7,st===3?OS:['#fff0c0','#fff8e0','#ffffff'])}
for(let i=0;i<4;i++){const x=20+i*64;for(let y=0;y<14;y++)R(x-y*1.2,76+y,y*2.4+10,1,n?(y<3?'#c8d4ec':'#5a6a9a'):(y<3?'#ffffff':'#c8daf0'))}
for(let y=90;y<H;y++)for(let x=0;x<W;x++)P(x,y,n?(bay(x,y)>.7?'#14204a':'#1a2a5a'):(bay(x,y)>.7?'#2a6aa8':'#3a80c0'));
const floe=(x,y,w,h)=>{for(let yy=0;yy<h;yy++){const ww=w-Math.abs(yy-h/2)*.5;R(x-ww/2,y+yy,ww,1,yy<2?(n?'#dde6f4':'#ffffff'):(n?'#b8c4e0':'#e8f0f8'))}R(x-w/2+2,y+h,w-4,2,n?'#5a7aa8':'#8ac0e0')};
floe(90,100,170,30);floe(210,112,50,10);
if(st>=3){ell(70,118,8,2,n?'#1a2a5a':'#2a6aa8');ell(70,117,7,1,n?'#2a3a6a':'#3a80c0')}
if(st>=1){const full=st>=2,cx=130,cy=114;for(let r=0;r<(full?5:3);r++){const yy=cy-r*4,w=Math.round(Math.sqrt(Math.max(0,196-(r*4)**2)));R(cx-w,yy-3,w*2,4,n?'#d8e0f0':'#f4f8ff');for(let x=cx-w+((r%2)*3);x<cx+w;x+=6)R(x,yy-3,1,4,n?'#8a9ac8':'#b8c8e0');R(cx-w,yy,w*2,1,n?'#8a9ac8':'#b8c8e0')}if(full){R(cx+10,cy-6,8,6,n?'#d8e0f0':'#f4f8ff');R(cx+13,cy-4,5,4,n?'#ffc860':'#3a4a6a')}else{for(let k=0;k<4;k++)R(150+k*5,116,4,3,'#f4f8ff')}}tint(T)}
function penguin(x,y,t,i,slide){const w=Math.floor(t*4+i)%2;if(slide){ell(x,y-2,5,2,'#1a1a2a');ell(x,y-1,4,1,'#ffffff');P(x+5,y-3,'#ff9a2a');return}R(x-2,y-9,5,9,'#1a1a2a');R(x-1,y-7,3,6,'#ffffff');P(x,y-8,'#111');R(x+1,y-8,2,1,'#ff9a2a');R(x-2+w,y,2,1,'#ff9a2a');R(x+1-w,y,2,1,'#ff9a2a');P(x-3,y-6+w,'#1a1a2a');P(x+3,y-6+(1-w),'#1a1a2a')}
function polarScene(st,t){bg('po'+st,()=>polarBg(st));const T=PO[st],n=T.night;
if(n||st===3){for(let b=0;b<3;b++)for(let x=0;x<W;x+=2){const y=10+b*8+Math.sin(x*.05+t*.5+b)*8,h=16+Math.sin(x*.07+t+b)*6;g.globalAlpha=n?.14:.06;R(x,y,2,h,b===1?'#c080ff':'#5aff9a');g.globalAlpha=1}}
if(!n)cloud(((t*2)%320)-50,22,.7);
for(let x=0;x<W;x+=3)P(x,92+Math.sin(x*.2+t*1.5)*.7|0,n?'#3a4a8a':'#8ac8f0');
const np=[0,2,5,6,7][st];fx.pens=[];for(let i=0;i<np;i++){const sl=fx.slide&&t-fx.slide<2.5&&i<3,base=30+i*20,x=sl?base+(t-fx.slide)*30:base+Math.sin(t*.4+i)*6,y=112+(i%2)*4;penguin(x,y,t,i,sl);fx.pens.push([x-4,y-10,10,12])}
if(st>=2){const sp=(t%10)/10;if(sp<.3){const sx=212,sy=118-Math.sin(sp/.3*3.14)*4;ell(sx,sy,5,3,'#6a6a7a');P(sx+3,sy-1,'#111');P(sx+5,sy,'#333')}}
if(st>=3){const jt=fx.fish?t-fx.fish:9;if(jt<1){const fy=117-Math.sin(jt*3.14)*14;R(68,fy,5,2,'#a8b8c8');P(73,fy,'#a8b8c8');fx.ripples.push&&0}fx.hole=[60,112,20,10];
const wt=(t%16)/16;if(wt<.25){const k=wt/.25,wy=94-Math.sin(k*3.14)*8;R(190,wy,2,8,'#2a3a5a');R(186,wy-3,4,3,'#2a3a5a');R(192,wy-3,4,3,'#2a3a5a')}const sp2=fx.spout&&t-fx.spout<1.5;if(sp2){for(let i=0;i<8;i++){const k=(t-fx.spout)/1.5;g.globalAlpha=1-k;P(180+Math.sin(i)*k*6,92-k*16-i,'#ffffff');g.globalAlpha=1}}
g.globalAlpha=.8;R(220,104,8,5,'#f4f0e0');R(226,102,4,4,'#f4f0e0');P(229,103,'#111');R(220,109,2,2,'#f4f0e0');R(226,109,2,2,'#f4f0e0');g.globalAlpha=1}
if(n){glow(136,112,10,'#ffc860',.15)}
seed=193;const ns=n?40:25;for(let i=0;i<ns;i++){const x=(rnd()*W+Math.sin(t+i)*5)%W,y=(rnd()*H+t*(8+rnd()*8))%H;P(x,y,'#ffffff')}tint(T)}
THEMES.push({name:'Bắc Cực',draw:polarScene,
stages:['Băng trôi trắng xóa, núi băng xa, tuyết rơi','Lều tuyết đang xây, hai chú chim cánh cụt','Lều tuyết xong có cửa, đàn cánh cụt, hải cẩu ngoi lên','Chiều tím: lỗ câu cá, gấu trắng xa, đuôi cá voi','Đêm cực quang, lều tuyết sáng ấm'],
tip:'Chạm: cánh cụt (trượt bụng) · lỗ băng (cá nhảy) · biển xa (cá voi phun nước).',
amb(st){noise(3,.02,400,0,true);if(st>=1&&Math.random()<.4)tone(700,.1,.03,'square',0,500)},
tap(x,y,t,st){if((fx.pens||[]).some(r=>inR(r,x,y))){fx.slide=t;noise(1.5,.03,2500);tone(600,.15,.03,'square',0,900);return}if(st>=3&&inR(fx.hole,x,y)){fx.fish=t;noise(.4,.05,2000);return}if(st>=3&&y>86&&y<100){fx.spout=t;noise(1.5,.05,1500,0,true)}},
// chữ xếp bằng khối băng nhỏ có khe xanh
clock(st,t,s){const x=8,y=6,cells=digCells(s,x,y,3);g.globalAlpha=.45;panel(x-4,y-4,digW(s,3)+8,29,'#1a3a6a');g.globalAlpha=1;cells.forEach(c=>R(c[0]-1,c[1]-1,5,5,'#2a5a90'));cells.forEach(c=>{R(c[0],c[1],3,3,'#e8f4ff');P(c[0],c[1],'#ffffff');P(c[0]+2,c[1]+2,'#8ab8e0');R(c[0],c[1]+3,3,0,'#5a8ac0')});cells.forEach(c=>{P(c[0]+2,c[1],'#c8e0f4')})}});

// ---------- 20. PHỐ CỔ HỘI AN ----------
const HA=[{sky:['#c8dcec','#d8e6f0','#e6eef2','#f4f4ee'],sun:[40,30],sc:YS,lit:0},{sky:['#8ac4ee','#a6d4f2','#c4e2f6','#e8f2f0'],sun:[80,18],sc:YS,lit:0},{sky:['#7ab8e8','#9ccaec','#c4dcec','#f4ecd8'],sun:[180,24],sc:YS,lit:0},{sky:['#5a4a8a','#a8608a','#e8906a','#f8c088'],sun:[200,60],sc:OS,lit:.5,tint:['#ff8040',.06]},{sky:['#0c1030','#16183e','#22204e','#32285a'],moon:1,lit:1,night:1}];
function hoianBg(st){const T=HA[st],n=T.night;sky(T.sky,0,90);if(T.moon){stars(40,201,50);glow(194,26,16,'#fff0c0',.2);ball(194,26,10,['#f0d890','#fff0c0','#fffbe8'])}else{glow(T.sun[0],T.sun[1],14,'#fff6d8',.3);ball(T.sun[0],T.sun[1],8,T.sc)}
const wallC=st===0?['#d8d0c0','#c8c0b0']:n?['#8a7040','#6a5430']:['#f0c840','#d8b030'];
const house=(x,w,h,i)=>{const y=100;R(x,y-h,w,h,wallC[0]);for(let yy=y-h;yy<y;yy+=5)P(x+((yy*7)%w),yy,wallC[1]);for(let k=0;k<8;k++)R(x-3+k*.5,y-h-k,w+6-k,1,k%2?'#8a4a2a':'#a85a32');for(let xx=x-3;xx<x+w+3;xx+=3)P(xx,y-h-1,'#6a3a1a');
R(x+3,y-h+5,5,7,n?'#ffd870':'#4a6a8a');R(x+3,y-h+5,1,7,'#5a2a1a');R(x+7,y-h+5,1,7,'#5a2a1a');R(x+w-9,y-14,7,14,'#5a2a1a');if(st>=1&&i%2===0){for(let k=0;k<6;k++)ball(x+w-2-k*2,y-h+2+k*1.5,1,['#c8306a','#ff5aa8'])}};
[[0,30,28],[32,26,24],[60,34,30],[96,28,26],[126,32,28],[160,26,24]].forEach(([x,w,h],i)=>house(x,w,h,i));
if(st>=2){const bx=192,by=100;R(bx,by-8,46,8,'#8a4a2a');for(let k=0;k<6;k++)R(bx-2+k,by-14-k,50-2*k,1,k%2?'#6a3a1a':'#8a4a2a');R(bx+2,by-8,42,2,'#c8302a');R(bx,by,46,3,'#6a3a1a');for(let k=0;k<5;k++)R(bx+2+k*10,by,2,14,'#5a2a1a')}else{R(190,100,50,3,'#8a8a80')}
R(0,100,W,4,'#a89880');for(let x=0;x<W;x+=6)P(x,101,'#8a7a64');
for(let y=104;y<H;y++)for(let x=0;x<W;x++)P(x,y,n?(bay(x,y)>.7?'#141a3a':'#1a2248'):(bay(x,y)>.7?'#5a8a8a':'#6a9a98'));tint(T)}
function hoianScene(st,t){bg('ha'+st,()=>hoianBg(st));const T=HA[st],n=T.night;if(!n)cloud(((t*2)%320)-50,16,.7,st===3?CP:CW);
for(let x=0;x<W;x+=3)P(x,106+((x*7)%40)+Math.sin(t*1.5+x)*.6|0,n?'#2a3462':'#9ac8c8');
fx.lan=[];if(st>=2){for(let i=0;i<12;i++){const x=8+i*19,y=60+(i%3)*4+Math.sin(t*1.2+i)*1.2,cols=['#e8302a','#ffd23f','#ff8a2a','#c83aa8','#2ac8a8','#4a90e2'],c=cols[(i+(fx['l'+i]||0))%cols.length],on=T.lit>=1||(T.lit>0&&i%2===0)||fx['o'+i];R(x,52,1,y-52-3,'#3a2a1a');R(x-2,y-4,5,1,'#3a2a1a');ell(x,y,3,3,on?c:'#8a6a5a');R(x-2,y+4,5,1,'#3a2a1a');P(x,y+5,'#e8302a');P(x,y+6,'#ffd23f');if(on){glow(x,y,8,c,.18);P(x-1,y-1,'#fff4d0');if(st>=3){g.globalAlpha=.35;R(x-1,110+(i%3)*4+Math.sin(t*2+i),3,6,c);g.globalAlpha=1}}fx.lan.push([x-4,y-5,8,12,i])}for(let x=0;x<W;x++)P(x,52+Math.sin(x*.3)*.5,'#3a2a1a')}
if(st>=2){const bx=((t*6)%300)-40,by=120;R(bx,by,24,3,'#6a3a1a');R(bx+2,by+3,20,1,'#4a2a10');R(bx+3,by-1,18,1,'#8a5a2a');R(bx+18,by-10,4,7,'#4a6a8a');R(bx+17,by-11,6,1,'#e8d890');R(bx+18,by-12,4,1,'#e8d890');line(bx+16,by-6,bx+8,by+6+Math.sin(t*3)*2,'#8a5a34');fx.boat=[bx-2,by-14,28,20]}
if(st>=3){fx.cand=(fx.cand||[]).filter(c=>t-c.t<40);for(let i=0;i<6;i++){const x=((t*4+i*47)%280)-20,y=128+(i%3)*6+Math.sin(t+i)*1;R(x-2,y,5,2,'#ff5aa8');P(x,y-1,'#ffd23f');glow(x,y-1,3,'#ffd870',.35)}for(const c of fx.cand){const x=c.x+(t-c.t)*5,y=c.y+Math.sin(t+c.x);R(x-2,y,5,2,'#ff8ab8');P(x,y-1,'#ffd23f');glow(x,y-1,3,'#ffd870',.4)}}
if(st<=3){for(let i=0;i<3;i++){const px=((t*7+i*80)%260)-10;person(px,100,['#e8505b','#4a90e2','#f4f4f4'][i],'#222',t,1)}}
if(n){g.globalAlpha=.3;for(let y=108;y<132;y+=2)R(194-8+Math.sin(t*2+y)*2,y,16,1,'#fff0c0');g.globalAlpha=1}tint(T)}
THEMES.push({name:'Phố cổ Hội An',draw:hoianScene,
stages:['Sáng: dãy nhà cổ ven sông, mái ngói nâu','Tường quét vàng, hoa giấy hồng leo cửa sổ','Chiều: giăng đèn lồng, chùa Cầu, thuyền chèo trên sông','Hoàng hôn: đèn lồng sáng dần, hoa đăng thả sông, bóng đèn dưới nước','Đêm rằm: trăng tròn, cả phố đèn lồng rực rỡ'],
tip:'Chạm: đèn lồng (đổi màu, bật đèn) · sông (thả hoa đăng) · thuyền (khua mái chèo).',
amb(st){noise(2.5,.018,500,0,true);if(st>=3&&Math.random()<.5)[392,440,523,587].forEach((f,i)=>tone(f,.8,.02,'triangle',i*.35))},
tap(x,y,t,st){const l=(fx.lan||[]).find(r=>inR(r,x,y));if(l){fx['l'+l[4]]=(fx['l'+l[4]]||0)+1;fx['o'+l[4]]=1;tone(1046,.4,.03,'triangle');return}if(st>=2&&inR(fx.boat,x,y)){noise(.5,.05,1200);return}if(y>106&&st>=3){fx.cand=fx.cand||[];fx.cand.push({x,y,t});tone(784,.5,.03,'sine',0,1046)}},
// hoành phi sơn son thếp vàng treo dưới mái
clock(st,t,s){const w=digW(s)+16,x=Math.round(120-w/2),y=6;R(x+6,y-6,1,6,'#3a2a1a');R(x+w-7,y-6,1,6,'#3a2a1a');panel(x,y,w,24,'#8a1a1a','#d8a838');R(x+2,y+2,w-4,1,'#a82a2a');R(x+2,y+21,w-4,1,'#6a1010');[[x+2,y+2],[x+w-4,y+2],[x+2,y+20],[x+w-4,y+20]].forEach(([a,b])=>R(a,b,2,2,'#d8a838'));
digits(s,x+8,y+5,2,(px,py)=>py<3?'#ffe890':'#e8b838',{sh:['#4a0a0a',1,1]});if(st>=3)glow(x+w/2,y+12,w/2+4,'#ffd870',.06)}});
// ---- giao tiếp với pomo.js ----
export { THEMES, ENDS, AU, tone, W, H };
export const use = c => { cv = c; G = g = c.getContext('2d'); };
export const resetFx = () => { fx = newFx(); };
export function frame(i, stage, t, dt, clock, prog) {
  ['rain', 'beacon', 'wind', 'dig'].forEach(k => fx[k] = Math.max(0, (fx[k] || 0) - dt));
  fx.leaves = fx.leaves.filter(l => { if (l.apple) { l.vy = (l.vy || 0) + .12; l.y = Math.min(l.ground, l.y + l.vy); if (l.y >= l.ground) l.life = (l.life || 60) - 1; return l.life === undefined || l.life > 0; } l.y += .6; l.x += Math.sin(t * 3 + l.x) * .4; return l.y < H; });
  const T = THEMES[i]; T.draw(stage, t, fx); if (clock != null) T.clock(stage, t, clock, prog);
}
export const tap = (i, x, y, t, stage) => THEMES[i].tap(x, y, t, stage);
export const amb = (i, stage) => THEMES[i].amb && THEMES[i].amb(stage);
// kéo thanh âm lượng Pomodoro trong Cài đặt: âm nền đang phát (mưa, gió…) đổi to nhỏ ngay
bus.on('vols', k => { if (k === 'pomo' && og) og.gain.value = Math.pow(volOf('pomo'), 1.5); });
