/* ===== 결산 · 톺아보기 · 간직하기 =====
   문답이 끝난 뒤 홈의 "우리의 결산 보기"로 열려요. (미리 보기: 주소 끝에 #recap)
   · 이 파일은 2인용과 공개용이 똑같이 써요. 고치면 두 곳에 같이 넣어 주세요.
   · 읽기만 해요. 서버에 저장하는 것은 없고, 책갈피는 이 기기(localStorage)에만 남아요.
   · 색은 문답의 배경색·메인색·종이(gPalNow)와 두 사람의 프로필색에서만 가져와요.
   · 질문이 며칠이든(30일이 아니어도) 그 길이에 맞춰요.
   · 새 분위기를 더하려면 KINDS에 한 줄, 새 티켓을 더하려면 CARDS에 한 칸을 더하면 돼요. */
(function(){
"use strict";
const num=n=>Number(n||0).toLocaleString("ko-KR");
const F='"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

/* ---------- 1. 계산 (화면과 상관없이 숫자만) ---------- */
const JOSA=/(에게서|에서는|이랑은|으로는|한테는|이라고|에서|에게|한테|까지|부터|처럼|보다|이랑|으로|라고|이야|이고|하고|에는|에도|은|는|이|가|을|를|에|의|도|만|로|와|과|랑|야|요)$/;
const KEEP=new Set(["고양이","떡볶이","어린이","목걸이","귀걸이","종이","놀이","바다","노을","가을","마을","겨울","휴가","평가","고구마"]);
const VERB=/(했어요|했어|했다|했네|했지|했는데|하면서|하자|할래|할까|해요|해서|하는|하려고|하러)$/,jong=c=>c?(c.charCodeAt(0)-0xAC00)%28:0;
const STOP=new Set("그리고 그래서 근데 그런데 그러면 그럼 그냥 그거 그건 그게 이거 이건 이게 저거 저건 진짜 정말 너무 완전 아주 조금 많이 제일 가장 오늘 내일 어제 지금 이제 아직 벌써 이미 다시 계속 우리 너는 나는 나도 너도 내가 네가 니가 나랑 너랑 나의 너의 저는 제가 무슨 어떤 어떻게 이렇게 그렇게 저렇게 왜냐 때문 정도 같은 같이 같아 같다 같은데 있는 있어 있다 있을 있고 있지 없어 없는 없다 없이 하는 하고 해서 했어 했는데 하면 할까 하지 하자 해야 한다 할게 되는 돼서 되면 된다 아니 아니야 아냐 맞아 응응 그치 그래 그래도 하지만 여기 거기 저기 이런 그런 저런 모든 아무 다른 하나 뭐야 뭔가 무엇 언제 어디 누구 것도 거야 거지 건데 거의 사실 역시 혹시 만약 일단 바로 항상 매일 때는 때도 좋은 좋을 싶어 싶은 싶다 않아 않은 않을 않고 못해 생각 그때 이번 다음 먹고 보고 가고 오고 말고 우와 오오".split(" "));
function words(t){const out=[];for(let w of String(t||"").replace(/https?:\/\/\S+/g," ").split(/[^가-힣A-Za-z]+/)){
  if(w.length<2)continue;if(/^[A-Za-z]+$/.test(w)){w=w.toLowerCase();if(w.length<3)continue}
  else{w=w.replace(VERB,"");const m=JOSA.exec(w),s=!m||KEEP.has(w)||(/^[이은을과]$/.test(m[0])&&!jong(w.slice(-2,-1)))||(/^[가는를와랑]$/.test(m[0])&&jong(w.slice(-2,-1)))?w:w.slice(0,-m[0].length);if(s.length>=2)w=s;else if(w.length-s.length>=2)continue;
    /* '봤어·먹었다·볼까·갈래' 같은 풀이말은 빼요 */
    if(w.length<2||(w!=="빨래"&&(/[까래]$/.test(w)&&jong(w.slice(-2,-1))===8||/[어다네지]$/.test(w)&&jong(w.slice(-2,-1))===20)))continue}
  if(!STOP.has(w))out.push(w)}return out}
const count=(t,re)=>(String(t||"").match(re)||[]).length;
const median=a=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};

/* d = {last, Q, me, p, answers, late, rush, chats[1..last], stamps, says, linked, names} */
function calc(d){
  const ids=[d.me,...(d.p?[d.p]:[])],N=d.last,by=f=>Object.fromEntries(ids.map(i=>[i,f(i)]));
  const A=(i,n)=>String((d.answers[i]||{})[n]||"").trim();
  const s={last:N,ids,solo:!d.p};
  s.done=[];for(let n=1;n<=N;n++)s.done.push(ids.every(i=>A(i,n)));
  s.both=s.done.filter(Boolean).length;
  let run=0;s.streak={n:0,a:0,b:0};s.done.forEach((v,i)=>{run=v?run+1:0;if(run>s.streak.n)s.streak={n:run,a:i-run+2,b:i+1}});
  s.chars=by(i=>{let c=0;for(let n=1;n<=N;n++)c+=[...A(i,n)].length;return c});
  s.ans=by(i=>{let c=0;for(let n=1;n<=N;n++)if(A(i,n))c++;return c});
  s.charSum=ids.reduce((c,i)=>c+s.chars[i],0);
  s.long=s.short=null;for(const i of ids)for(let n=1;n<=N;n++){const t=A(i,n),l=[...t].length;if(!l)continue;
    if(!s.long||l>s.long.l)s.long={i,n,l};if(!s.short||l<s.short.l)s.short={i,n,l,t}}
  const inDays=o=>Object.keys(o||{}).filter(n=>+n>=1&&+n<=N).length;
  s.rush=ids.reduce((c,i)=>c+inDays(d.rush[i]),0);s.late=ids.reduce((c,i)=>c+inDays(d.late[i]),0);
  /* 통한 날: 두 답변에 같은 낱말이 든 날 (질문에 이미 있던 말은 빼요) */
  s.same=[];if(d.p)for(let n=1;n<=N;n++){const q=String(d.Q[n-1]||""),b=new Set(words(A(d.p,n)));
    const w=[...new Set(words(A(d.me,n)))].filter(x=>b.has(x)&&!q.includes(x)).sort((x,y)=>y.length-x.length)[0];if(w)s.same.push({n,w})}
  /* 대화 */
  s.day=[];s.hour=Array(24).fill(0);s.msg=by(()=>0);s.first=by(()=>0);s.call=by(()=>0);s.dice=0;s.best=null;s.gift=0;s.sg=by(()=>0);s.sgN=0;s.kk=0;s.msgChars=0;
  const gaps=[],freq=new Map();
  for(let n=1;n<=N;n++){let c=0,f=false,pv=null;
    for(const m of d.chats[n]||[]){if(!m||!(m.uid in s.msg))continue;
      if(m.gift){if(m.sg){s.sgN++;if(m.from in s.sg)s.sg[m.from]++}else s.gift++;continue}
      if(m.dice){s.dice++;if(!s.best||m.v/m.dice>s.best.v/s.best.d||(m.v/m.dice===s.best.v/s.best.d&&m.dice>s.best.d))s.best={v:m.v,d:m.dice};continue}
      if(m.cmd||(!m.text&&!m.emote))continue;
      c++;s.msg[m.uid]++;if(!f){f=true;s.first[m.uid]++}
      if(m.ts){s.hour[new Date(m.ts).getHours()]++;if(pv&&pv.uid!==m.uid&&m.ts>=pv.ts&&m.ts-pv.ts<=18e5)gaps.push((m.ts-pv.ts)/1000);pv=m}
      const t=String(m.text||"");s.msgChars+=[...t].length;s.kk+=count(t,/ㅋ/g);
      const o=ids.find(i=>i!==m.uid),nm=o&&d.names[o];if(nm&&[...nm].length>=2)s.call[m.uid]+=t.split(nm).length-1;
      for(const w of new Set(words(t)))freq.set(w,(freq.get(w)||0)+1)}
    s.day.push(c)}
  s.chat=s.day.reduce((a,b)=>a+b,0);s.peak=s.chat?s.day.indexOf(Math.max(...s.day))+1:0;
  s.ph=s.chat?s.hour.indexOf(Math.max(...s.hour)):-1;s.reply=gaps.length>=5?Math.round(median(gaps)):0;
  s.callSum=ids.reduce((c,i)=>c+s.call[i],0);
  s.words=[...freq].filter(x=>x[1]>=3).sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length).slice(0,7).map(x=>({w:x[0],c:x[1]}));
  /* 모은 것 */
  const st=d.stamps.filter(x=>x.day>=1&&x.day<=N&&x.uid in s.msg);s.stamp=st.length;s.stampBy=by(i=>st.filter(x=>x.uid===i).length);
  s.say=d.says.length;s.sayBy=by(i=>d.says.filter(x=>x.uid===i).length);s.linked=d.linked||0;
  s.title=title(s);return s}

