const $=s=>document.querySelector(s);
const KEY='ghinhanh_v1',TK='ghinhanh_theme',EK='ghinhanh_end';
let data=JSON.parse(localStorage.getItem(KEY)||'[]');
let tab='todo';
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
if(!localStorage.getItem('gn_ord')){data.sort((a,b)=>b.id-a.id);save();localStorage.setItem('gn_ord','1')}
const uid=()=>Date.now()*1000+Math.floor(Math.random()*1000);
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const btn=(cls,txt,label,fn)=>{const b=mk('button',cls);if(typeof txt==='string')b.textContent=txt;else b.append(txt);b.setAttribute('aria-label',label);b.onclick=fn;return b};
const star=on=>{
  const NS='http://www.w3.org/2000/svg',v=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');
  v.setAttribute('viewBox','0 0 24 24');v.setAttribute('width','21');v.setAttribute('height','21');
  p.setAttribute('d','M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z');
  p.setAttribute('fill',on?'currentColor':'none');p.setAttribute('stroke','currentColor');
  p.setAttribute('stroke-width','1.9');p.setAttribute('stroke-linejoin','round');
  v.append(p);return v;
};
const del=it=>{data=data.filter(x=>x!==it);save();render()};
const PH={todo:'Việc cần làm… rồi Enter',idea:'Ý tưởng… rồi Enter',habit:'Thói quen mới (vd: Đọc sách)… rồi Enter'};

function txt(it){
  const t=mk('div','txt',it.text);t.contentEditable='true';
  t.onblur=()=>{const v=t.textContent.trim();if(!v)data=data.filter(x=>x!==it);else it.text=v;save();render()};
  t.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();t.blur()}};
  return t;
}
function drag(h,li){
  h.onpointerdown=e=>{
    e.preventDefault();h.setPointerCapture(e.pointerId);li.classList.add('drag');
    const L=li.parentNode;
    h.onpointermove=ev=>{
      for(const t of L.children){
        if(t===li||!t._it)continue;
        const r=t.getBoundingClientRect();
        if(ev.clientY>r.top&&ev.clientY<r.bottom){L.insertBefore(li,ev.clientY<r.top+r.height/2?t:t.nextSibling);break}
      }
    };
    h.onpointerup=h.onpointercancel=()=>{
      h.onpointermove=h.onpointerup=h.onpointercancel=null;
      const ord=[...L.children].filter(x=>x._it).map(x=>x._it);
      const ix=ord.map(x=>data.indexOf(x)).sort((a,b)=>a-b);
      ord.forEach((x,k)=>data[ix[k]]=x);
      save();render();
    };
  };
}
function row(it){
  const li=mk('li',it.done?'done':'');li._it=it;
  const mid=mk('div','mid');mid.append(txt(it));
  const td=dk(Date.now());
  if(it.due){
    const late=it.due<td&&!it.done;
    mid.append(mk('small','due'+(late?' late':''),it.due===td?'Hôm nay':it.due===dk(Date.now()+864e5)?'Ngày mai':late?'Quá hạn':it.due));
  }
  const todo=tab==='todo'&&!it.done;
  if(!it.done){const g=mk('span','grip','⠿');drag(g,li);li.append(g)}
  li.append(btn('chk',it.done?'✓':'','Xong',()=>{it.done=!it.done;save();render()}),mid);
  if(todo)li.append(
    btn('ico'+(it.due?' on':''),'📅','Hạn chót',()=>{
      const t=dk(Date.now());
      if(!it.due||it.due<t)it.due=t;else if(it.due===t)it.due=dk(Date.now()+864e5);else delete it.due;
      save();render();
    }),
    btn('ico','⏳','Làm ngay',()=>focusOn(it)));
  li.append(
    btn('ico star'+(it.pin?' on':''),star(it.pin),'Đánh dấu sao',()=>{it.pin=!it.pin;save();render()}),
    btn('ico','⧉','Nhân bản',()=>{data.splice(data.indexOf(it)+1,0,{...it,id:uid(),done:false,pin:false});save();render()}),
    btn('ico','✕','Xóa',()=>del(it)));
  return li;
}

