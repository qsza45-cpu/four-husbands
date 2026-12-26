const $=s=>document.querySelector(s),A = n => `img/${n}.webp`, SND = n => `snd/${n}.mp3`;
const have=n=>HAVE.img.includes(n),pic=(a,b)=>`<img src="${A(have(a)?a:b)}" alt="">`,wait=ms=>new Promise(r=>setTimeout(r,ms));
const st=$('#stage'),man=$('#man'),talk=$('#talk'),line=$('#line'),pickEl=$('#pick');let name='',found={},cur=null,shown=null,run=0;
const hint=(t,b,f)=>{const h=$('#hint');h.hidden=!t;h.textContent=t||'';if(b){const x=document.createElement('button');x.textContent=b;x.className='plate';x.onclick=f;h.append(x)}};
const shake=()=>{man.classList.remove('shake');void man.offsetWidth;man.classList.add('shake')};
// 인물 그림: 그림 속 한 점(x,y)을 화면의 한 점(tx,ty)에 맞춘다
let view=null;
function size(){const w=st.clientWidth,h=st.clientHeight;st.classList.toggle('wide',w/h>.95);if(view)cam(...view,true);fxSize()}
function cam(p,s=1,tx=.5,ty=.36,now){view=[p,s,tx,ty];const w=st.clientWidth,h=st.clientHeight,bw=Math.max(w,h*2/3)*(w/h>.95?Math.max(1,h*.78/w):1),W=w/h>.95?h*.8:bw,H=W*1.5;
  man.style.width=W+'px';man.style.height=H+'px';let x=tx*w-p[0]*W*s,y=ty*h-p[1]*H*s;if(w/h<=.95)x=Math.min(0,Math.max(w-W*s,x));y=Math.min(0,Math.max(h-H*s,y));
  man.classList.toggle('move',!now);man.style.transform=`translate(${x}px,${y}px) scale(${s})`;return[x+p[0]*W*s,y+p[1]*H*s]}
const spot=(k,p)=>{const m=man.getBoundingClientRect(),q=st.getBoundingClientRect();return[m.left-q.left+p[0]*m.width,m.top-q.top+p[1]*m.height]};
function bg(n,alt){const e=$('#bg');e.classList.remove('pan');e.classList.toggle('soft',!have(n)&&alt!='four');e.classList.toggle('group',!have(n)&&alt=='four');e.style.backgroundImage=have(n)||alt?`url(${A(have(n)?n:alt)})`:'radial-gradient(90% 70% at 62% 18%,#f6dcae,#a9835f 40%,#3a3448 78%,#141a33)'}
async function who(k,p,s,tx,ty,place){cur=k;const cut=have(place),im=man.querySelector('img');man.classList.toggle('cut',cut);im.src=A(cut?k+'_cut':k);im.alt=MEN[k].full;try{await im.decode()}catch(e){}cam(p||MEN[k].f,s,tx,ty,true);late=have(place);if(!late)man.classList.add('on')}
let late=false;
const cloth=k=>document.documentElement.style.setProperty('--cloth',`url(${A(k+'_velvet')})`);
// 말하기
const LOG=[];const rings=()=>$('#rings').innerHTML=ORDER.map(k=>`<i class="${found[k]?'on':''}" title="${MEN[k].n}의 반지"></i>`).join('');
let adv=null;
function S(w,t){const r=run;return new Promise(res=>{talk.hidden=false;pickEl.innerHTML='';$('#who').textContent=w?(MEN[w]?MEN[w].n:w):'';line.className=w?'':'n';t=w?`"${t}"`:t;let i=0,fin=false;line.textContent='';LOG.push([$('#who').textContent,t]);
  const end=()=>{fin=true;clearInterval(id);line.textContent=t;line.classList.add('done')},id=setInterval(()=>{if(r!=run)return clearInterval(id);line.textContent=t.slice(0,++i);if(i>=t.length)end()},26);
  adv=()=>{if(!fin)return end();adv=null;line.classList.remove('done');if(late){late=false;man.classList.add('on')}if(r==run)res()}})}