const PART=h=>h===0?"자정":h===12?"낮 12시":h<6?"새벽 "+h+"시":h<12?"아침 "+h+"시":h<18?"오후 "+(h-12)+"시":h<21?"저녁 "+(h-12)+"시":"밤 "+(h-12)+"시";
const span=x=>x<60?Math.max(1,Math.round(x))+"초":x<3600?Math.floor(x/60)+"분"+(Math.round(x%60)?" "+Math.round(x%60)+"초":""):Math.floor(x/3600)+"시간";
/* 칭호: 위에서부터 처음 맞는 것 하나. [두 줄 이름, 이유] */
function title(s){
  const share=(a,b)=>{let c=0;for(let h=a;h!==b;h=(h+1)%24)c+=s.hour[h];return s.chat?c/s.chat:0},pc=x=>Math.round(x*100)+"%";
  if(s.solo)return{a:"꾸준히 써 온",b:"한 사람",why:s.both+"일 동안 답변을 남겼어요."};
  if(s.last>=7&&s.both===s.last)return{a:"하루도 안 빠진",b:"개근 짝꿍",why:s.last+"일 내내 둘 다 답했어요."};
  if(s.same.length>=5&&s.same.length/s.both>=.4)return{a:"말하지 않아도",b:"통하는 사이",why:s.same.length+"일이나 같은 낱말로 답했어요."};
  if(s.stamp>=10&&s.stamp>=s.last)return{a:"못 말리는",b:"우표 수집가들",why:"함께 붙인 우표가 "+s.stamp+"장이에요."};
  if(s.dice>=20&&s.dice>=s.last*2)return{a:"주사위에",b:"진심인 두 사람",why:"주사위를 "+s.dice+"번이나 굴렸어요."};
  if(s.chat>=100&&share(21,4)>=.4)return{a:"밤새 떠드는",b:"수다 단짝",why:"대화의 "+pc(share(21,4))+"가 밤 9시와 새벽 4시 사이에 오갔어요."};
  if(s.chat>=100&&share(5,11)>=.35)return{a:"아침을 함께",b:"여는 사이",why:"대화의 "+pc(share(5,11))+"가 아침에 오갔어요."};
  if(s.callSum>=20&&s.callSum>=s.last*3)return{a:"이름만 불러도",b:"좋은 사이",why:"서로의 이름을 "+s.callSum+"번 불렀어요."};
  if(s.chat>=100&&s.kk/s.chat>=1)return{a:"웃음이 많은",b:"두 사람",why:"말 한 번에 ㅋ을 평균 "+(s.kk/s.chat).toFixed(1)+"개 쳤어요."};
  if(s.reply&&s.reply<45)return{a:"칼답이 오가는",b:"환상의 콤비",why:"답장까지 보통 "+span(s.reply)+"밖에 안 걸렸어요."};
  if(s.both&&s.charSum/(s.ans[s.ids[0]]+s.ans[s.ids[1]])>=120)return{a:"긴 편지를",b:"나눈 사이",why:"답변 하나에 평균 "+Math.round(s.charSum/(s.ans[s.ids[0]]+s.ans[s.ids[1]]))+"자를 썼어요."};
  if(s.chat>=100&&s.chat/s.last>=50)return{a:"대화가 끊이지",b:"않는 사이",why:"하루에 평균 "+Math.round(s.chat/s.last)+"번 이야기했어요."};
  return{a:"나란히 걸은",b:"두 사람",why:s.last+"일의 질문을 함께 지나왔어요."}}
if(typeof module!=="undefined"&&module.exports){module.exports={calc,words,title,span,PART};return}

/* ---------- 2. 문답 정보 · 색 ---------- */
const KINDS={
  xmas:{test:()=>/크리스마스|christmas/i.test((cfg&&cfg.title||"")+" "+(cfg&&cfg.sub||""))||(typeof XQ!=="undefined"&&Q.length&&Q[0]===XQ[0]),stamp:"MERRY CHRISTMAS",sheet:n=>n+"일 결산서",keep:"사라지기 전에",art:ground=>xmasArt(ground)},
  plain:{test:()=>true,stamp:"OUR DIARY",sheet:n=>n+"일 결산서",keep:"두고두고",art:null}};