const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function habit(h){
  h.days=h.days||[];
  const li=mk('li','hab'),top=mk('div','top'),dots=mk('div','dots');
  top.append(txt(h),btn('ico','✕','Xóa',()=>del(h)));
  let n=0;
  for(let i=29;i>=0;i--){
    const k=dk(Date.now()-i*864e5),on=h.days.includes(k);if(on)n++;
    const b=mk('button','dot'+(on?' on':'')+(i===0?' today':''));b.setAttribute('aria-label',k);
    b.onclick=()=>{h.days=on?h.days.filter(x=>x!==k):[...h.days,k];save();render()};
    dots.append(b);
  }
  let s=0,i=h.days.includes(dk(Date.now()))?0:1;
  while(h.days.includes(dk(Date.now()-i*864e5))){s++;i++}
  li.append(top,dots,mk('small','meta',n+'/30 ngày · chuỗi '+s+' 🔥'));
  return li;
}

function render(){
  $('#lists').hidden=tab==='timer';$('#fab').hidden=tab==='timer';$('#timer').hidden=tab!=='timer';
  const cn=t=>data.filter(i=>i.tab===t&&(t!=='todo'||!i.done)).length;
  $('#hc').textContent=cn('todo')+' việc · '+cn('idea')+' ý tưởng · '+cn('habit')+' thói quen';
  if(tab==='timer'){loop();return}
  const items=data.filter(i=>i.tab===tab);
  $('#shn').textContent={todo:'Việc cần làm',idea:'Ý tưởng',habit:'Thói quen'}[tab];
  $('#shc').textContent=tab==='habit'?items.length:items.filter(i=>!i.done).length+'/'+items.length;
  const L=$('#list'),D=$('#doneList');L.innerHTML='';D.innerHTML='';
  if(tab==='habit'){
    if(!items.length)L.append(mk('p','empty','Thêm thói quen đầu tiên, ví dụ: Đọc sách 📖'));
    items.sort((a,b)=>b.id-a.id).forEach(i=>L.append(habit(i)));
    $('#doneBox').style.display='none';return;
  }
  const by=(a,b)=>!!b.pin-!!a.pin;
  const open=items.filter(i=>!i.done).sort(by),done=items.filter(i=>i.done).sort(by);
  if(!open.length)L.append(mk('p','empty',tab==='todo'?'Trống. Gõ việc đầu tiên đi ✍️':'Chưa có ý tưởng nào 💡'));
  open.forEach(i=>L.append(row(i)));
  done.forEach(i=>D.append(row(i)));
  $('#doneBox').style.display=done.length?'':'none';
  $('#doneSum').textContent='Đã xong ('+done.length+')';
}

function add(){
  const v=$('#inp').value.trim();if(!v)return;
  data.unshift({id:uid(),text:v,done:false,tab,days:[]});
  save();$('#inp').value='';render();
}
$('#inp').onkeydown=e=>{if(e.key==='Enter')add()};
$('#fab').onclick=()=>{scrollTo({top:0,behavior:'smooth'});$('#inp').focus()};
function setTab(t){
  tab=t;
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===t));
  if(PH[t])$('#inp').placeholder=PH[t];
  render();
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));

/* ---- Giao diện ---- */
const TH=['auto','light','dark','book'],TN={auto:'Tự động',light:'Sáng',dark:'Tối',book:'Sách'};
let th=localStorage.getItem(TK)||'auto';
function applyTheme(){
  const h=document.documentElement;
  if(th==='auto')h.removeAttribute('data-theme');else h.dataset.theme=th;
  $('#th').textContent='Giao diện: '+TN[th];
  document.querySelectorAll('meta[name=theme-color]').forEach(m=>{
    m.content=th==='auto'?(m.media.includes('dark')?'#111111':'#ffffff'):getComputedStyle(h).getPropertyValue('--bg').trim();
  });
}
$('#th').onclick=()=>{th=TH[(TH.indexOf(th)+1)%TH.length];localStorage.setItem(TK,th);applyTheme();draw()};