talk.addEventListener('click',e=>{if(adv)adv()});st.addEventListener('click',e=>{if(adv&&!e.target.closest('#talk,button,input'))adv()});
addEventListener('keydown',e=>{if((e.key==' '||e.key=='Enter')&&adv&&$('#log').hidden&&$('#paper').hidden&&$('#lore').hidden&&!e.target.closest('button,input')){e.preventDefault();adv()}});
function P(list,used=[]){return new Promise(res=>{talk.hidden=false;adv=null;line.classList.remove('done');pickEl.innerHTML='';list.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.style.animationDelay=i*.08+'s';if(used.includes(i))return;b.onclick=async e=>{e.stopPropagation();if(pickEl.classList.contains('done'))return;pickEl.classList.add('done');b.classList.add('go');LOG.push(['고른 말',t]);await wait(330);pickEl.classList.remove('done');pickEl.innerHTML='';res(i)};pickEl.append(b)})})}
async function ask(q,n){const used=[];for(let c=0;c<n;c++){$('#who').textContent='';line.className='n';line.textContent=c?'하나 더 해 보기로 했다.':'뭐라고 말을 걸까.';const i=await P(q.map(x=>x[0]),used);used.push(i);await q[i][1]()}}
function find(w,h,ls){return new Promise(res=>{adv=null;hint(h);$('#who').textContent=MEN[w].n;line.className='';line.textContent='"무슨 문제라도 있습니까?"';pickEl.innerHTML='';ls.forEach(([t,ok])=>{const s=document.createElement('button');s.className='w';s.textContent=t;const go=e=>{e.stopPropagation();if(ok===1){hint('');pickEl.innerHTML='';res()}else{s.classList.add('no');hint(ok)}};s.onclick=go;pickEl.append(s)})})}
// 반지 드러내기
function glint(x,y){const g=$('#glint');g.style.left=x+'px';g.style.top=y+'px';g.hidden=true;void g.offsetWidth;g.hidden=false;setTimeout(()=>g.hidden=true,1500)}
async function show(k,s=1.7){talk.hidden=true;pickEl.classList.remove('high');cam(MEN[k].r,s,.5,.42);await wait(1500);glint(...spot(k,MEN[k].r));await wait(1300);cam(mid(k),1.02,.5,.4);await wait(900)}
const mid=k=>[(MEN[k].f[0]+MEN[k].r[0])/2,(MEN[k].f[1]+MEN[k].r[1])/2];
function track(el,f){const m=e=>{const q=st.getBoundingClientRect();f(e.clientX-q.left,e.clientY-q.top,e)};el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);el._d=1;m(e)};el.onpointermove=m;el.onpointerup=el.onpointercancel=()=>el._d=0}
function frost(h){return new Promise(async res=>{const k=cur,c=$('#frost'),x=c.getContext('2d'),w=c.width=st.clientWidth,H=c.height=st.clientHeight;
  if(have('frost')){const im=new Image();im.src=A('frost');await im.decode();const s=Math.max(w/im.width,H/im.height);x.drawImage(im,(w-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s)}
  else{const g=x.createLinearGradient(0,0,w,H);g.addColorStop(0,'#e9f3fb');g.addColorStop(.5,'#c3d8ea');g.addColorStop(1,'#eef6fc');x.fillStyle=g;x.fillRect(0,0,w,H);const n=document.createElement('canvas');n.width=n.height=160;const y=n.getContext('2d'),d=y.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=Math.random()**3*150}y.putImageData(d,0,0);x.drawImage(n,0,0,w,H);x.globalAlpha=.7;x.fillStyle=x.createPattern(n,'repeat');x.fillRect(0,0,w,H);x.globalAlpha=1}
  c.style.opacity=1;c.hidden=false;talk.hidden=true;const [rx,ry]=cam(MEN[k].r,1.45,.5,.45,true);let last=null,done=false,moved=0;const rad=Math.max(30,Math.min(w,H)*.075);
  const end=async()=>{if(done)return;done=true;hint('');c.style.opacity=0;glint(...spot(k,MEN[k].r));await wait(1400);c.hidden=true;cam(mid(k),1.02,.5,.4);await wait(900);res()};
  track(c,(a,b)=>{if(!c._d){last=null;return}x.globalCompositeOperation='destination-out';x.lineCap='round';x.lineWidth=rad*2;x.shadowBlur=14;x.shadowColor='#000';x.beginPath();x.moveTo(...(last||[a-.1,b]));x.lineTo(a,b);x.stroke();if(last)moved+=Math.hypot(a-last[0],b-last[1]);last=[a,b];const p=spot(k,MEN[k].r),q=x.getImageData(p[0]-18,p[1]-18,36,36).data;let s=0;for(let i=3;i<q.length;i+=4)s+=q[i];if(s/(q.length/4)<50&&moved>Math.min(w,H)*.5)end()});
  hint(h);setTimeout(()=>{if(!done)hint(h,'소매로 한 번에 닦는다',end)},9000)})}