const kind=()=>Object.values(KINDS).find(k=>k.test());
const lastDay=()=>Math.max(0,Math.min(today,Q.length));
const ended=()=>!!RID&&!PREVIEW&&Q.length>0&&(today>Q.length||(typeof CLOSED!=="undefined"&&CLOSED&&today>=1));
const usable=()=>!!RID&&!PREVIEW&&gAnsOk&&gMemOk&&lastDay()>=1;
const far=(a,b)=>{const x=gRGB(a),y=gRGB(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
function theme(){const C=gPalNow(),p=partner(),pc={};
  const col=id=>gInk(String((members[id]||{}).color||C.main).slice(0,7),C,C.dk);
  pc[me]=col(me);if(p){pc[p]=col(p);if(far(pc[p],pc[me])<70)pc[p]=gMixHex(pc[p],C.text,.55)}
  /* 메인색으로 채운 티켓: 배경과 너무 비슷하면 어두운 종이로 대신해요 */
  const fill=gCR(C.main,C.bg)>=1.35?C.main:C.paperd,fon=gOn(fill);
  const night=gCR(C.bg,"#000000")<2.4?gMixHex(C.bg,"#ffffff",.13):gDark(C.bg,.58);
  return{...C,pc,fill,fon,night,non:gOn(night),btn:C.main,bon:gOn(C.main)}}
const nm=(id,hide)=>hide?(id===me?"나":"짝꿍"):realName(id);
const order=()=>{const p=partner();return p?[p,me]:[me]};
const both=hide=>hide?"우리 둘의 기록":order().map(realName).join(" & ");
const period=()=>gDate(1).slice(0,10)+" – "+gDate(lastDay()).slice(lastDay()>1&&gDate(1).slice(0,4)===gDate(lastDay()).slice(0,4)?5:0,10);
const e8=()=>gDate(lastDay()).slice(0,10).replace(/\./g,"");

let D=null;/* {rid,last,s,chats} · 문답을 열어 둔 동안만 기억해요 */
async function load(){const rid=RID,last=lastDay();if(D&&D.rid===rid&&D.last===last&&Date.now()-D.at<6e5)return D;
  const chats=[];for(let a=1;a<=last;a+=10)await Promise.all(Array.from({length:Math.min(10,last-a+1)},async(_,k)=>{const n=a+k,sn=await db.collection(P("chats/d"+n+"/messages")).orderBy("ts").get();chats[n]=gMsgs(sn.docs)}));
  if(RID!==rid)throw new Error("다른 문답으로 옮겨 갔어요");
  const p=partner(),lk=new Set();for(const x of says)for(const id of sLkOf(x.uid,x.id))if(says.some(y=>y.id===id&&y.uid!==x.uid))lk.add([x.id,id].sort().join("|"));
  const s=calc({last,Q,me,p,answers,late:alate,rush:arush,chats,stamps,says,linked:lk.size,names:Object.fromEntries(Object.keys(members).map(i=>[i,realName(i)]))});
  return D={rid,last,s,chats,at:Date.now()}}

/* ---------- 3. 그림 ---------- */
/* 크리스마스 표지: 눈 내리는 밤 두 집과 트리. ground = 아래 눈밭 색(종이색에 이어지게) */
function xmasArt(ground){const house=(x,c,r)=>'<g transform="translate('+x+' 140)"><path d="M44-34h11v22H44z" fill="'+r+'"/><path d="M0 0h72v50H0z" fill="'+c+'"/><path d="M48 0h24v50H48z" opacity=".14"/><path d="M-10 4Q-6-4 0-6L36-34 72-6Q80-4 82 4 70 9 60 3 48 10 36 3 22 10 12 3 0 9-10 4z" fill="#fff"/><path d="M12 16h18v18H12z" fill="#ffdf94"/><path d="M21 16v18M12 25h18" stroke="'+r+'" stroke-width="2"/><path d="M42 18h16v32H42z" fill="'+r+'"/><circle cx="50" cy="26" r="4" fill="#c8352b"/></g>';
  let fl="";for(let i=0;i<60;i++)fl+='<circle cx="'+(i*73+11)%348+'" cy="'+((i*47)%300-126)+'" r="'+(1.1+i%3*.6).toFixed(1)+'" fill="#fff" opacity="'+(.5+i%4*.13).toFixed(2)+'"/>';
  const L=[[174,66,"#ffd98a"],[160,92,"#f0594a"],[186,98,"#ffd98a"],[150,122,"#ffd98a"],[174,124,"#8fd0c0"],[200,128,"#f0594a"],[138,152,"#f0594a"],[162,154,"#ffd98a"],[188,156,"#ffd98a"],[212,158,"#8fd0c0"]].map(l=>'<circle cx="'+l[0]+'" cy="'+l[1]+'" class="lt" r="4.5" fill="'+l[2]+'"/>').join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1044" height="1080" viewBox="0 -130 348 360" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="rcsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12283f"/><stop offset="1" stop-color="#3f6a80"/></linearGradient></defs><path d="M0-130h348v366H0z" fill="url(#rcsk)"/><path d="M298 6a19 19 0 1 0 12 26 16 16 0 0 1-12-26z" fill="#f6ead0"/><path d="M0 158Q60 108 130 146T260 134T348 150V236H0z" fill="#5b8597"/><path d="M0 182Q90 150 180 176T348 172V236H0z" fill="#c9dbe0"/>'+house(34,"#a8443a","#5e2523")+house(244,"#dcb98a","#4c4038")+'<path d="M166 172h16v20h-16z" fill="#5a3a2a"/><path d="M174 46L206 96H192L222 136H206L234 176H114L142 136H126L156 96H142z" fill="#1f6148"/><path d="M174 46L206 96H192L222 136H206L234 176H186Q196 120 174 46z" fill="#164a37"/><path d="M150 96Q176 112 199 100M133 136Q176 156 214 140" stroke="#e8f0ea" stroke-width="3" fill="none" stroke-linecap="round"/>'+L+'<path class="star" d="M174 26l5.5 12.5 13.5 1.3-10.2 9 3 13.2-11.800-7-11.800 7 3-13.200-10.200-9 13.500-1.300z" fill="#ffd98a"/><g class="sn">'+fl+'<g transform="translate(0 -300)">'+fl+'</g></g><path d="M0 200Q80 178 174 194T348 190V236H0z" fill="'+ground+'"/></svg>'}
/* 일반 문답 표지: 헤더 사진이 있으면 그 사진, 없으면 편지봉투. 그 위에 두 사람을 우표로 붙여요 */
function envArt(C){const a=gMixHex(C.main,C.bg,.35),b=gMixHex(C.paper,C.main,.16),c=gMixHex(C.paper,C.main,.3),d=gMixHex(C.paper,C.main,.08);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1044" height="1080" viewBox="0 -130 348 360" preserveAspectRatio="xMidYMax slice"><path d="M0-130h348v366H0z" fill="'+a+'"/><path d="M0 60L348-70V236H0z" fill="#000" opacity=".07"/><g class="ev"><g transform="rotate(-5 174 90)"><path d="M52 24h252v164H52z" fill="#000" opacity=".16"/><path d="M46 14h252v164H46z" fill="'+b+'"/><path d="M46 178l102-86h48l102 86z" fill="'+d+'"/><path d="M46 14l126 98L298 14z" fill="'+c+'"/><path d="M46 14l126 98L298 14" fill="none" stroke="'+C.main+'" stroke-opacity=".35" stroke-width="2"/><g class="hb"><circle cx="172" cy="106" r="17" fill="'+C.main+'"/><path d="M172 115l-7.500-7.500a4.700 4.700 0 0 1 7.500-5.700 4.700 4.700 0 0 1 7.500 5.700z" fill="'+gOn(C.main)+'"/></g></g></g></svg>'}
function cover(C,plain){const k=kind();if(k.art)return{svg:k.art(C.paper)};
  const h=!plain&&headers&&headers[0];return h?{img:blob(h.aid),y:+h.y||50}:{svg:envArt(C)}}
let uidN=0;
function mark(top,mid,bot,h,col){const u="rcm"+(++uidN);return '<svg class="pm" aria-hidden="true" viewBox="0 0 150 104" height="'+h+'"><g fill="none" stroke="'+col+'" stroke-width="2.4"><circle cx="52" cy="52" r="48"/><circle cx="52" cy="52" r="33" stroke-width="1.4"/><path d="M102 30q8-7 16 0t16 0t14 0M104 44q8-7 16 0t16 0t12 0M104 58q8-7 16 0t16 0t12 0M102 72q8-7 16 0t16 0t14 0"/></g><path id="'+u+'a" d="M12.500 52a39.500 39.500 0 0 1 79 0" fill="none"/><path id="'+u+'b" d="M9 52a43 43 0 0 0 86 0" fill="none"/><g fill="'+col+'" text-anchor="middle" font-weight="900"><text x="52" y="58" font-size="17">'+esc(mid)+'</text><text font-size="9.500"><textPath href="#'+u+'a" startOffset="50%">'+esc(top)+'</textPath></text><text font-size="9.500"><textPath href="#'+u+'b" startOffset="50%">'+esc(bot)+'</textPath></text></g></svg>'}

/* ---------- 4. 넘겨 보는 티켓 ---------- */
const big=(n,u)=>'<div class="big">'+n+'<small>'+u+'</small></div>';
const h1=t=>'<h2>'+t+'</h2>',say=t=>'<p class="say2">'+t+'</p>';
const cut=(t,n)=>{const a=[...String(t||"")];return a.length>n?a.slice(0,n).join("")+"…":a.join("")};
function duo(C,s,k,o,u){if(s.solo)return"";const [a,b]=order(),x=o[a]||0,y=o[b]||0;if(!x&&!y)return"";
  return '<div class="duo"><div><b>'+esc(realName(a))+' '+num(x)+u+'</b><span>'+k+'</span><b>'+esc(realName(b))+' '+num(y)+u+'</b></div><i style="--a:'+C.pc[a]+';--b:'+C.pc[b]+'"><u style="flex:'+x+'"></u><u style="flex:'+y+'"></u></i></div>'}
/* 각 칸: 보여 줄 내용이 없으면 "" → 그 티켓은 건너뛰어요. v = 티켓 색 (paper·dim·fill·night) */
const CARDS=[
 {v:"paper",f(C,s){const c=cover(C);return '<div class="cv">'+(c.svg||'<img src="'+esc(c.img)+'" style="object-position:50% '+c.y+'%" alt="">')+(kind().art?"":'<div class="us">'+order().map(i=>'<span class="ust">'+avH(i)+'</span>').join("")+'</div>')+'</div>'+
   h1(esc(both())+'<br>'+(ended()?s.last+'일을 모두 건넜어요':s.last+'일째 함께하고 있어요'))+say(period()+'<br>둘이 쌓은 기록을 한 장씩 넘겨 보세요.'.replace("둘이 ",s.solo?"":"둘이 "))}},
 {v:"fill",f(C,s){const T=s.last,k=T<=7?T:T<=30?6:T<=48?8:10;return h1(s.solo?"답한 날":"둘 다 답한 날")+big(s.both,"일")+(T<=100?'<div class="cal" style="--k:'+k+'" role="img" aria-label="'+T+'일 중 '+s.both+'일">'+s.done.map((v,i)=>'<span class="'+(v?"on":"")+'" style="--i:'+i+'">'+(i+1)+'</span>').join("")+'</div>':"")+
   say(s.streak.n>1?'DAY '+s.streak.a+'부터 DAY '+s.streak.b+'까지<br><b>'+s.streak.n+'일을 쉬지 않고</b> 이어 갔어요.':'하루하루가 소중한 기록이에요.')}},
 {v:"paper",f(C,s){if(!s.chat)return"";const mx=Math.max(...s.day);return h1("오간 말")+big(num(s.chat),"번")+'<div class="bars" role="img" aria-label="날짜별 대화 수, DAY '+s.peak+'이 '+mx+'번으로 최고">'+s.day.map((d,i)=>'<i class="'+(i+1===s.peak?"on":"")+'" style="--i:'+(i/s.day.length).toFixed(3)+';height:'+Math.max(1.5,d/mx*100)+'%"></i>').join("")+'</div>'+duo(C,s,"보낸 말",s.msg,"번")+
   '<div class="box"><small>가장 떠들썩했던 날 · DAY '+s.peak+'</small><b>'+esc(Q[s.peak-1])+'</b><small>이날 '+num(mx)+'번 주고받았어요</small></div>'}},
 {v:"night",f(C,s){if(s.chat<10)return"";const mx=Math.max(...s.hour);let r="";s.hour.forEach((v,i)=>{const a=(i*15-90)*Math.PI/180,q=52+Math.max(2,v/mx*62),p=x=>(150+x*Math.cos(a)).toFixed(1)+" "+(120+x*Math.sin(a)).toFixed(1);r+='<path pathLength="1" style="--i:'+i+'" class="'+(i===s.ph?"on":"")+'" d="M'+p(52)+'L'+p(q)+'"/>'});
   /* 숫자는 막대 끝 바로 바깥에 */
   const lb=[[0,"0시"],[6,"6시"],[12,"12시"],[18,"18시"]].map(([i,t])=>{const a=(i*15-90)*Math.PI/180,q=52+Math.max(2,s.hour[i]/mx*62)+20;return '<text x="'+(150+q*Math.cos(a)*1.06).toFixed(0)+'" y="'+(125+q*Math.sin(a)).toFixed(0)+'">'+t+'</text>'}).join("");
   return h1("우리는 "+PART(s.ph)+"에<br>가장 말이 많았어요")+'<svg class="clk" role="img" aria-label="시간대별 대화 수" viewBox="-2 -20 304 280"><g>'+r+'</g><path class="moon" d="M158 94a27 27 0 1 0 17 38 23 23 0 0 1-17-38z"/>'+lb+'</svg>'+duo(C,s,"먼저 말 건 날",s.first,"일")+(s.reply?say('답장은 보통 <b>'+span(s.reply)+'</b> 만에 왔어요.'):"")}},
 {v:"dim",f(C,s){if(s.words.length<3)return"";return h1("둘이 자주 한 말")+'<div class="wds">'+(s.kk>=30?'<b class="k">ㅋㅋㅋ</b>':"")+s.words.slice(0,s.kk>=30?6:7).map((w,i)=>'<b style="--i:'+(i+1)+'" class="w'+i+'">'+esc(cut(w.w,10))+'</b>').join("")+'</div>'+say([s.kk?'ㅋ은 모두 <b>'+num(s.kk)+'개</b> 쳤어요.':"",s.callSum?'서로의 이름은 <b>'+num(s.callSum)+'번</b> 불렀어요.':""].filter(Boolean).join("<br>")||'가장 많이 나온 말은 “'+esc(s.words[0].w)+'”예요.')}},
 {v:"paper",f(C,s){if(!s.charSum)return"";return h1("답변에 담은 마음")+big(num(s.charSum),"자")+duo(C,s,"쓴 글자",s.chars,"자")+'<div class="box"><small>가장 긴 답변 · '+esc(realName(s.long.i))+' '+num(s.long.l)+'자</small><b>'+esc(Q[s.long.n-1])+'</b></div>'+(s.short.n!==s.long.n||s.short.i!==s.long.i?'<div class="box"><small>가장 짧은 답변 · '+esc(realName(s.short.i))+' '+s.short.l+'자 · DAY '+s.short.n+'</small><b>“'+esc(cut(s.short.t,40))+'”</b></div>':"")+(s.charSum>=400?say('200자 원고지로 옮기면 약 <b>'+num(Math.round(s.charSum/200))+'장</b>이에요.'):"")}},
 {v:"fill",f(C,s){if(!s.same.length)return"";const step=Math.max(1,Math.floor(s.same.length/4)),ex=s.same.filter((x,i)=>i%step===0).slice(0,4);return h1("마음이 통한 날")+big(s.same.length,"일")+'<p class="lead">서로 안 보고 썼는데<br>같은 낱말이 들어 있었어요.</p><div class="sm">'+ex.map((x,i)=>'<div style="--i:'+i+'"><small>DAY '+x.n+'</small><b>'+esc(x.w)+'</b></div>').join("")+'</div>'}},
 {v:"paper",f(C,s){if(s.last<2)return"";const L=n=>{const r=order().filter(i=>(answers[i]||{})[n]);return r.length?'<div class="fl"><small>DAY '+n+' · '+gDate(n).slice(5,10)+'</small><b>'+esc(Q[n-1])+'</b>'+r.map(i=>'<p><i style="background:'+C.pc[i]+'"></i><span>'+esc(cut(answers[i][n],64))+'</span></p>').join("")+'</div>':""};const a=L(1),b=L(s.last);return a&&b?h1("첫날, 그리고<br>"+(ended()?"마지막 날":"오늘"))+a+b:""}},
 {v:"dim",f(C,s){const st=stamps.filter(x=>x.day>=1&&x.day<=s.last&&x.img).sort((a,b)=>a.day-b.day);if(!st.length)return"";const m=9,p=st.length<=m?st:Array.from({length:m},(_,i)=>st[Math.floor(i*st.length/m)]);return h1("우리가 붙인 우표")+big(st.length,"장")+'<div class="sts">'+p.map((x,i)=>'<img src="'+esc(x.img)+'" alt="DAY '+x.day+' 우표" style="--i:'+i+';transform:rotate('+[-4,3,-2,5,-3,2,4,-5,1][i%9]+'deg)">').join("")+'</div>'+duo(C,s,"붙인 우표",s.stampBy,"장")}},
 {v:"paper",f(C,s){const it=[[s.gift,"개","열어 본 선물"],[s.sgN,"개","특별한 선물"],[s.dice,"번","굴린 주사위"+(s.best?" · 최고 ["+"d"+s.best.d+"] "+s.best.v:"")],[s.say,"개","남긴 한마디"],[s.linked,"번","이어 쓴 한마디"],[s.rush+s.late,"번","급히·늦게 보낸 답변"]].filter(x=>x[0]);return it.length<2?"":h1("주고받고, 굴리고,<br>남긴 것들")+'<div class="its">'+it.map((x,i)=>'<div style="--i:'+i+'"><b>'+num(x[0])+'<small>'+x[1]+'</small></b><span>'+x[2]+'</span></div>').join("")+'</div>'}},
 {v:"paper",f(C,s){const t=s.title;return '<p class="lead">'+(s.solo?"나에게":"두 사람에게")+' 드리는 칭호</p><div class="ttl"><span>'+t.a+'</span><br><span>'+t.b+'</span></div><div class="mk">'+mark(kind().stamp,ended()?"완주":"DAY "+s.last,gDate(s.last).slice(0,10),150,C.ink)+'</div>'+say(t.why)+'<div class="nx"><button type="button" class="b1" data-go="look">'+s.last+'일 톺아보기</button><button type="button" class="b2" data-go="keep">바로 간직하기</button></div>'}}];

const css=()=>`
#rcp{position:fixed;inset:0;z-index:99000;display:flex;flex-direction:column;color:var(--rc-on);font:16px/1.6 ${F};letter-spacing:-.02em;word-break:keep-all;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}
html.rcp-on{overflow:hidden}html.rcp-on #roomApp{opacity:0!important;pointer-events:none}html.rcp-on #gtd,html.rcp-on #fb-out{display:none!important}html.rcp-on .tkt{visibility:hidden}
#rcp *{box-sizing:border-box}#rcp button{font:inherit;letter-spacing:inherit;cursor:pointer}#rcp button:focus-visible,#rcp input:focus-visible{outline:3px solid var(--rc-on);outline-offset:2px}
#rcp .top{flex:none;display:flex;align-items:center;gap:8px;width:100%;max-width:480px;margin:0 auto;padding:8px 12px 4px 16px}#rcp .top b{flex:1;font-size:18px;font-weight:900;letter-spacing:-.03em}#rcp .top span{font-size:14px;opacity:.85}
#rcp .ic{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:none;color:inherit;display:flex;align-items:center;justify-content:center;padding:0}
#rcp .wait{flex:1;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:24px}
#rcp .rail{flex:1;min-height:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}#rcp .rail::-webkit-scrollbar{display:none}
#rcp .pg{flex:0 0 100%;min-width:0;scroll-snap-align:center;scroll-snap-stop:always;display:flex;align-items:center;justify-content:center;padding:6px 20px 14px}
#rcp .tk{--p:var(--rc-paper);--t:var(--rc-text);--m:var(--rc-mute);--k:var(--rc-ink);--l:var(--rc-perf);--s:var(--rc-paperd);width:100%;max-width:400px;height:100%;max-height:700px;display:flex;flex-direction:column;color:var(--t);filter:drop-shadow(0 6px 14px rgba(0,0,0,.28))}
#rcp .tk.dim{--p:var(--rc-paperd);--s:var(--rc-paper)}
#rcp .tk.fill{--p:var(--rc-fill);--t:var(--rc-fon);--m:var(--rc-fon);--k:var(--rc-fon);--l:color-mix(in srgb,var(--rc-fon) 45%,var(--rc-fill));--s:color-mix(in srgb,var(--rc-fon) 14%,var(--rc-fill))}
#rcp .tk.night{--p:var(--rc-night);--t:var(--rc-non);--m:var(--rc-non);--k:var(--rc-non);--l:color-mix(in srgb,var(--rc-non) 40%,var(--rc-night));--s:color-mix(in srgb,var(--rc-non) 12%,var(--rc-night))}
#rcp .bd{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;gap:14px;padding:26px 24px 20px;border-radius:12px 12px 0 0;background:linear-gradient(var(--p),var(--p)) top/100% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 11px,var(--p) 11.5px) left bottom/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 11px,var(--p) 11.5px) right bottom/51% 51% no-repeat}#rcp .bd::-webkit-scrollbar{display:none}
#rcp .bd>*{flex:none}
#rcp .sb2{flex:none;position:relative;margin-top:-1px;padding:16px 26px 12px;border-radius:0 0 12px 12px;text-align:center;font-size:13px;color:var(--m);background:radial-gradient(circle at 0 0,transparent 11px,var(--p) 11.5px) left top/51% 51% no-repeat,radial-gradient(circle at 100% 0,transparent 11px,var(--p) 11.5px) right top/51% 51% no-repeat,linear-gradient(var(--p),var(--p)) bottom/100% 50% no-repeat}
#rcp .sb2::before{content:"";position:absolute;left:14px;right:14px;top:0;border-top:2px dashed var(--l)}#rcp .sb2 .gsvg{display:block;width:100%;height:30px;margin-bottom:4px;color:var(--t)}
#rcp h2{margin:0;font-size:28px;line-height:1.28;font-weight:900;letter-spacing:-.045em;color:inherit}
#rcp .big{font-size:clamp(60px,20vw,84px);line-height:1;font-weight:900;letter-spacing:-.06em;color:var(--k);white-space:nowrap}#rcp .big small{font-size:24px;letter-spacing:-.02em;margin-left:4px}
#rcp .say2{margin:auto 0 0;font-size:16px;line-height:1.6}#rcp .lead{margin:0;font-size:16px;line-height:1.6}
#rcp .cv{position:relative;margin:-26px -24px 4px;flex:1 1 200px;min-height:190px;max-height:380px;overflow:hidden;border-radius:12px 12px 0 0}#rcp .cv>svg,#rcp .cv>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
#rcp .us{position:absolute;right:16px;bottom:14px;display:flex}#rcp .ust{display:block;padding:6px;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);transform:rotate(-5deg)}#rcp .ust+.ust{margin-left:-6px;transform:rotate(6deg)}#rcp .ust .av{display:flex;width:60px;height:70px;border-radius:0;margin:0;font-size:26px;object-fit:cover}
#rcp .cal{display:grid;grid-template-columns:repeat(var(--k),minmax(0,1fr));gap:6px}#rcp .cal span{min-height:0;height:clamp(24px,calc(260px/var(--k)),44px);border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;box-shadow:inset 0 0 0 1.5px var(--l)}#rcp .cal .on{background:var(--t);color:var(--p);box-shadow:none}
#rcp .bars{flex:1 1 110px;min-height:90px;max-height:210px;display:flex;align-items:flex-end;gap:clamp(1px,.6vw,3px);border-bottom:2px solid var(--t)}#rcp .bars i{flex:1;min-width:0;border-radius:2px 2px 0 0;background:color-mix(in srgb,var(--t) 38%,var(--p))}#rcp .bars .on{background:var(--k)}
#rcp .box{padding:12px 14px;border-radius:10px;background:var(--s)}#rcp .box small{display:block;font-size:14px;color:var(--m)}#rcp .box b{display:block;font-size:16px;line-height:1.45;margin:2px 0}
#rcp .duo>div{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:14px}#rcp .duo span{color:var(--m);font-size:13px}#rcp .duo i{display:flex;gap:3px;height:10px;margin-top:5px}#rcp .duo u{min-width:4px;background:var(--a);border-radius:5px 0 0 5px}#rcp .duo u+u{background:var(--b);border-radius:0 5px 5px 0}
#rcp .night .duo u,#rcp .fill .duo u{box-shadow:0 0 0 1px var(--l)}
#rcp .clk{display:block;flex:1 1 200px;min-height:180px;max-height:300px;width:100%}#rcp .clk g{fill:none;stroke:color-mix(in srgb,var(--t) 48%,var(--p));stroke-width:11;stroke-linecap:round}#rcp .clk .on{stroke:var(--t)}#rcp .clk .moon{fill:var(--t)}#rcp .clk text{fill:var(--t);font-size:14px;font-weight:700;text-anchor:middle}
#rcp .wds{margin:auto 0;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 16px}#rcp .wds b{font-weight:900;line-height:1.2;letter-spacing:-.045em;font-size:26px}#rcp .wds .k{flex:0 0 100%;font-size:76px;color:var(--k)}#rcp .wds .w0{flex:0 0 100%;font-size:46px}#rcp .wds .w1{font-size:38px;color:var(--k)}#rcp .wds .w2{font-size:32px}#rcp .wds .w4{color:var(--k)}#rcp .wds .w5,#rcp .wds .w6{font-size:21px;font-weight:700}
#rcp .sm{margin:auto 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#rcp .sm div{padding:14px;border-radius:10px;background:var(--s)}#rcp .sm small{display:block;font-size:13px}#rcp .sm b{font-size:22px;line-height:1.3;font-weight:900;letter-spacing:-.04em}
#rcp .fl{padding-top:14px;border-top:1.5px solid var(--l)}#rcp .fl small{display:block;font-size:13px;font-weight:700;color:var(--m)}#rcp .fl>b{display:block;font-size:16px;line-height:1.45;margin:1px 0 6px}#rcp .fl p{display:flex;gap:9px;margin:5px 0 0;font-size:15px;line-height:1.55}#rcp .fl i{flex:none;width:9px;height:9px;border-radius:50%;margin-top:7px}
#rcp .sts{margin:auto 0;display:flex;flex-wrap:wrap;justify-content:center;gap:10px 14px}#rcp .sts img{width:76px;height:auto;max-height:96px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}
#rcp .its{margin:auto 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}#rcp .its div{padding:16px 14px;border-radius:10px;background:var(--s)}#rcp .its b{display:block;font-size:34px;line-height:1.1;font-weight:900;letter-spacing:-.05em;color:var(--k)}#rcp .its small{font-size:16px;margin-left:2px}#rcp .its span{font-size:14px;line-height:1.4;display:block;margin-top:4px}
#rcp .ttl{font-size:clamp(32px,12vw,52px);line-height:1.12;font-weight:900;letter-spacing:-.06em;color:var(--k)}#rcp .mk{margin:2px 0 0 4px;transform:rotate(-10deg);transform-origin:30% 50%;opacity:.9}#rcp .mk .pm{display:block;max-width:100%}
#rcp .nx{display:flex;flex-direction:column;gap:8px}#rcp .b1,#rcp .b2{min-height:48px;border:0;border-radius:10px;padding:0 16px;font-size:16px;font-weight:700;background:var(--rc-btn);color:var(--rc-bon)}#rcp .b2{background:none;color:inherit;box-shadow:inset 0 0 0 1.5px var(--l,currentColor)}#rcp .b1:disabled{opacity:.55;cursor:default}
#rcp .nav{flex:none;width:100%;max-width:440px;margin:0 auto;padding:0 20px 14px;display:flex;align-items:center;gap:12px}#rcp .nav .mid{flex:1;text-align:center;font-size:14px}
#rcp .rb{flex:none;width:48px;height:48px;border:0;border-radius:50%;padding:0;background:var(--rc-paper);color:var(--rc-text);display:flex;align-items:center;justify-content:center}#rcp .rb:disabled{opacity:.35;cursor:default}
#rcp .sc{flex:1;min-height:0;overflow-y:auto;width:100%;max-width:440px;margin:0 auto;padding:4px 20px 24px}
#rcp .dn{font-size:42px;line-height:1;font-weight:900;letter-spacing:-.045em}#rcp .hd{position:relative;min-height:104px}#rcp .hd .st{position:absolute;right:0;top:0;width:78px;transform:rotate(3deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}#rcp .hd .mut{font-size:14px;color:var(--m);margin-top:6px}#rcp .hd .pm{position:absolute;right:26px;top:36px;opacity:.5;transform:rotate(-10deg)}
#rcp .lk{height:auto;max-height:none;max-width:none}#rcp .lk .bd{overflow:visible;min-height:340px}#rcp .lk h3{margin:0;padding-bottom:13px;border-bottom:2px solid var(--t);font-size:21px;line-height:1.4;font-weight:700;letter-spacing:-.035em;color:inherit}
#rcp .an b{font-size:13px}#rcp .an p{margin:2px 0 0;font-size:16px;line-height:1.65;white-space:pre-wrap}#rcp .an+.an{padding-top:13px;border-top:1.5px solid var(--rc-ans)}#rcp .an .no{color:var(--m)}
#rcp .lk .sb2{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 20px;text-align:left}#rcp .lk .sb2 button{min-height:44px;font-size:15px;display:flex;align-items:center;gap:7px;padding:0 13px}#rcp .tx{border:0;background:none;color:var(--t);font-weight:700;text-decoration:underline;text-underline-offset:4px;padding-left:0!important}
#rcp .dts{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;margin-top:14px}#rcp .dts button{height:32px;border:0;border-radius:5px;padding:0;font-size:13px;font-weight:700;color:var(--rc-on);background:color-mix(in srgb,var(--rc-on) 16%,var(--rc-bg))}#rcp .dts .mk1{box-shadow:inset 0 -4px 0 var(--rc-on)}#rcp .dts .now{background:var(--rc-on);color:var(--rc-bg)}
#rcp .kp{margin:0 0 4px;font-size:30px;line-height:1.25;font-weight:900;letter-spacing:-.045em;color:inherit}#rcp .sc>p{margin:0 0 14px;font-size:15px}
#rcp .sv{display:block;position:relative;height:272px;overflow:hidden;border-radius:10px;box-shadow:0 6px 16px rgba(0,0,0,.3)}#rcp .sv img{display:block;width:100%}#rcp .sv.open{height:auto}#rcp .op1{display:block;width:100%;min-height:44px;border:0;background:none;color:inherit;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:4px}
#rcp .hid{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;font-size:15px;cursor:pointer}#rcp .hid input{width:22px;height:22px;margin:0;accent-color:var(--rc-btn)}
#rcp .op{--p:var(--rc-paper);position:relative;margin-top:-1px;padding:16px 18px;display:flex;align-items:center;gap:12px;color:var(--rc-text);background:radial-gradient(circle at 0 0,transparent 11px,var(--p) 11.5px) left top/51% 51% no-repeat,radial-gradient(circle at 100% 0,transparent 11px,var(--p) 11.5px) right top/51% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 11px,var(--p) 11.5px) left bottom/51% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 11px,var(--p) 11.5px) right bottom/51% 51% no-repeat}#rcp .op:nth-of-type(even){--p:var(--rc-paperd)}#rcp .op div{flex:1;min-width:0}#rcp .op b{display:block;font-size:17px}#rcp .op span{display:block;font-size:14px;line-height:1.45;color:var(--rc-mute)}#rcp .op .b1{flex:none;font-size:15px;padding:0 14px}
/* 작은 휴대폰: 글씨와 여백을 줄여 한 장에 담아요 (넘치면 티켓 안에서 스크롤) */
@media(max-height:720px){#rcp .top{padding-top:2px;padding-bottom:0}#rcp .pg{padding-bottom:8px}#rcp .nav{padding-bottom:8px}#rcp .bd{gap:9px;padding:18px 20px 14px}#rcp .cv{margin:-18px -20px 2px;min-height:150px}#rcp h2{font-size:23px}#rcp .big{font-size:52px}#rcp .big small{font-size:19px}#rcp .say2,#rcp .lead{font-size:15px;line-height:1.5}#rcp .cal span{height:clamp(22px,calc(170px/var(--k)),30px)}#rcp .bars{min-height:64px}#rcp .box{padding:8px 12px}#rcp .box b{font-size:15px}#rcp .clk{min-height:150px}#rcp .wds .k{font-size:54px}#rcp .wds .w0{font-size:36px}#rcp .wds .w1{font-size:30px}#rcp .wds .w2{font-size:26px}#rcp .wds b{font-size:22px}#rcp .sm div{padding:9px 12px}#rcp .sm b{font-size:19px}#rcp .fl{padding-top:9px}#rcp .fl>b{font-size:15px}#rcp .fl p{font-size:14px;margin-top:3px}#rcp .sts{gap:7px 14px}#rcp .sts img{width:54px;max-height:66px}#rcp .its{gap:8px}#rcp .its div{padding:9px 12px}#rcp .its b{font-size:26px}#rcp .its span{font-size:13px}#rcp .ttl{font-size:38px}#rcp .mk .pm{height:88px}#rcp .nx .b1,#rcp .nx .b2{min-height:44px}#rcp .sb2{padding:12px 22px 8px}#rcp .sb2 .gsvg{height:20px}}
@media(prefers-reduced-motion:no-preference){#rcp .rail{scroll-behavior:smooth}#rcp{animation:rcin .24s ease-out}@keyframes rcin{from{opacity:0}}}
/* 움직임: 티켓이 화면에 들어오면(.play) 한 번만 나와요. 표지의 눈·전구·편지는 보고 있는 동안(.now) 계속 움직여요.
   기기에서 '동작 줄이기'를 켰으면 .mo가 붙지 않아 처음부터 다 보여요 */
#rcp.mo .pg{--e:cubic-bezier(.2,1.5,.4,1)}
#rcp.mo .cal span{animation:rcpop .34s var(--e) calc(.1s + var(--i)*24ms) both}
#rcp.mo .bars i{transform-origin:bottom;animation:rcgrow .5s cubic-bezier(.2,.9,.3,1.15) calc(.1s + var(--i)*.6s) both}#rcp.mo .bars .on{animation:rcgrow .6s var(--e) .85s both}
#rcp.mo .duo i{transform-origin:left;animation:rcwide .7s cubic-bezier(.2,.8,.2,1) .35s both}
#rcp.mo .box{animation:rcup .4s ease-out .7s both}#rcp.mo .box+.box{animation-delay:.9s}
#rcp.mo .clk g path{stroke-dasharray:1 2;animation:rcray .45s ease-out calc(.1s + var(--i)*32ms) both}#rcp.mo .clk .moon{transform-box:fill-box;transform-origin:center;animation:rcmoon .9s var(--e) .1s both}
#rcp.mo .wds b{animation:rcpop .42s var(--e) calc(.1s + var(--i,0)*.13s) both}#rcp.mo .wds .k{transform-origin:left bottom;animation:rcpop .42s var(--e) .1s both,rcgiggle .5s ease-in-out .6s 2}
#rcp.mo .sm div,#rcp.mo .its div{animation:rcpop .42s var(--e) calc(.25s + var(--i)*.13s) both}
#rcp.mo .fl{animation:rcup .5s ease-out .15s both}#rcp.mo .fl+.fl{animation-delay:.6s}
#rcp.mo .sts img{animation:rcstick .3s cubic-bezier(.3,0,.3,1) calc(.2s + var(--i)*.12s) both}
#rcp.mo .us .ust{animation:rcstick .32s cubic-bezier(.3,0,.3,1) .35s both}#rcp.mo .us .ust+.ust{animation-delay:.6s}
#rcp.mo .ttl span{display:inline-block;animation:rcup .45s ease-out .1s both}#rcp.mo .ttl br+span{animation-delay:.3s}
#rcp.mo .mk{animation:rcslam .34s cubic-bezier(.5,0,.8,.5) .85s both}#rcp.mo .pg:last-child .tk{animation:rcshake .3s ease-out 1.18s both}
#rcp.mo .cv .lt{animation:rcblink 1.8s ease-in-out infinite}#rcp.mo .cv .lt:nth-of-type(3n){animation-delay:-.6s}#rcp.mo .cv .lt:nth-of-type(3n+1){animation-delay:-1.2s}
#rcp.mo .cv .star,#rcp.mo .cv .hb{transform-box:fill-box;transform-origin:center;animation:rcbeat 1.6s ease-in-out infinite}
#rcp.mo .cv .sn{animation:rcsnow 16s linear infinite}#rcp.mo .cv .ev{animation:rcfloat 3.6s ease-in-out infinite}
#rcp.mo .pg:not(.play) *{animation-play-state:paused!important}#rcp.mo .pg:not(.now) .cv *{animation-play-state:paused!important}
#rcp.mo .lk.in{animation:rcup .26s ease-out both}#rcp.mo .hop svg{animation:rchop .45s ease-out}
#rcp .cf{position:absolute;left:50%;top:38%;width:0;height:0;pointer-events:none;z-index:3}#rcp .cf i{position:absolute;width:9px;height:13px;margin:-6px;border-radius:2px;background:var(--c);opacity:0;animation:rcconf 1.5s cubic-bezier(.15,.7,.4,1) both}#rcp .cf i:nth-child(3n){width:9px;height:9px;border-radius:50%}
@keyframes rcpop{from{opacity:0;scale:.4}}@keyframes rcup{from{opacity:0;translate:0 16px}}@keyframes rcgrow{from{transform:scaleY(0)}}@keyframes rcwide{from{transform:scaleX(0)}}
@keyframes rcray{from{stroke-dashoffset:1;opacity:0}to{stroke-dashoffset:0}}@keyframes rcmoon{from{opacity:0;transform:rotate(-70deg) scale(.5)}}@keyframes rcgiggle{25%{rotate:-3deg}75%{rotate:3deg}}
@keyframes rcstick{from{opacity:0;scale:1.8}60%{opacity:1}}@keyframes rcslam{from{opacity:0;scale:2.6}}@keyframes rcshake{20%{translate:0 5px}50%{translate:-3px -2px}75%{translate:2px 1px}}
@keyframes rcblink{50%{opacity:.35}}@keyframes rcbeat{50%{transform:scale(1.18)}}@keyframes rcsnow{to{transform:translateY(300px)}}@keyframes rcfloat{50%{transform:translateY(-6px)}}
@keyframes rchop{40%{translate:0 -7px;scale:1.25}}@keyframes rcconf{0%{opacity:1;transform:none}70%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}`;

/* ---------- 5. 화면 ---------- */
let el=null,view="cards",day=1,hide=false,C=null,busy=false,token=0,preUrl="";
const ico=d=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>',X=ico("M6 6l12 12M18 6L6 18"),LT=ico("M15 5l-7 7 7 7"),RT=ico("M9 5l7 7-7 7");
const BK=on=>'<svg width="15" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M2 1.500h12v15l-6-4.500-6 4.500z" fill="'+(on?"currentColor":"none")+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const MK=()=>"o30.rcp."+RID;
const marks=()=>{try{const a=JSON.parse(localStorage.getItem(MK())||"[]");return Array.isArray(a)?a.filter(n=>n>=1&&n<=lastDay()):[]}catch(e){return[]}};
const setMark=(n,on)=>{const a=marks().filter(x=>x!==n);if(on)a.push(n);try{localStorage.setItem(MK(),JSON.stringify(a.sort((x,y)=>x-y)))}catch(e){}};
const top=(t,r)=>'<div class="top"><b>'+t+'</b>'+(r?'<span>'+r+'</span>':"")+'<button type="button" class="ic" data-x aria-label="닫기">'+X+'</button></div>';
function paint(h){el.innerHTML=h;el.querySelectorAll("[data-x]").forEach(b=>b.onclick=close);el.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go))}
/* 숫자가 0부터 올라가요. 글자 노드만 바꾸고 끝나면 원래 글자로 되돌려요 */
function countUp(pg){pg.querySelectorAll(".big,.its b").forEach(b=>{const t=b.firstChild,end=b._n;if(!t||!end)return;const to=+end.replace(/,/g,""),t0=performance.now(),ms=Math.min(1100,350+to*12);
  const f=now=>{if(!b.isConnected)return;const k=Math.min(1,Math.max(0,(now-t0)/ms));t.data=k<1?num(Math.round(to*(1-Math.pow(1-k,3)))):end;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
function confetti(pg){const c=document.createElement("div"),col=[C.fill,C.ink,...Object.values(C.pc),"#ffd98a"];c.className="cf";c.setAttribute("aria-hidden","true");
  c.innerHTML=Array.from({length:32},(_,i)=>{const a=i/32*6.283,d=90+(i*37)%90;return '<i style="--c:'+col[i%col.length]+';--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d+70)+'px;--r:'+((i*83)%540-270)+'deg"></i>'}).join("");
  pg.style.position="relative";pg.appendChild(c);setTimeout(()=>c.remove(),1700)}
function play(pg){if(!pg||pg.classList.contains("play"))return;pg.classList.add("play");countUp(pg);if(pg.querySelector(".ttl"))setTimeout(()=>{if(pg.isConnected&&pg.classList.contains("now"))confetti(pg)},1180)}
function go(v){view=v;if(v==="look")look();else if(v==="keep")keep();else cards()}
function key(e){if(!el)return;if(document.querySelector("#modal:not([hidden]),.xpsh"))return;if(e.key==="Escape"){close();return}const d=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0;if(!d||view==="keep")return;e.preventDefault();e.stopImmediatePropagation();const b=el.querySelector(d<0?"[data-pv]":"[data-nx]");if(b&&!b.disabled)b.click()}
function close(){if(!el)return;token++;el.remove();el=null;if(preUrl){URL.revokeObjectURL(preUrl);preUrl=""}document.documentElement.classList.remove("rcp-on");removeEventListener("keydown",key,true);const o=document.getElementById("grcp");if(o)try{o.focus({preventScroll:true})}catch(e){}}
async function open(){
  if(el||!usable())return;const t=++token;C=theme();
  if(!document.getElementById("rcpcss")){const s=document.createElement("style");s.id="rcpcss";s.textContent=css();document.head.appendChild(s)}
  el=document.createElement("div");el.id="rcp";if(!matchMedia("(prefers-reduced-motion:reduce)").matches)el.classList.add("mo");el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","결산");
  for(const [k,v] of Object.entries({on:C.on,bg:C.bg,paper:C.paper,paperd:C.paperd,text:C.text,mute:C.mute,ink:C.ink,perf:C.perf,ans:C.ans,fill:C.fill,fon:C.fon,night:C.night,non:C.non,btn:C.btn,bon:C.bon}))el.style.setProperty("--rc-"+k,v);
  document.body.appendChild(el);document.documentElement.classList.add("rcp-on");addEventListener("keydown",key,true);
  paint(top("결산")+'<div class="wait" role="status">기록을 한 장씩 모으고 있어요…</div>');
  try{await load()}catch(e){if(t!==token||!el)return;console.error(e);paint(top("결산")+'<div class="wait"><div>기록을 불러오지 못했어요.<br>연결을 확인하고 다시 시도해 주세요.</div><button type="button" class="b1" data-re>다시 시도</button></div>');el.querySelector("[data-re]").onclick=()=>{close();open()};return}
  if(t!==token||!el)return;day=Math.min(Math.max(1,day),D.last);go(view)}
function cards(){const s=D.s,list=CARDS.map(c=>({v:c.v,h:c.f(C,s)})).filter(c=>c.h),N=list.length;
  paint(top("우리의 결산")+'<div class="rail" tabindex="0" aria-label="결산 티켓">'+list.map((c,i)=>'<section class="pg" aria-label="'+(i+1)+' / '+N+'"><div class="tk '+c.v+'"><div class="bd">'+c.h+'</div><div class="sb2">'+gBar(gDate(Math.max(1,Math.min(D.last,i+1))).slice(0,10).replace(/\./g,""))+(i+1)+' / '+N+'</div></div></section>').join("")+'</div><div class="nav"><button type="button" class="rb" data-pv aria-label="이전 티켓">'+LT+'</button><div class="mid" aria-live="polite"></div><button type="button" class="rb" data-nx aria-label="다음 티켓">'+RT+'</button></div>');
  const r=el.querySelector(".rail"),pv=el.querySelector("[data-pv]"),nx=el.querySelector("[data-nx]"),mid=el.querySelector(".mid"),pgs=[...el.querySelectorAll(".pg")],mo=el.classList.contains("mo");let at=0;
  if(mo)pgs.forEach(p=>p.querySelectorAll(".big,.its b").forEach(b=>{const t=b.firstChild;if(t&&/^[\d,]+$/.test(t.data)){b._n=t.data;t.data="0"}}));
  const sync=()=>{at=Math.round(r.scrollLeft/Math.max(1,r.clientWidth));pv.disabled=at<=0;nx.disabled=at>=N-1;mid.textContent=at===0?"옆으로 넘겨 보세요":"";if(mo){pgs.forEach((p,i)=>p.classList.toggle("now",i===at));play(pgs[at])}};
  const to=i=>{r.scrollTo({left:i*r.clientWidth})};pv.onclick=()=>to(at-1);nx.onclick=()=>to(at+1);r.onscroll=sync;sync()}
function look(){const n=day,p=partner(),st=stampsOf(n)[0],mk=marks(),on=mk.includes(n),c=D.s.day[n-1],T=D.last;
  const an=i=>'<div class="an"><b style="color:'+C.pc[i]+'">'+esc(realName(i))+'</b><p'+((answers[i]||{})[n]?'>'+esc(answers[i][n]):' class="no">작성하지 않았어요')+'</p></div>';
  paint(top(T+"일 톺아보기","책갈피 "+mk.length+"개")+'<div class="sc"><article class="tk lk"><div class="bd"><div class="hd"><div class="dn">DAY '+n+'</div><div class="mut">'+gDate(n)+'</div>'+(st?'<img class="st" src="'+esc(st.img)+'" alt="그날의 우표">':"")+mark(kind().stamp,"DAY "+n,gDate(n).slice(0,10),66,C.mute)+'</div><h3>'+esc(Q[n-1])+'</h3>'+order().map(an).join("")+'</div><div class="sb2"><button type="button" class="tx" data-day>'+(c?"대화 "+num(c)+"번 보러 가기":"그날 화면 보기")+'</button><button type="button" class="b1" data-mk aria-pressed="'+on+'">'+BK(on)+(on?"꽂아 뒀어요":"책갈피")+'</button></div></article><div class="dts">'+Array.from({length:T},(_,i)=>'<button type="button" data-d="'+(i+1)+'" class="'+(i+1===n?"now ":"")+(mk.includes(i+1)?"mk1":"")+'" aria-label="DAY '+(i+1)+(mk.includes(i+1)?" 책갈피":"")+'">'+(i+1)+'</button>').join("")+'</div></div><div class="nav"><button type="button" class="rb" data-pv aria-label="이전 날"'+(n<2?" disabled":"")+'>'+LT+'</button><button type="button" class="b2" style="flex:1" data-go="keep">간직하기</button><button type="button" class="rb" data-nx aria-label="다음 날"'+(n>=T?" disabled":"")+'>'+RT+'</button></div>');
  const mv=d=>{day=d;look();const a=el.querySelector(".lk");if(a)a.classList.add("in")},q=s=>el.querySelector(s);q("[data-pv]").onclick=()=>mv(n-1);q("[data-nx]").onclick=()=>mv(n+1);el.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>mv(+b.dataset.d));
  q("[data-mk]").onclick=()=>{setMark(n,!on);const y=q(".sc").scrollTop;look();el.querySelector(".sc").scrollTop=y;const b=el.querySelector("[data-mk]");if(!on)b.classList.add("hop");b.focus({preventScroll:true})};
  q("[data-day]").onclick=()=>{close();stopChat();tab="cal";sel=n;render();window.scrollTo(0,0)}}
async function keep(){const mk=marks(),del=typeof CONF!=="undefined"&&CONF&&CONF.deleteOn;
  paint(top("간직하기")+'<div class="sc"><h2 class="kp">'+(del?"사라지기 전에":"두고두고 볼 수 있게")+'<br>간직하세요</h2><p>'+(del?kDay(CONF.deleteOn)+'에 사이트와 모든 기록이 지워져요.':"내 기기에 저장해 두면 언제든 꺼내 볼 수 있어요.")+'</p><div class="sv"><img alt="결산서 미리 보기" hidden></div><button type="button" class="op1" data-op>전체 펼쳐 보기</button><label class="hid"><input type="checkbox" id="rcp-hide"'+(hide?" checked":"")+'>결산서에서 이름과 사진 가리기</label>'+
    '<section class="op"><div><b>결산서</b><span>숫자만 담겨요. 답변과 대화 내용은 들어가지 않아요</span></div><button type="button" class="b1" data-s1>이미지 저장</button></section><section class="op"><div><b>책갈피한 날'+(mk.length?" "+mk.length+"장":"")+'</b><span>'+(mk.length?"질문과 두 사람의 답변을 하루 한 장씩":"톺아보기에서 책갈피를 꽂으면 저장할 수 있어요")+'</span></div>'+(mk.length?'<button type="button" class="b1" data-s2>모두 저장</button>':'<button type="button" class="b1" data-go="look">고르기</button>')+'</section><section class="op"><div><b>전체 기록</b><span>답변·대화·사진·결산서를 파일 하나로</span></div><button type="button" class="b1" data-s3>HTML 저장</button></section></div><div class="nav"><button type="button" class="b2" style="flex:1" data-go="cards">결산 다시 보기</button><button type="button" class="b2" style="flex:1" data-go="look">톺아보기</button></div>');
  const q=s=>el&&el.querySelector(s),im=q(".sv img");
  const pre=async()=>{const t=token,cv=await sheet(hide),b=await new Promise(r=>cv.toBlob(r,"image/png"));if(t!==token||!im.isConnected||!b)return;if(preUrl)URL.revokeObjectURL(preUrl);im.src=preUrl=URL.createObjectURL(b);im.hidden=false};
  q("[data-op]").onclick=e=>{const o=q(".sv").classList.toggle("open");e.currentTarget.textContent=o?"접기":"전체 펼쳐 보기"};
  q("#rcp-hide").onchange=e=>{hide=e.target.checked;pre().catch(()=>{})};
  const run=async(b,f)=>{if(busy||!b)return;busy=true;const w=b.textContent;b.disabled=true;b.textContent="만드는 중…";try{await f(b)}catch(e){console.error(e);gToastMsg("저장하지 못했어요 · 다시 시도해 주세요")}finally{busy=false;b.disabled=false;b.textContent=w}};
  q("[data-s1]").onclick=e=>run(e.currentTarget,async()=>{const cv=await sheet(hide),b=await new Promise(r=>cv.toBlob(r,"image/png"));if(!b)throw new Error("이미지 없음");await gCapDownload(b,(cfg.title||"문답").replace(/[\\/:*?"<>|]/g,"")+" 결산서.png")});
  if(q("[data-s2]"))q("[data-s2]").onclick=e=>run(e.currentTarget,async b=>{for(let i=0;i<mk.length;i++){b.textContent=(i+1)+" / "+mk.length;await exportPng(mk[i],"qa");await new Promise(r=>setTimeout(r,700))}});
  q("[data-s3]").onclick=e=>run(e.currentTarget,()=>buildBackup());
  try{await pre()}catch(e){console.error(e);if(q(".sv"))q(".sv").hidden=true}}

/* ---------- 6. 결산서 이미지 (가로 1080px) ---------- */
async function sheet(hidden){const {s}=await load(),C=theme(),K=1080/390,W=390,TX=21,TW=348,PD=24,IW=TW-PD*2,X=TX+PD,R=X+IW,ord=order();
  const N=i=>nm(i,hidden),A=ord[0],B=ord[1];
  try{await Promise.all([400,500,700,900].map(w=>document.fonts.load(w+' 30px "Noto Sans KR"',"결산서 답변 대화 모은 것 0123456789 "+both(hidden)+(cfg.title||""))))}catch(e){}
  const cvr=cover(C,hidden),art=await loadImg(cvr.svg?"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(cvr.svg):cvr.img);
  const row=(k,v,sub)=>({t:"row",k,v:String(v),sub}),two=(k,o,u)=>!s.solo&&(o[A]||o[B])?{t:"duo",k,a:o[A]||0,b:o[B]||0,u}:null,yes=(c,x)=>c?x:null;
  const secs=[
   {h:"답변",r:[row(s.solo?"답한 날":"둘 다 답한 날",s.both+"일"),yes(s.streak.n>1,row("가장 길게 이어진 날",s.streak.n+"일 연속","DAY "+s.streak.a+"부터 DAY "+s.streak.b+"까지")),two("쓴 글자",s.chars,"자"),yes(s.charSum,row(s.solo?"쓴 글자":"둘이 합치면",num(s.charSum)+"자",s.charSum>=400?"200자 원고지로 약 "+num(Math.round(s.charSum/200))+"장":"")),yes(s.long,s.long&&row("가장 긴 답변",N(s.long.i)+" · "+num(s.long.l)+"자","DAY "+s.long.n+" "+Q[s.long.n-1])),yes(s.short,s.short&&row("가장 짧은 답변",N(s.short.i)+" · "+s.short.l+"자","DAY "+s.short.n+" "+Q[s.short.n-1])),yes(s.same.length,row("같은 낱말로 통한 날",s.same.length+"일")),yes(s.rush,row("긴급 송부",s.rush+"번")),yes(s.late,row("지각 송부",s.late+"번"))]},
   {h:"대화",r:s.chat?[{t:"big",v:num(s.chat),u:"번 주고받았어요"},{t:"bars"},two("보낸 말",s.msg,"번"),two("먼저 말 건 날",s.first,"일"),row("수다가 몰린 시간",PART(s.ph)),yes(s.reply,row("답장까지 보통",span(s.reply))),yes(s.callSum,row("서로 이름을 부른 횟수",num(s.callSum)+"번")),yes(s.kk,row("함께 친 ㅋ",num(s.kk)+"개"))]:[]},
   {h:"모은 것",r:[yes(s.stamp,row("우표",s.stamp+"장")),yes(s.gift,row("오늘의 선물",s.gift+"개")),yes(s.sgN,row("특별한 선물",s.sgN+"개")),yes(s.dice,row("주사위",s.dice+"번",s.best?"최고 기록은 [d"+s.best.d+"]에서 나온 "+s.best.v:"")),yes(s.say,row("한마디",s.say+"개",s.linked?"서로 이어 쓴 한마디 "+s.linked+"번":""))]}]
   .map(x=>({...x,r:x.r.filter(Boolean)})).filter(x=>x.r.length);
  const HT={row:x=>x.sub?56:39,duo:()=>66,big:()=>60,bars:()=>132};
  const cvH=200,HD=cvH+104,secH=x=>24+30+x.r.reduce((h,r)=>h+HT[r.t](r),0)+20,FT=232,T0=26,H=T0+HD+secs.reduce((h,x)=>h+secH(x),0)+FT+64;
  const cv=document.createElement("canvas");cv.width=1080;cv.height=Math.round(H*K);const g=cv.getContext("2d");g.scale(K,K);g.textBaseline="alphabetic";
  const tx=(t,x,y,f,c,al)=>{g.font=f+" "+F;g.fillStyle=c;g.textAlign=al||"left";g.fillText(t,x,y)};
  const fit=(t,f,w)=>{g.font=f+" "+F;t=String(t);if(g.measureText(t).width<=w)return t;while(t&&g.measureText(t+"…").width>w)t=t.slice(0,-1);return t+"…"};
  const fitS=(t,wt,z,min,w)=>{while(z>min){g.font=wt+" "+z+"px "+F;if(g.measureText(t).width<=w)break;z--}return wt+" "+z+"px"};
  g.fillStyle=C.bg;g.fillRect(0,0,W,H);{let fx=null;try{fx=window.fxSnap&&window.fxSnap(1080,cv.height,K)}catch(e){}if(fx)g.drawImage(fx,0,0,W,H)}
  /* 종이: 칸마다 색을 바꾸고 절취선 자리에 구멍을 뚫어요 */
  const lay=document.createElement("canvas");lay.width=cv.width;lay.height=cv.height;const p=lay.getContext("2d");p.scale(K,K);
  const cutsY=[];let y=T0;p.fillStyle=C.paper;p.fillRect(TX,y,TW,HD+.5);y+=HD;secs.forEach((x,i)=>{cutsY.push(y);p.fillStyle=i%2?C.paper:C.paperd;p.fillRect(TX,y,TW,secH(x)+.5);y+=secH(x)});cutsY.push(y);p.fillStyle=secs.length%2?C.paper:C.paperd;p.fillRect(TX,y,TW,FT);const BOT=y+FT;
  if(art){const iw=art.naturalWidth||1044,ih=art.naturalHeight||1080,sc=Math.max(TW/iw,cvH/ih),dw=iw*sc,dh=ih*sc,py=cvr.svg?1:(cvr.y/100);p.save();p.beginPath();p.rect(TX,T0,TW,cvH);p.clip();p.drawImage(art,TX+(TW-dw)/2,T0+(cvH-dh)*py,dw,dh);p.restore();if(kind().art){p.fillStyle=C.paper;p.fillRect(TX,T0+cvH-1.5,TW,3)}}
  p.globalCompositeOperation="destination-out";cutsY.forEach(c=>[TX,TX+TW].forEach(x=>{p.beginPath();p.arc(x,c,11,0,7);p.fill()}));
  p.globalCompositeOperation="destination-in";rrect(p,TX,T0,TW,BOT-T0,12);p.fill();
  g.save();g.shadowColor="rgba(0,0,0,.3)";g.shadowBlur=14*K;g.shadowOffsetY=5*K;g.drawImage(lay,0,0,W,H);g.restore();
  g.strokeStyle=C.perf;g.lineWidth=2;g.setLineDash([6,5]);cutsY.forEach(c=>{g.beginPath();g.moveTo(TX+15,c);g.lineTo(TX+TW-15,c);g.stroke()});g.setLineDash([]);
  /* 머리 */
  y=T0+cvH;tx(fit(both(hidden),"700 14px",IW),W/2,y+26,"700 14px",C.mute,"center");tx(kind().sheet(s.last),W/2,y+63,"900 34px",C.text,"center");tx(fit(period()+" · "+(cfg.title||""),"400 13px",IW+16),W/2,y+86,"400 13px",C.mute,"center");y=T0+HD;
  for(const x of secs){const y0=y;y+=24+18;tx(x.h,X,y,"900 19px",C.text);y+=12;
    for(const r of x.r){const h=HT[r.t](r);
      if(r.t==="row"){const f=fitS(r.v,700,17,12,IW*.55);tx(r.v,R,y+25,f,C.text,"right");const vw=g.measureText(r.v).width;tx(r.k,X,y+25,"400 15px",C.text);const kw=g.measureText(r.k).width;g.strokeStyle=C.perf;g.lineWidth=1.6;g.lineCap="round";g.setLineDash([.1,4.5]);if(R-vw-8>X+kw+8){g.beginPath();g.moveTo(X+kw+8,y+21);g.lineTo(R-vw-8,y+21);g.stroke()}g.setLineDash([]);g.lineCap="butt";if(r.sub)tx(fit(r.sub,"400 13px",IW),X,y+45,"400 13px",C.mute)}
      else if(r.t==="duo"){tx(r.k,X,y+20,"400 15px",C.text);const w=Math.max(.3,Math.min(.7,r.a/(r.a+r.b)))*IW,b=(x0,ww,c,t,al)=>{g.fillStyle=c;g.fillRect(x0,y+27,ww,30);const f=fitS(t,700,14,9,ww-16);tx(t,al==="right"?x0+ww-9:x0+9,y+47,f,gOn(c),al)};b(X,w-1.5,C.pc[A],N(A)+" "+num(r.a)+r.u);b(X+w+1.5,IW-w-1.5,C.pc[B],N(B)+" "+num(r.b)+r.u,"right")}
      else if(r.t==="big"){tx(r.v,X,y+46,"900 50px",C.ink);const w=g.measureText(r.v).width;tx(r.u,X+w+6,y+46,"700 16px",C.text)}
      else{const mx=Math.max(...s.day),bw=IW/s.day.length,gap=Math.min(3,bw*.3);s.day.forEach((d,i)=>{const bh=Math.max(1.5,d/mx*88);g.fillStyle=i+1===s.peak?C.ink:gMixHex(C.paper,C.text,.4);g.fillRect(X+i*bw,y+100-bh,bw-gap,bh)});g.fillStyle=C.text;g.fillRect(X,y+100,IW,2);tx("DAY 1",X,y+120,"400 13px",C.mute);tx("DAY "+s.last,R,y+120,"400 13px",C.mute,"right");tx("DAY "+s.peak+"에 "+num(mx)+"번",W/2,y+120,"700 13px",C.ink,"center")}
      y+=h}
    y=y0+secH(x)}
  /* 꼬리: 칭호 · 소인 · 바코드 */
  tx(s.solo?"나에게 드리는 칭호":"두 사람에게 드리는 칭호",X,y+36,"400 14px",C.mute);tx(s.title.a,X,y+70,"900 28px",C.text);tx(s.title.b,X,y+104,"900 28px",C.text);tx(fit(s.title.why,"400 13px",IW),X,y+132,"400 13px",C.mute);
  const pm=await loadImg("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(mark(kind().stamp,ended()?"완주":"DAY "+s.last,gDate(s.last).slice(0,10),312,C.ink).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="450" font-family="Noto Sans KR,Apple SD Gothic Neo,Malgun Gothic,sans-serif" ')));
  if(pm){g.save();g.translate(R-52,y+64);g.rotate(-.2);g.globalAlpha=.85;g.drawImage(pm,-62,-43,124,86);g.restore()}
  cvBar(g,e8(),X+14,y+154,IW-28,38,C.text);tx(e8().split("").join("  "),W/2,y+209,"500 12px",C.mute,"center");
  g.globalAlpha=.75;tx(fit(cfg.title||"","400 13px",TW),W/2,H-26,"400 13px",C.on,"center");g.globalAlpha=1;return cv}

/* ---------- 7. 사이트에서 부르는 곳 ---------- */
window.RCP={ended,open:()=>{view="cards";return open()},calc,
  /* 홈 표지 맨 아래: 결산 버튼 (지난 문답 버튼은 그 아래 작은 버튼으로) */
  home:()=>ended()?'<button class="gcta" id="grcp" type="button">'+(partner()?"우리의 결산 보기":"결산 보기")+(typeof GAR!=="undefined"?GAR:"")+'</button>':"",
  wire:()=>{const b=document.getElementById("grcp");if(b)b.onclick=()=>{if(!usable()){gToastMsg("기록을 불러오는 중이에요 · 잠시 뒤 다시 눌러 주세요");return}window.RCP.open()}},
  /* HTML 백업에 넣을 결산서 그림. 못 만들면 빈 값 → 백업은 그대로 만들어요 */
  backup:async()=>{try{if(!ended())return"";return (await sheet(false)).toDataURL("image/jpeg",.9)}catch(e){console.warn("결산서를 백업에 넣지 못했어요",e);return""}}};
/* 미리 보기: 주소 끝 #recap. 문답을 연 뒤 한 번만 열려요 */
let hp=0;const hash=()=>{clearInterval(hp);if(location.hash!=="#recap")return;hp=setInterval(()=>{if(location.hash!=="#recap"){clearInterval(hp);return}
  let ok=false;try{ok=usable()&&!document.getElementById("roomApp").hidden}catch(e){}if(!ok)return;clearInterval(hp);try{history.replaceState(history.state,"",location.pathname+location.search)}catch(e){}setTimeout(()=>window.RCP.open(),600)},400)};
addEventListener("hashchange",hash);hash();
})();