/* ---- Đồng hồ cát 25 phút ---- */
const cv=$('#cv'),cx=cv.getContext('2d'),TOT=25*60e3;
let end=+localStorage.getItem(EK)||0,raf=0,shakeOn=false,last=0;
const FK='gn_focus',AK='gn_ask';
let focus=localStorage.getItem(FK)||'';
if(end&&end<=Date.now()){if(focus)localStorage.setItem(AK,focus);end=0;localStorage.removeItem(EK)}
if(!end){focus='';localStorage.removeItem(FK)}
const GL=62,GM=280,GB=498,MW=128,NW=11;
/* nửa bề rộng bình: u = 0 ở cổ, 1 ở nắp. Bình trên phình sát nắp, bình dưới phình giữa rồi thu nhẹ */
const hw=(u,top)=>{
  const uw=top?.78:.5;
  if(u<uw)return NW+(MW-NW)*Math.pow(Math.sin(u/uw*Math.PI/2),.62);
  const k=(u-uw)/(1-uw);return MW*(1-(top?.07:.12)*k*k);
};
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function glass(){
  const N=44;cx.beginPath();
  for(let i=0;i<=N;i++){const y=GL+(GM-GL)*i/N;cx[i?'lineTo':'moveTo'](200-hw((GM-y)/(GM-GL),1),y)}
  for(let i=1;i<=N;i++){const y=GM+(GB-GM)*i/N;cx.lineTo(200-hw((y-GM)/(GB-GM),0),y)}
  for(let i=N;i>=0;i--){const y=GM+(GB-GM)*i/N;cx.lineTo(200+hw((y-GM)/(GB-GM),0),y)}
  for(let i=N-1;i>=0;i--){const y=GL+(GM-GL)*i/N;cx.lineTo(200+hw((GM-y)/(GM-GL),1),y)}
  cx.closePath();
}
function rr(x,y,w,h,r){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,r);else cx.rect(x,y,w,h)}
function cap(y,col){
  const g=cx.createLinearGradient(0,y,0,y+34);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,.28)');
  rr(60,y,280,34,17);cx.fillStyle=col;cx.fill();cx.fillStyle=g;cx.fill();
  rr(76,y+6,248,8,4);cx.fillStyle='rgba(255,255,255,.2)';cx.fill();
}
function heartPath(){
  cx.beginPath();cx.moveTo(0,.42);cx.bezierCurveTo(-.62,.02,-.5,-.5,0,-.2);cx.bezierCurveTo(.5,-.5,.62,.02,0,.42);cx.closePath();
}
function heart(x,y,S){
  cx.save();cx.translate(x,y);cx.scale(S,S);
  const g=cx.createLinearGradient(0,-.35,0,.42);g.addColorStop(0,'#f7907d');g.addColorStop(1,'#e0534b');
  heartPath();cx.fillStyle=g;cx.fill();
  cx.save();heartPath();cx.clip();cx.fillStyle='rgba(255,255,255,.28)';
  cx.beginPath();cx.ellipse(-.2,-.1,.13,.07,-.5,0,7);cx.fill();
  cx.beginPath();cx.ellipse(.17,.1,.09,.05,.4,0,7);cx.fill();cx.restore();
  cx.restore();
}
function leaf(x,y,t,ang,L,col){
  if(t<=0)return;L*=t;const w=L*.3;
  cx.save();cx.translate(x,y);cx.rotate(ang);
  cx.beginPath();cx.moveTo(0,0);cx.bezierCurveTo(w,-L*.2,w*.9,-L*.72,0,-L);cx.bezierCurveTo(-w*.9,-L*.72,-w,-L*.2,0,0);
  cx.fillStyle=col;cx.fill();
  cx.beginPath();cx.moveTo(0,-L*.08);cx.lineTo(0,-L*.8);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=1.6;cx.stroke();
  cx.restore();
}
/* hạt cát cố định (không nhấp nháy giữa các khung hình) */
const SPK=Array.from({length:170},(_,i)=>{const r=(n)=>{const v=Math.sin(i*127.1+n*311.7)*43758.5453;return v-Math.floor(v)};return[60+r(1)*280,GL+r(2)*(GB-GL),.8+r(3)*1.4]});
function draw(){
  const now=Date.now(),p=end?Math.min(1,(now-(end-TOT))/TOT):0,run=end&&p<1;
  const fg=getComputedStyle(document.body).color,sand=cssv('--sand'),capc=cssv('--cap');
  cx.clearRect(0,0,400,560);
  /* kính */
  glass();cx.globalAlpha=.07;cx.fillStyle=fg;cx.fill();cx.globalAlpha=1;
  cx.save();glass();cx.clip();
  const yt=150+130*p,sy=x=>Math.min(GM+2,yt+16*(1-Math.min(1,Math.pow((x-200)/125,2))));
  const h=92*p,Wm=70+62*p,base=12*Math.min(1,p*15);
  const my=x=>GB-base-h*Math.max(0,1-Math.pow((x-200)/Wm,2));
  /* cát trên + dưới */
  const sg=cx.createLinearGradient(0,GL,0,GB);sg.addColorStop(0,sand);sg.addColorStop(1,sand);
  cx.fillStyle=sg;
  cx.beginPath();cx.moveTo(60,GM+2);for(let x=60;x<=340;x+=8)cx.lineTo(x,sy(x));cx.lineTo(340,GM+2);cx.closePath();cx.fill();
  cx.beginPath();cx.moveTo(60,GB);for(let x=60;x<=340;x+=6)cx.lineTo(x,my(x));cx.lineTo(340,GB);cx.closePath();cx.fill();
  /* mép cát + hạt li ti */
  cx.strokeStyle='rgba(150,120,60,.35)';cx.lineWidth=1.6;
  cx.beginPath();for(let x=60;x<=340;x+=8)cx[x>60?'lineTo':'moveTo'](x,sy(x));cx.stroke();
  if(p>0){cx.beginPath();for(let x=60;x<=340;x+=6)cx[x>60?'lineTo':'moveTo'](x,my(x));cx.stroke()}
  cx.fillStyle='rgba(150,120,60,.5)';
  for(const[x,y,r]of SPK){if((y>sy(x)+6&&y<GM)||(y>my(x)+6&&y>GM)){cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}}
  /* dòng cát rơi */
  const bt=my(200);
  if(run&&bt-GM>16){cx.fillStyle=sand;cx.fillRect(198,GM-4,4,bt-GM+4);cx.fillStyle='rgba(150,120,60,.5)';
    for(let k=0;k<9;k++){const y=GM+((now*.16+k*(bt-GM)/9)%(bt-GM));cx.beginPath();cx.arc(200+Math.sin(k*2.3)*2.5,y,1.8,0,7);cx.fill()}}
  /* trái tim nằm trên mặt cát, nhỏ dần khi cát chảy */
  if(p<.97){const S=124*(1-.78*p);heart(200,yt+16-S*.2,S)}
  /* mầm cây lớn dần */
  if(p>0){
    const st=bt-44*p,g=t=>Math.max(0,Math.min(1,t));
    cx.strokeStyle='#6aa354';cx.lineWidth=4.5;cx.lineCap='round';cx.beginPath();cx.moveTo(200,bt+2);cx.lineTo(200,st);cx.stroke();
    leaf(200,st+10,g((p-.30)*3),-.95,58,'#5fa24a');
    leaf(200,st+10,g((p-.45)*3),.95,58,'#5fa24a');
    leaf(200,st+4,g((p-.12)*3),0,72,'#7fbf63');
  }
  /* ánh sáng trên kính */
  cx.strokeStyle='rgba(255,255,255,.5)';cx.lineWidth=7;cx.lineCap='round';
  cx.beginPath();for(let i=0;i<=20;i++){const u=.42+.4*i/20,y=GL+(GM-GL)*(1-u);cx[i?'lineTo':'moveTo'](200-hw(u,1)+16,y)}cx.stroke();
  cx.beginPath();for(let i=0;i<=20;i++){const u=.25+.5*i/20,y=GM+(GB-GM)*u;cx[i?'lineTo':'moveTo'](200-hw(u,0)+16,y)}cx.stroke();
  cx.restore();
  /* viền kính vẽ hai nét lệch nhau cho giống nét bút */
  cx.lineJoin='round';cx.strokeStyle=fg;
  glass();cx.lineWidth=3;cx.globalAlpha=.4;cx.stroke();
  cx.save();cx.translate(1.5,-1);glass();cx.lineWidth=1.5;cx.globalAlpha=.22;cx.stroke();cx.restore();
  cx.globalAlpha=1;
  cap(30,capc);cap(GB-4,capc);
  const left=end?Math.max(0,end-now):TOT,sc=Math.ceil(left/1e3);
  $('#tm').textContent=String(Math.floor(sc/60)).padStart(2,'0')+':'+String(sc%60).padStart(2,'0');
  $('#go').textContent=end?'Dừng':'Bắt đầu 25 phút';
}
function loop(){ui();cancelAnimationFrame(raf);const f=()=>{draw();if(end&&tab==='timer')raf=requestAnimationFrame(f)};f()}
function start(){end=Date.now()+TOT;localStorage.setItem(EK,end);loop()}
function stop(){end=0;focus='';localStorage.removeItem(EK);localStorage.removeItem(FK);ui();draw()}
function finish(){
  const f=fItem();stop();if(f){localStorage.setItem(AK,f.id);ui()}
  try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();o.stop(a.currentTime+.6)}catch{}
  if('Notification' in window&&Notification.permission==='granted')
    navigator.serviceWorker.ready.then(r=>r.showNotification('Hết 25 phút ⏳',{body:f?'Xong việc “'+f.text+'” chưa? Mở app để đánh dấu.':'Nghỉ chút nhé!',icon:'icons/icon-192.png'})).catch(()=>{});
}
setInterval(()=>{if(end&&Date.now()>=end)finish()},500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&end&&Date.now()>=end)finish();else if(tab==='timer')loop()});
async function enableShake(){
  if(shakeOn)return;
  try{
    if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')return;
    addEventListener('devicemotion',e=>{
      const a=e.accelerationIncludingGravity;if(!a)return;
      if(Math.abs(Math.hypot(a.x,a.y,a.z)-9.8)>18&&Date.now()-last>1500&&!end&&tab==='timer'){last=Date.now();start()}
    });
    shakeOn=true;
  }catch{}
}
$('#go').onclick=()=>{
  if(end){stop();return}
  focus='';localStorage.removeItem(FK);start();enableShake();
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
};

function fItem(){return data.find(i=>String(i.id)===focus)}
function ui(){
  const f=fItem(),a=data.find(i=>String(i.id)===localStorage.getItem(AK));
  if(!a)localStorage.removeItem(AK);
  $('#ft').textContent=f&&end?'🎯 '+f.text:'';
  $('#ask').hidden=!a;
  if(a)$('#at').textContent='Xong “'+a.text+'” chưa?';
}
function focusOn(it){
  localStorage.removeItem(AK);setTab('timer');
  focus=String(it.id);localStorage.setItem(FK,focus);
  start();enableShake();
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
}
$('#yes').onclick=()=>{const a=data.find(i=>String(i.id)===localStorage.getItem(AK));if(a){a.done=true;save()}localStorage.removeItem(AK);ui()};
$('#no').onclick=()=>{localStorage.removeItem(AK);ui()};

/* ---- Sao lưu ---- */
$('#exp').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='ghinhanh-'+new Date().toISOString().slice(0,10)+'.json';a.click();
};
$('#imp').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d))throw 0;data=d;save();render()}catch{alert('File không hợp lệ')}};
  r.readAsText(f);
};

if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
applyTheme();render();