function candle(h){return new Promise(res=>{const k=cur,d=$('#dark');talk.hidden=true;cam(mid(k),1.05,.5,.46,true);const w=st.clientWidth,H=st.clientHeight,R=Math.min(w,H)*.2+30;let x=w*.72,y=H*.2,t0=0,done=false;d.hidden=false;d.style.opacity=1;
  const end=async()=>{if(done)return;done=true;hint('');const p=spot(k,MEN[k].r);d.style.setProperty('--x',p[0]+'px');d.style.setProperty('--y',p[1]+'px');glint(...p);await wait(1300);d.style.opacity=0;await wait(1200);d.hidden=true;res()};
  track(d,(a,b)=>{x=a;y=b});(function f(t){if(done)return;const p=spot(k,MEN[k].r);d.style.setProperty('--x',x+'px');d.style.setProperty('--y',y+'px');d.style.setProperty('--r',R*(1+.05*Math.sin(t/90)+.03*Math.sin(t/37))+'px');if(Math.hypot(x-p[0],y-p[1])<R*.42){t0=t0||t;if(t-t0>550)return end()}else t0=0;requestAnimationFrame(f)})(performance.now());
  hint(h);setTimeout(()=>{if(!done)hint(h,'그의 손을 바로 비춘다',end)},11000)})}
// 반지 모양으로 닫혔다 열리는 전환
async function iris(f){const e=$('#iris'),b=e.querySelector('b'),im=e.querySelector('img'),M=Math.hypot(innerWidth,innerHeight)*1.15;e.hidden=false;
  const go=(a,z,ms)=>new Promise(r=>{const t0=performance.now();(function s(t){let p=Math.min(1,Math.max(0,(t-t0)/ms));const q=p<.5?2*p*p:1-2*(1-p)**2,d=a+(z-a)*q;b.style.width=b.style.height=d+'px';b.style.margin=`${-d/2}px 0 0 ${-d/2}px`;const D=d*1.263;im.style.width=D+'px';im.style.margin=`${-D/2}px 0 0 ${-D/2}px`;im.style.transform=`rotate(${(1-d/M)*50}deg)`;p<1?requestAnimationFrame(s):r()})(t0)});
  await go(M,0,matchMedia('(prefers-reduced-motion:reduce)').matches?1:750);await f();await wait(120);await go(0,M,matchMedia('(prefers-reduced-motion:reduce)').matches?1:850);e.hidden=true}
const clear=()=>{late=false;pickEl.innerHTML='';pickEl.classList.remove('high','done');for(const s of['#cover','#book','#eyes','#end','#talk'])$(s).hidden=true;man.classList.remove('on');hint('');view=null};
// 떠다니는 빛
const fx=$('#fx'),fc=fx.getContext('2d');let ds=[],col='255,214,140';function fxSize(){fx.width=st.clientWidth;fx.height=st.clientHeight;ds=Array.from({length:Math.min(46,fx.width/16)},()=>[Math.random(),Math.random(),.6+Math.random()*1.5,Math.random()*6.3])}
let mood='dust';(function f(t){fc.clearRect(0,0,fx.width,fx.height);for(const d of ds){d[1]+=mood=='snow'?.0011*d[2]:-.0005*d[2];d[1]=(d[1]+1)%1;const x=d[0]*fx.width+Math.sin(t/1700+d[3])*14,y=d[1]*fx.height,a=.35+.35*Math.sin(t/700+d[3]);const g=fc.createRadialGradient(x,y,0,x,y,d[2]*3.2);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);fc.fillStyle=g;fc.fillRect(x-9,y-9,18,18)}requestAnimationFrame(f)})(0);
const air=(m,c)=>{mood=m;col=c};
// 눈만 보이는 네 줄
function eyes(txt,pick){const e=$('#eyes');e.hidden=false;e.className=pick?'pick':'';e.innerHTML=ORDER.map(k=>`<button class="eye" data-k="${k}" style="--y:-${MEN[k].eye}%;--yw:-${MEN[k].eyeW||MEN[k].eye}%"><div class="im"><img src="${A(k)}" alt="${MEN[k].full}"></div><div class="t"><b>${MEN[k].n}</b><span>${txt(k)}</span></div>${pick&&found[k]?`<img class="rg" src="${A('ring')}" alt="반지 찾음">`:''}</button>`).join('');return new Promise(r=>{e.onclick=q=>{const b=q.target.closest('.eye');if(pick&&b){e.onclick=null;r(b.dataset.k)}}})}
async function main(){run++;found={};LOG.length=0;rings();$('#hud').hidden=false;
  $('#lid').className='shut';await wait(1100);clear();cloth('four');bg('bedroom','');air('dust','255,230,180');await wait(250);$('#lid').className='half';await wait(800);$('#lid').className='shut';await wait(500);$('#lid').className='';
  await S('','낯선 천장은 아니다. 내 방이다. 그런데 왼손이 무겁다.');
  await S('','결혼반지다. 나는 결혼한 적이 없다.');
  await S('마르타','영주님! 어디까지 기억나세요?');
  await S('','어제 일을 말했다. 봄맞이 장을 보러 갔다고. 마르타가 국자를 떨어뜨렸다.');
  await S('마르타','그건…… 작년 봄이에요.');
  await S('마르타','결혼식은 열흘 전이었고요. 대장을 보시면 생각나실지도 몰라요.');
  await iris(async()=>{clear();const b=$('#book');b.hidden=false;const l=have('register');b.innerHTML=`<div><div class="leaf ${l?'pic':'plain'}" ${l?`style="background-image:url(${A('register')})"`:''}><label>영주<input maxlength="8" aria-label="내 이름" placeholder="내 이름" autocomplete="off" spellcheck="false"></label></div></div>`;const s=document.createElement('button');s.className='sign';s.textContent='내 글씨가 맞다';b.firstChild.append(s);b.firstChild.style.textAlign='center';hint('혼인 대장에 적힌 내 이름을 읽는다')});
  await new Promise(r=>{const i=$('#book input'),ok=()=>{name=i.value.trim()||'이름 없는 영주';i.blur();r()};$('#book .sign').onclick=ok;i.onkeydown=e=>{if(e.key=='Enter')ok()}});hint('');$('#book .sign').remove();
  await S('','내 이름은 멀쩡하다. 옆 칸은 불에 탔다.');
  await S('마르타','백 일 안에 남편분이 반지를 들고 나서지 않으면, 결혼도 이 집도 없던 일이 된대요.');
  await S('','남편이 누구냐고 물었다. 마르타는 국을 더 떠 주었다. 저택에 묵는 손님이 넷 있다고만 했다.');
  await iris(async()=>{clear();bg('breakfast','four');eyes(()=>'…….');hint('')});await wait(500);
  $('#eyes').querySelectorAll('span').forEach(s=>s.textContent='');hint('"내 남편이 누구예요?"');await wait(1500);
  for(const[i,k]of ORDER.entries()){$('#eyes').children[i].querySelector('span').textContent=`"${MEN[k].no}"`;await wait(1500)}
  hint('');await wait(500);const c=document.createElement('button');c.className='cat';c.innerHTML=(have('cat')?`<img src="${A('cat')}" alt="">`:'')+'<span class="plate">"여보!" 하고 고양이를 부른다</span>';$('#eyes').append(c);$('#eyes').classList.add('hush');await new Promise(r=>c.onclick=r);c.remove();$('#eyes').classList.remove('hush');
  $('#eyes').classList.add('turn');[...$('#eyes').children].forEach((e,i)=>e.querySelector('span').textContent=`"${MEN[ORDER[i]].yes}"`);await wait(3000);$('#eyes').classList.remove('turn');hint('고양이가 대답했다. "야옹."');await wait(2600);hint('');
  await S('','고양이 이름이 여보다. 내가 지었다는데 기억이 없다. 아무튼 넷 다 수상하다.');talk.hidden=true;
  while(ORDER.some(k=>!found[k])){const n=ORDER.filter(k=>found[k]).length;let k;
    const lab=q=>found[q]?'반지를 숨기고 있었다':({casper:'봄에도 장갑을 안 벗는다',lorenz:'안경줄이 유난히 길다',damian:'오늘따라 말이 없다',isaac:'자꾸 목을 만진다'}[q]);
    do{k=await eyes(lab,true)}while(found[k]);
    await iris(async()=>{clear();cloth(k);const m=MEN[k];bg(m.bg,k);air(k=='casper'?'snow':'dust',{casper:'235,244,255',lorenz:'255,214,140',damian:'255,190,120',isaac:'255,205,150'}[k]);pickEl.classList.toggle('high',k=='damian');await who(k,m.f,k=='damian'?(st.classList.contains('wide')?1.62:2.12):1.28,st.classList.contains('wide')?.4:.5,k=='damian'?.5:.36,m.bg)});
    found[k]=await PLAY[k]();rings();await iris(async()=>{clear();cloth('four')})}
  await iris(async()=>{clear();bg('x','four');air('dust','255,200,120')});
  await S('','저녁 식탁에 넷을 모두 불렀다. 그리고 내 왼손을 올려놓았다.');
  bg('dinner_night','four');if(have('dinner_night'))$('#bg').classList.add('pan');await S('','장갑이 벗겨지고, 안경줄이 나오고, 누가 기침을 하고, 목걸이가 딸려 나왔다. 똑같은 반지가 네 개.');
  await S('damian','야. 너도 있어?');await S('casper','……그쪽이야말로.');await S('lorenz','설명이 필요한 건 세 분입니다만.');await S('isaac','네 분이에요. 세는 건 제가 잘해요.');
  await S('','그래서 누가 내 남편이냐고 물었다.');
  await S('네 사람','아니오. 아닙니다. 아닌데? 대답 안 할게요.');
  await S('','고양이가 식탁에 올라와 반지 하나를 앞발로 굴렸다. 오늘 밤, 한 사람만 따로 불러내기로 했다.');
  let k;await iris(async()=>{clear();hint('온실로 불러낼 사람')});k=await eyes(q=>({casper:'벌써 외투를 챙긴다',lorenz:'시계를 보는 척한다',damian:'손을 번쩍 들고 있다',isaac:'조용히 웃는다'}[q]),true);
  await iris(async()=>{clear();cloth(k);bg('greenhouse',k);air('dust','255,226,160');await who(k,k=='damian'?MEN[k].f:mid(k),k=='damian'?1.35:1.02,.5,.4,'greenhouse')});await NIGHT[k]();
  await iris(async()=>{clear();await result(k)})}
async function result(k){const e=$('#end');e.hidden=false;e.innerHTML='';const W=1000,H=1500,c=document.createElement('canvas');c.width=W;c.height=H;e.append(c);const x=c.getContext('2d'),L=async n=>{const i=new Image();i.src=A(n);await i.decode();return i};
  try{await Promise.all(['500 30px "Pretendard Variable"','700 50px "Pretendard Variable"','600 60px Hahmlet','700 60px Hahmlet'].map(f=>document.fonts.load(f,'가나다'+name)))}catch(_){}
  let y0=135,wid=800;const N=have('notice');if(have('notice')){const i=await L('notice'),s=Math.max(W/i.width,H/i.height);x.drawImage(i,(W-i.width*s)/2,(H-i.height*s)/2,i.width*s,i.height*s)}
  else{x.fillStyle='#f0e4c6';x.fillRect(0,0,W,H);for(let i=0;i<9000;i++){x.fillStyle=`rgba(${Math.random()<.5?'120,84,40':'255,250,235'},${Math.random()*.1})`;x.fillRect(Math.random()*W,Math.random()*H,3,3)}const g=x.createRadialGradient(W/2,H/2,500,W/2,H/2,950);g.addColorStop(0,'rgba(120,80,30,0)');g.addColorStop(1,'rgba(110,70,25,.42)');x.fillStyle=g;x.fillRect(0,0,W,H);y0=135;wid=820}
  if(N){y0=246;wid=640}const px=(a,b)=>N?b:a;
  const T=(t,y,f,cl='#3a2614')=>{x.font=f;x.fillStyle=cl;x.textAlign='center';x.fillText(t,W/2,y)},wrap=(t,y,f,lh,cl)=>{x.font=f;let l='';for(const w of t.split(' ')){if(x.measureText(l+w).width>wid){T(l.trim(),y,f,cl);y+=lh;l=''}l+=w+' '}T(l.trim(),y,f,cl);return y+lh};
  let y=y0;T('종탑 신전 백 일 공시',y,`700 ${px(44,38)}px Hahmlet,serif`);y+=px(88,72);T(name,y,`600 ${px(72,62)}px Hahmlet,serif`,'#1d2550');y+=px(56,42);T('린덴하펜 영주의 남편을 찾습니다',y,`500 ${px(32,26)}px "Pretendard Variable",sans-serif`);y+=px(44,34);
  const p=await L(k),pw=N?320:640,ph=pw*1.02;x.save();x.translate(W/2,y+ph/2);x.rotate(-.025);x.shadowColor='rgba(50,25,5,.5)';x.shadowBlur=18;x.shadowOffsetY=6;x.fillStyle='#fbf5e6';x.fillRect(-pw/2-12,-ph/2-12,pw+24,ph+24);x.shadowColor='transparent';const sw=640,sx=Math.min(832-sw,Math.max(0,MEN[k].f[0]*832-sw/2));x.drawImage(p,sx,10,sw,sw*1.02,-pw/2,-ph/2,pw,ph);x.restore();y+=ph+px(84,58);
  T('가장 의심스러운 후보',y,`500 ${px(30,25)}px "Pretendard Variable",sans-serif`,'#7b1d22');y+=px(62,50);T(MEN[k].full,y,`700 ${px(54,46)}px Hahmlet,serif`);y+=px(58,42);y=wrap(found[k],y,`500 ${px(30,25)}px "Pretendard Variable",sans-serif`,px(46,35));y+=px(22,14);
  T('본인은 아니라고 함',y,`600 ${px(42,35)}px Hahmlet,serif`,'#7b1d22');y+=px(66,42);T('남은 날 99일',y,`700 ${px(34,28)}px "Pretendard Variable",sans-serif`);
  const add=(t,f,g)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(g)b.className='go';e.append(b);return b};
  if(CRACK_URL){const a=document.createElement('a');a.className='go';a.href=CRACK_URL;a.target='_blank';a.rel='noopener';a.textContent='남은 99일을 이어서 찾는다';e.append(a)}
  add('공시문을 그림으로 저장한다',()=>c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='백일공시.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/png'),!CRACK_URL);add('린덴하펜 신문을 읽는다',paper);add('인물과 세계관을 읽는다',()=>lore());add('다시 눈을 감는다',()=>{clear();$('#hud').hidden=true;$('#cover').hidden=false;cloth('four')})}
let pf=null;function paper(){const p=$('#paper');pf=document.activeElement;p.innerHTML=NEWS();if(have('newspaper')){p.classList.add('tex');p.style.backgroundImage=`url(${A('newspaper')})`}p.hidden=false;p.scrollTop=0;$('#fold').onclick=()=>{p.hidden=true;pf&&pf.focus()}}
addEventListener('keydown',e=>{if(e.key=='Escape'){if(!$('#paper').hidden)$('#fold').click();else if(!$('#lore').hidden)shutLore();else $('#log').hidden=true}});
$('#logb').onclick=e=>{e.stopPropagation();const g=$('#log');g.innerHTML='';for(const[w,t]of LOG){const p=document.createElement('p');if(w){const b=document.createElement('b');b.textContent=w;p.append(b)}p.append(t);g.append(p)}const b=document.createElement('button');b.className='plate';b.textContent='돌아간다';b.onclick=()=>g.hidden=true;g.append(b);g.hidden=false;g.scrollTop=1e6};
let lf=null;const shutLore=()=>{$('#lore').hidden=true;lf&&lf.focus()};
function lore(k='world'){const g=$('#lore');if(g.hidden)lf=document.activeElement;const ps=l=>l.map(t=>`<p>${t}</p>`).join(''),tabs=['world',...ORDER],nx=tabs[(tabs.indexOf(k)+1)%tabs.length],nm=t=>t=='world'?'세계관':MEN[t].n,fig=i=>`<figure class="sp"><img loading="lazy" src="${A('lore_'+k+(i+1))}" alt=""><figcaption>${PROFILE[k].pics[i]}</figcaption></figure>`,say=i=>`<div class="say"><p>"${PROFILE[k].say[i]}"</p></div>`;
  let h=`<nav>${tabs.map(t=>`<button data-t="${t}" aria-current="${t==k}">${nm(t)}</button>`).join('')}<button class="x">닫기</button></nav>`;const next=`<button class="plate nx" data-t="${nx}">${nx=='world'?'세계관으로 돌아간다':nm(nx)+' 이야기를 본다'}</button>`;
  if(k=='world')h+=`<div class="w">${WORLD.map(([t,im,p])=>`<section><div class="art ${im=='cat'?'yeobo':im}"><img src="${A(im)}" alt="">${im=='map'?PLACES():''}</div><div class="tx"><h2>${t}</h2>${ps(p)}</div></section>`).join('')}<div class="tx">${next}</div></div>`;
  else{const m=PROFILE[k],b=m.body.map(([t,p])=>`<h3>${t}</h3>${ps(p)}`);h+=`<div class="m"><div class="hero"><img src="${A(k)}" alt="${MEN[k].full}"></div><div class="in"><div class="nm"><h1>${MEN[k].full}</h1><p class="tag">${m.tag}</p><p class="ab">${m.age}세, ${m.job}. ${m.look}. 상징은 ${m.mark}.</p></div><div class="tx">${b[0]+b[1]+say(0)+b[2]+b[3]+fig(0)+say(1)+b[4]+fig(1)+b[5]+say(2)}<details><summary class="plate">접어 둔 속마음을 펼친다</summary><h3>잊어버린 1년, 그리고 속마음</h3>${ps(m.fold)}${fig(2)}</details>${next}</div></div></div>`}
  g.innerHTML=h;g.hidden=false;g.scrollTop=0;g.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>lore(b.dataset.t));g.querySelector('.x').onclick=shutLore}
$('#readlore').onclick=()=>lore();$('#loreb').onclick=e=>{e.stopPropagation();lore()};
$('#readpaper').onclick=paper;$('#open').onclick=()=>{if(bgm&&!off)bgm.play().catch(()=>{});main()};
let bgm=null,off=false;if(HAVE.bgm){bgm=new Audio(SND('bgm'));bgm.loop=true;bgm.volume=.35;const b=$('#snd');b.hidden=false;const l=()=>b.classList.toggle('off',bgm.paused);bgm.onplay=bgm.onpause=l;b.onclick=()=>{if(bgm.paused){off=false;bgm.play()}else{off=true;bgm.pause()}}}
addEventListener('resize',size);size();for(const k of ORDER)new Image().src=A(k);
