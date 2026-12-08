'use strict';
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let RND=Math.random;const R=(a,b)=>Math.floor(RND()*(b-a+1))+a,P=a=>a[R(0,a.length-1)];
const SH=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const LV=50,TN=['Beginner','Easy','Intermediate','Advanced','Expert','Master'];
const tier=l=>l<=5?0:l<=10?1:l<=15?2:l<=20?3:l<=30?4:5;
const B='<i class="bl">?</i>',M=s=>String(s).replace(/-/g,'−'),T=x=>`<b class="tl">${M(x)}</b>`;
const norm=s=>{s=String(s).trim().replace(/\s/g,'').replace(/[xX*]/g,'×').replace(/[−–]/g,'-');return/^-?\d+(\.\d+)?$/.test(s)?String(Number(s)):s};
const opts=a=>{const s=new Set([a]);let g=0;while(s.size<4&&g++<60)s.add(a+P([-1,1])*R(1,Math.max(2,Math.round(Math.abs(a)/5))));return SH([...s]).map(String)};

/* ---------- save data ---------- */
const DEF={unlocked:1,stars:{},best:{},hs:0,solved:0,wrong:0,bs:0,snd:true,prac:false,daily:{},ach:{}},fresh=()=>JSON.parse(JSON.stringify(DEF));
let SV;try{SV={...fresh(),...JSON.parse(localStorage.getItem('numbervault')||'{}')}}catch(e){SV=fresh()}
const save=()=>{try{localStorage.setItem('numbervault',JSON.stringify(SV))}catch(e){}};

/* ---------- sound (Web Audio, no assets) ---------- */
let AC;
function tone(f,d=.12,type='sine',v=.15,w=0){if(!SV.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+w;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const SFX={click:()=>tone(520,.06,'square',.05),tick:()=>tone(880,.05,'square',.05),bad:()=>tone(150,.28,'sawtooth',.14),
ok:()=>[523,659,784].forEach((f,i)=>tone(f,.14,'triangle',.18,i*.07)),
win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.18,i*.12)),
over:()=>[392,330,262,196].forEach((f,i)=>tone(f,.3,'sawtooth',.12,i*.18))};

/* ---------- kept puzzle generators ---------- */
const G={
seq(d){const t=Math.min(tier(d),3),s=R(1,9),p=d<6?R(1,3):R(2,4+d),g=R(1,3),c=R(1,9);let A=[],h;
 const mk=f=>[...Array(7)].map((_,i)=>f(i));
 const K=[
 [0,()=>{A=mk(i=>s+p*i);h=['Compare each term with the one before it.',`The same number is added each time: +${p}.`]}],
 [0,()=>{const m=d<8?2:R(2,3);A=mk(i=>(s%4+1)*m**i);h=['Each term grows faster than simple adding allows.',`Each term is multiplied by ${m}.`]}],
 [1,()=>{A=mk(i=>s+c*i+g*i*(i-1)/2);h=['Look at the gaps between terms. Do they change?',`The gaps themselves grow by ${g} each step.`]}],
 [1,()=>{A=mk(i=>s+(i>>1)*(p+c)+(i%2)*p);h=['Two different steps take turns.',`The steps alternate: +${p}, +${c}.`]}],
 [1,()=>{A=[s,c];for(let i=2;i<7;i++)A.push(A[i-1]+A[i-2]);h=['Try combining neighbouring terms.','Each term is the sum of the two before it.']}],
 [2,()=>{A=mk(i=>(i+1)**2+c);h=['Compare the terms with perfect squares.',`Term n is n² + ${c}.`]}],
 [2,()=>{A=mk(i=>i%2?50-(c+2)*(i>>1):s+p*(i>>1));h=['Two sequences are woven together.','Terms 1, 3, 5 follow one rule; terms 2, 4, 6 follow another.']}],
 [2,()=>{const m=R(2,3);A=[s];for(let i=1;i<7;i++)A.push(A[i-1]*m+c);h=['Each term is built from the previous one in two steps.',`Multiply by ${m}, then add ${c}.`]}],
 [3,()=>{A=mk(i=>(i+1)**3+(i+1)*g);h=['The numbers grow very fast. Think of cubes.',`Term n is n³ + ${g}n.`]}],
 [3,()=>{A=[s];for(let i=1;i<7;i++)A.push(A[i-1]+i*i);h=['Look at the gaps. Are they familiar numbers?','The gaps are the squares 1, 4, 9, 16…']}]];
 P(K.filter(x=>x[0]<=t&&x[0]>=t-1))[1]();const len=t?6:5;
 return{q:'<div class="seq">'+A.slice(0,len).map(T).join('')+'<b class="tl blank">?</b></div><p class="sub">'+ak('seq')+'</p>',a:String(A[len]),h}},

pattern(d){const t=tier(d),F=[[(a,b)=>a+b,'adds the first two numbers'],[(a,b)=>a*b,'multiplies the first two numbers'],[(a,b)=>2*a+b,'doubles the first number, then adds the second'],[(a,b)=>a*b+a,'multiplies the two, then adds the first again'],[(a,b)=>a*a-b,'squares the first, then subtracts the second'],[(a,b)=>2*(a+b),'adds the first two, then doubles']];
 const[f,nm]=P(F.slice(0,Math.min(6,2+t))),m=4+(d>>2),rows=[0,1,2].map(()=>{const a=R(2,m),b=R(1,m);return[a,b,f(a,b)]});
 if(rows.some(r=>r[2]<0))return null;
 if(F.some(([g])=>g!==f&&[0,1].every(i=>g(rows[i][0],rows[i][1])==rows[i][2])&&g(rows[2][0],rows[2][1])!=rows[2][2]))return null;
 return{q:'<div class="grid3">'+rows.map((r,i)=>r.map((x,j)=>i==2&&j==2?B:T(x)).join('')).join('')+'</div><p class="sub">'+ak('pattern')+'</p>',a:String(rows[2][2]),h:['The third number in each row is built from the first two.',`The rule ${nm}.`]}},

rule(d){const t=tier(d),a=R(2,d<12?3:4+(t>>1)),b=R(1,d<12?5:9),
 RL=[[x=>a*x+b,`Step one is multiplying by ${a}.`],[x=>a*x-b%4-1,`Step one is multiplying by ${a}.`],[x=>x*x+b,'Step one squares the input.'],[x=>x*(x+a),'The output is the input times a slightly bigger number.'],[x=>a*(+String(x)[0]+ +String(x)[1]),'Split the input into its digits first.']],
 [f,h2]=P(RL.slice(t>2?2:0,t==1?2:t==2?3:5)),dig=f===RL[4][0],lin=f===RL[0][0]||f===RL[1][0],
 xs=SH(dig?[...Array(50)].map((_,i)=>i+10):[...Array(11)].map((_,i)=>i+2)).slice(0,4),ex=xs.slice(0,3),y=ex.map(f);
 if(!lin&&(y[1]-y[0])*(ex[2]-ex[0])==(y[2]-y[0])*(ex[1]-ex[0]))return null;
 return{q:'<div class="mach">'+ex.map(x=>`<div>${T(x)}<span>→</span>${T(f(x))}</div>`).join('')+`<div>${T(xs[3])}<span>→</span>${B}</div></div><p class="sub">${ak('rule')}</p>`,a:String(f(xs[3])),h:['Compare each input with its output. What happens every time?',h2]}},

riddle(d){const T6=[
 ()=>{const y=R(3,15+d),x=y+R(2,12);return{q:`Two numbers add up to ${x+y} and differ by ${x-y}. What is the larger number?`,a:x,h:['Add the sum and the difference together.',`That gives ${2*x}, which is twice the larger number.`]}},
 ()=>{const x=R(5,30+d);return{q:`The sum of three consecutive numbers is ${3*x+3}. What is the largest of them?`,a:x+2,h:['The middle number is the average of the three.',`Divide ${3*x+3} by 3 to find the middle one.`]}},
 ()=>{const x=R(3,12+(d>>2));return{q:`The product of two consecutive positive numbers is ${x*(x+1)}. What is the larger one?`,a:x+1,h:['Both numbers are close to the square root of the product.',`The smaller one is ${x}.`]}},
 ()=>{const b=R(3,12),k=R(2,4),y=R(2,6),S=(k+1)*b+2*y;return{q:`Mia is ${k} times as old as her brother. In ${y} years their ages add up to ${S}. How old is Mia now?`,a:k*b,h:[`Right now their ages add up to ${S-2*y}.`,`Mia's age is ${k} parts out of ${k+1} equal parts.`]}},
 ()=>{const a=R(2,9),b=R(2,9);return{q:`A jar holds only 5¢ and 10¢ coins: ${a+b} coins worth ${10*a+5*b}¢ in total. How many are 10¢ coins?`,a:a,h:['If every coin were 5¢, what would the total be?',`All 5¢ would make ${5*(a+b)}¢. Each 10¢ coin adds 5¢ extra.`]}},
 ()=>{const b=R(2,9),c=R(2,9);return{q:`Three times a number minus ${b} equals twice the number plus ${c}. What is the number?`,a:b+c,h:['Subtract two times the number from both sides.',`You are left with: the number − ${b} = ${c}.`]}}];
 const r=P(T6)();return{q:`<p class="rid">${r.q}</p>`,a:String(r.a),h:r.h}},

logic(d){const big=d>15,lo=big?100:10,hi=big?999:99,N=R(lo,hi),dg=n=>[...String(n)].reduce((s,c)=>s+ +c,0),L=N-R(4,30),H=N+R(4,30),td=Math.floor(N/10)%10;
 const C=SH([...[3,4,5,6,7,9,11].map(m=>N%m==0?[n=>n%m==0,'is a multiple of '+m]:[n=>n%m!=0,'is not a multiple of '+m]),
  [n=>n%2==N%2,'is '+(N%2?'odd':'even')],[n=>dg(n)==dg(N),'has digits that add up to '+dg(N)],[n=>n>L,'is greater than '+L],[n=>n<H,'is less than '+H],[n=>Math.floor(n/10)%10==td,`has ${td} as its tens digit`]]);
 let left=[...Array(hi-lo+1)].map((_,i)=>i+lo);const use=[];
 for(const c of C){if(left.length==1||use.length>6)break;const nl=left.filter(c[0]);if(nl.length<left.length){left=nl;use.push(c)}}
 if(left.length!=1||left[0]!=N||use.length<2)return null;
 return{q:'<p class="sub">'+ak('logic')+'</p><ul class="cl">'+use.map(c=>`<li>It ${c[1]}</li>`).join('')+'</ul>',a:String(N),h:['Start with the clue that rules out the most numbers.',`The number lies between ${N-R(2,8)} and ${N+R(2,8)}.`]}}
};

/* ===== figure art (inline SVG) ===== */
const COL=['#ef6f5e','#35c9b8','#ffa24c','#6a3fb5','#3d8bfd','#9ccc3d'],CN=['coral','turquoise','orange','purple','blue','green'],SN=['circle','triangle','square','pentagon','star'];
const pts=(n,r,rot=-90)=>[...Array(n)].map((_,i)=>{const a=(rot+360/n*i)*Math.PI/180;return(20+r*Math.cos(a)).toFixed(1)+','+(20+r*Math.sin(a)).toFixed(1)}).join(' ');
const STAR=[...Array(10)].map((_,i)=>{const a=(-90+36*i)*Math.PI/180,r=i%2?7.5:18;return(20+r*Math.cos(a)).toFixed(1)+','+(20+r*Math.sin(a)).toFixed(1)}).join(' ');
const SF=c=>`fill="${COL[c]}" stroke="#14313b" stroke-width="2.5" stroke-linejoin="round"`;
const shp=(k,c,mk=0)=>`<svg viewBox="0 0 40 40" class="fg">${k==0?`<circle cx="20" cy="20" r="15" ${SF(c)}/>`:k==2?`<rect x="6" y="6" width="28" height="28" rx="4" ${SF(c)}/>`:`<polygon points="${k==1?pts(3,19):k==3?pts(5,18):STAR}" ${SF(c)}/>`}${mk==1?'<circle cx="20" cy="21" r="4.5" fill="#fff3dc"/>':mk==2?'<circle cx="20" cy="21" r="5.5" fill="none" stroke="#fff3dc" stroke-width="2.5"/>':''}</svg>`;
const ngon=(n,c,rot)=>`<svg viewBox="0 0 40 40" class="fg" style="transform:rotate(${rot}deg)"><polygon points="${pts(n,18)}" ${SF(c)}/></svg>`;

/* ===== tap-to-fill grid shared by magic squares and figure grids ===== */
function gridPuz(n,init,pal,uniq,ok,sub){const g=[...init],fx=init.map(Boolean);let sel=-1;const nx=()=>g.findIndex((v,i)=>!fx[i]&&!v);
 const draw=r=>{const u=new Set(g);r.innerHTML=`<div class="gb" style="--n:${n}">${g.map((v,i)=>`<button class="gc${fx[i]?' fx':''}${i==sel?' sel':''}" data-i="${i}">${v?(pal.find(p=>p[0]==v)||[0,v])[1]:''}</button>`).join('')}</div><div class="pal">${pal.filter(p=>!uniq||!u.has(p[0])).map(p=>`<button class="pk" data-v="${p[0]}">${p[1]}</button>`).join('')}</div><p class="sub">${sub}</p><p class="note">It checks itself when every cell is filled.</p>`};
 return{q:'',bind:r=>{sel=nx();draw(r);r.onclick=e=>{const c=e.target.closest('.gc'),k=e.target.closest('.pk');
  if(c){const i=+c.dataset.i;if(fx[i])return;if(i==sel&&g[i])g[i]=0;sel=i;SFX.click();draw(r)}
  else if(k){if(sel<0||fx[sel])sel=nx();if(sel<0)return;g[sel]=+k.dataset.v;SFX.click();sel=nx();draw(r);if(g.every(Boolean))judge(ok(g))}}},chk:()=>g.every(Boolean)?ok(g):null}}

/* ===== matchstick helpers: 7-segment digits, + and - signs ===== */
const SEG=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'].map(s=>[...'abcdefg'].map(c=>+s.includes(c)));
const SG=[[5,2,31,2],[34,5,34,32],[34,38,34,65],[5,68,31,68],[2,38,2,65],[2,5,2,32],[5,35,31,35]];
const MS=[];[6,100,176].forEach(X=>SG.forEach(s=>MS.push([s[0]+X,s[1]+15,s[2]+X,s[3]+15])));MS.push([64,50,88,50],[76,38,76,62]);
const dig=a=>{const k=SEG.findIndex(s=>s.every((v,i)=>v==a[i]));return k<0?null:k};
const parse=s=>{const x=dig(s.slice(0,7)),y=dig(s.slice(7,14)),z=dig(s.slice(14,21)),op=s[21]?(s[22]?'+':'-'):null;return x==null||y==null||z==null||!op?null:{x,y,z,op}};
const holds=s=>{const e=parse(s);return!!e&&(e.op=='+'?e.x+e.y:e.x-e.y)==e.z};
const mvs=s=>{const o=[];s.forEach((a,i)=>{if(a)s.forEach((b,j)=>{if(!b){const t=[...s];t[i]=0;t[j]=1;o.push(t)}})});return o};
const msvg=(st,lift)=>'<svg class="ms-svg" viewBox="0 0 220 100">'+MS.map((l,i)=>`<line data-s="${i}" x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" class="ms ${st[i]?'on':'off'}${i==lift?' lift':''}"/>${st[i]?`<circle cx="${l[0]}" cy="${l[1]}" r="4.5" class="mh"/>`:''}`).join('')+'<line class="eqs" x1="150" y1="44" x2="172" y2="44"/><line class="eqs" x1="150" y1="58" x2="172" y2="58"/></svg>';

/* ===== spatial helpers: polyominoes ===== */
const nrm=c=>{const a=Math.min(...c.map(x=>x[0])),b=Math.min(...c.map(x=>x[1]));return c.map(([r,q])=>[r-a,q-b]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])};
const ky=c=>nrm(c).join(';'),rt90=c=>nrm(c.map(([r,q])=>[q,-r])),mir=c=>nrm(c.map(([r,q])=>[r,-q]));
const turn=(c,k)=>{for(let i=0;i<k;i++)c=rt90(c);return c};
const nbs=c=>{const s=new Set(c.map(x=>x+'')),o=[];c.forEach(([r,q])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const t=[r+a,q+b];if(!s.has(t+'')&&t[0]>=0&&t[0]<4&&t[1]>=0&&t[1]<4)o.push(t)}));return o};
const pxs=(c,f='#7a4de0')=>`<svg viewBox="0 0 48 48" class="px">${c.map(([r,q])=>`<rect x="${4+q*10}" y="${4+r*10}" width="9" height="9" rx="2" fill="${f}"/>`).join('')}</svg>`;

/* ===== curated brain teasers: [question, answer, hint 1, hint 2] ===== */
const TZ=[
['A farmer has 17 sheep. All but 9 run away. How many are left?',9,'Read "all but 9" very carefully.','"All but 9" means 9 stayed behind.'],
['A clock takes 6 seconds to strike 4 o\'clock (first strike to last). How many seconds to strike 7 o\'clock?',12,'Count the gaps between strikes, not the strikes.','4 strikes have 3 gaps, so each gap is 2 seconds. 7 strikes have 6 gaps.'],
['A bat and a ball cost 110 cents together. The bat costs 100 cents more than the ball. How many cents is the ball?',5,'The bat is not simply 100 cents.','If the ball is b, the bat is b + 100, so 2b + 100 = 110.'],
['5 machines make 5 gadgets in 5 minutes. How many minutes do 100 machines need to make 100 gadgets?',5,'How long does ONE machine take to make ONE gadget?','Each machine makes a gadget in 5 minutes, whatever the number of machines.'],
['A lily patch doubles in size every day and covers the whole lake on day 48. On which day did it cover half the lake?',47,'Think about the day before the lake was full.','Doubling means one day earlier it was exactly half.'],
['You overtake the runner in 2nd place. What place are you in now?',2,'Who did you pass, and who is still ahead?','You took the place of the runner you passed.'],
['How many months of the year have 28 days?',12,'The question says "have", not "have only".','Every month has at least 28 days.'],
['A doctor gives you 3 pills, one every 30 minutes, starting now. How many minutes until you have taken all three?',60,'You take the first pill right away.','Two waiting gaps of 30 minutes.'],
['Divide 30 by one half, then add 10. What do you get?',70,'Dividing by a half is not the same as halving.','30 ÷ ½ = 60.'],
['How many months have at least 30 days?',11,'Only one month is short.','Every month except February.'],
['A rope ladder hangs over a ship\'s side with rungs 30 cm apart; 10 rungs are visible. The tide rises 90 cm. How many rungs are visible now?',10,'What happens to the ship when the water rises?','The ship floats up with the water.'],
['Two coins add up to 30 cents and one of them is not a nickel. How many cents is the coin that is not a nickel?',25,'"One is not a nickel" does not say the other is not.','A quarter and a nickel: the other one is a nickel.']];

Object.assign(G,{
missingFig(d){const sp=SH([0,1,2,3,4]).slice(0,3),cp=SH([0,1,2,3,4,5]).slice(0,3),mp=SH([0,1,2]),mk=d>=10,a2=d>=3,cell=(r,c)=>({s:sp[(r+c)%3],c:a2?cp[(r+2*c)%3]:cp[0],m:mk?mp[r]:0}),ok=cell(2,2),all=[];
 sp.forEach(s=>cp.forEach(c=>(mk?mp:[0]).forEach(m=>all.push({s,c,m}))));
 const df=o=>(o.s!=ok.s)+(o.c!=ok.c)+(o.m!=ok.m),opt=SH([ok,...SH(all.filter(o=>df(o)>0)).sort((a,b)=>df(a)-df(b)).slice(0,3)]);
 const fits=o=>![cell(2,0),cell(2,1),cell(0,2),cell(1,2)].some(x=>x.s==o.s||(a2&&x.c==o.c))&&o.m==cell(2,0).m&&(a2||o.c==cp[0]);
 if(opt.filter(fits).length!=1||!fits(ok))return null;
 const cs=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=cell(r,c);cs.push(r==2&&c==2?'<div class="fc q">?</div>':`<div class="fc">${shp(x.s,x.c,x.m)}</div>`)}
 return{q:`<div class="fgrid">${cs.join('')}</div><p class="sub">${ak('missingFig')}</p>`,a:String(opt.indexOf(ok)),o:['0','1','2','3'],ol:opt.map(o=>shp(o.s,o.c,o.m)),h:['Look along each row and column. What never repeats?','Every row and column holds each shape '+(a2?'and each colour ':'')+'once'+(mk?'; the inner mark depends on the row.':'.')]}},

oddFig(d){const n=d<12?R(3,6):R(5,7),c=R(0,5),c2=[1,0,3,2,2,3][c],pos=R(0,5),m=n+(d<8?2:1),ez=d<=3;
 return{q:`<p class="sub">${ak('oddFig')}</p>`,a:String(pos),o:['0','1','2','3','4','5'],ol:[...Array(6)].map((_,i)=>ez?ngon(n,i==pos?c2:c,R(0,359)):ngon(i==pos?m:n,c,R(0,359))),h:ez?['Compare the colours first.',`Most of the figures are ${CN[c]}.`]:['Count the corners of each figure.',`Most of the figures have ${n} corners.`]}},

sym(d){const V=d<12?9:12,sy=SH([0,1,2,3,4]).slice(0,3),co=SH([0,1,2,3,4,5]).slice(0,3),ic=i=>shp(sy[i],co[i]),val=[R(1,V),R(1,V),R(1,V)];
 const ev=(t,v)=>t.reduce((s,x)=>s+(x.length>1?v[x[0]]*v[x[1]]:v[x[0]]),0),rt=()=>[...Array(R(2,d<10?3:4))].map(()=>[R(0,2)]),pt=()=>d>14&&R(0,2)==0?[[R(0,2),R(0,2)],[R(0,2)]]:rt();
 const es=d<10?[[[0],[0]],[[0],[1]],[[1],[2]]]:[pt(),pt(),pt()],rhs=es.map(t=>ev(t,val));let sol=0;
 for(let a=1;a<=V;a++)for(let b=1;b<=V;b++)for(let c=1;c<=V;c++)if(es.every((t,i)=>ev(t,[a,b,c])==rhs[i]))sol++;
 if(sol!=1)return null;
 const qt=pt(),row=t=>t.map(x=>x.length>1?ic(x[0])+'<span>×</span>'+ic(x[1]):ic(x[0])).join('<span>+</span>'),w=R(0,2);
 return{q:`<p class="sub">${ak('sym')}</p>`+es.map((t,i)=>`<div class="er">${row(t)}<span>=</span><b>${rhs[i]}</b></div>`).join('')+`<div class="er">${row(qt)}<span>=</span><b class="qm">?</b></div>`,a:String(ev(qt,val)),h:['Look for an equation that holds only one kind of figure.',`The ${CN[co[w]]} ${SN[sy[w]]} is worth ${val[w]}.`]}},

latin(d){const n=d<20?3:4,sy=SH([0,1,2,3,4]).slice(0,n),co=SH([0,1,2,3,4,5]).slice(0,n),pr=SH([...Array(n).keys()]),pc=SH([...Array(n).keys()]);
 const sol=[...Array(n*n)].map((_,i)=>1+(pr[Math.floor(i/n)]+pc[i%n])%n);
 const cnt=g=>{const i=g.indexOf(0);if(i<0)return 1;let c=0;const r=Math.floor(i/n),q=i%n;for(let v=1;v<=n&&c<2;v++)if([...Array(n)].every((_,k)=>g[r*n+k]!=v&&g[k*n+q]!=v)){g[i]=v;c+=cnt(g);g[i]=0}return c};
 const init=[...sol],tg=n==3?(d<12?4:5):9+(d>30?1:0);let bl=0;
 for(const i of SH([...Array(n*n).keys()])){if(bl>=tg)break;const t=init[i];init[i]=0;if(cnt([...init])==1)bl++;else init[i]=t}
 if(bl<3)return null;
 const ok=g=>[...Array(n)].every((_,i)=>{const r=new Set(),c=new Set();for(let k=0;k<n;k++){r.add(g[i*n+k]);c.add(g[k*n+i])}return r.size==n&&c.size==n});
 return{...gridPuz(n,init,sy.map((s,i)=>[i+1,shp(s,co[i])]),false,ok,ak('latin')),h:['No figure may repeat in any row or column.','Start with a row or column that has only one gap.']}},

pyramid(d){const BM=8+(d>>3),b=[0,1,2,3].map(()=>R(1,BM)),f=t=>{const x=[...t,t[0]+t[1],t[1]+t[2],t[2]+t[3]];x.push(x[4]+x[5],x[5]+x[6]);x.push(x[7]+x[8]);return x};
 const v=f(b),idx=SH([...Array(10).keys()]),ask=idx[0],shown=idx.slice(1,d<16?6:5),vals=new Set();
 for(let a=1;a<=BM;a++)for(let c=1;c<=BM;c++)for(let e=1;e<=BM;e++)for(let g=1;g<=BM;g++){const x=f([a,c,e,g]);if(shown.every(i=>x[i]==v[i])){vals.add(x[ask]);if(vals.size>1)return null}}
 if(vals.size!=1)return null;
 const cell=i=>i==ask?'<b class="pc q">?</b>':shown.includes(i)?`<b class="pc">${v[i]}</b>`:'<b class="pc u"></b>';
 return{q:`<div class="pyr">${[[9],[7,8],[4,5,6],[0,1,2,3]].map(r=>`<div>${r.map(cell).join('')}</div>`).join('')}</div><p class="sub">${ak('pyramid')}</p>`,a:String(v[ask]),h:['Each block is the sum of the two directly below it.','Subtract to go downwards: a block minus one neighbour gives the other.']}},

magic(d){let g=[[2,7,6],[9,5,1],[4,3,8]];const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());for(let i=R(0,3);i--;)g=rot(g);if(R(0,1))g=g.map(r=>[...r].reverse());
 const m=d>25?R(2,3):1,k=d>5?R(0,Math.min(12,d)):0,f=g.flat().map(x=>x*m+k),S_=15*m+3*k,nb=Math.min(7,3+((d-8)>>3)),bl=SH([...Array(9).keys()]).slice(0,nb),miss=bl.map(i=>f[i]).sort((a,b)=>a-b);
 const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];let cnt=0;
 const perm=(a,o=[])=>{if(!a.length){const t=[...f];bl.forEach((i,j)=>t[i]=o[j]);if(L.every(l=>l.reduce((s,i)=>s+t[i],0)==S_))cnt++;return}a.forEach((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)],[...o,x]))};
 perm(miss);if(cnt!=1)return null;
 return{...gridPuz(3,f.map((v,i)=>bl.includes(i)?0:v),miss.map(v=>[v,v]),true,t=>L.every(l=>l.reduce((s,i)=>s+t[i],0)==S_),ak('magic')),h:['Rows, columns and both diagonals share one total. Which line has just one gap?',`The magic total is ${S_}.`]}},

match(d){const M2=d>=26?2:1;let T,Q=null;
 for(let a=0;a<500&&!Q;a++){const op=R(0,1)?'+':'-',x=R(0,9),y=R(0,9),z=op=='+'?x+y:x-y;if(z<0||z>9)continue;
  T=[...SEG[x],...SEG[y],...SEG[z],1,op=='+'?1:0];let s=T;for(let i=0;i<M2;i++)s=P(mvs(s));
  if(parse(s)&&!holds(s)){const one=mvs(s).some(holds);if(M2==1?one:!one&&mvs(s).some(t=>mvs(t).some(holds)))Q=s}}
 if(!Q)return null;
 const zn=i=>i<7?'first number':i<14?'second number':i<21?'answer':'sign',tk=[...new Set(Q.map((v,i)=>v&&!T[i]?zn(i):null).filter(Boolean))],gv=[...new Set(Q.map((v,i)=>!v&&T[i]?zn(i):null).filter(Boolean))];
 const p={q:'',auto:true,h:['Find the digit or sign that is closest to being right.',`Take a stick from the ${tk.join(' and ')} and place it in the ${gv.join(' and ')}.`]};
 p.bind=r=>{let st=[...Q],lift=-1,mv=0;const draw=()=>r.innerHTML=`<p class="sub">${ak('match').replace('N',M2+' matchstick'+(M2>1?'s':''))}</p>${msvg(st,lift)}<p class="note">Tap a stick to lift it, then tap an empty spot. Moves: ${mv} / ${M2}</p>`;
  p.reset=()=>{st=[...Q];lift=-1;mv=0;draw()};draw();
  r.onclick=e=>{const l=e.target.closest('[data-s]');if(!l||!S.run||S.locked)return;const i=+l.dataset.s;
   if(lift<0){if(st[i]){lift=i;SFX.click();draw()}}else if(i==lift){lift=-1;draw()}else if(st[i]){lift=i;draw()}
   else{st[i]=1;st[lift]=0;lift=-1;mv++;SFX.click();draw();if(mv>=M2)judge(holds(st))}}};
 return p},

rot(d){const mode=d>=30&&R(0,1)?1:0;let sh=[[1,1]];const grow=P([5,5,6]);
 while(sh.length<grow){const n=nbs(sh);if(!n.length)return null;sh.push(P(n))}
 sh=nrm(sh);const A=new Set([0,1,2,3].map(i=>ky(turn(sh,i)))),Bm=new Set([0,1,2,3].map(i=>ky(turn(mir(sh),i))));
 if([...A].some(k=>Bm.has(k))||A.size<4)return null;
 const good=mode?Bm:A,tw=c=>{const i=R(0,c.length-1),rest=c.filter((_,j)=>j!=i),n=nbs(rest);return n.length?nrm([...rest,P(n)]):c};
 const cor=mode?turn(mir(sh),R(0,3)):turn(sh,R(1,3)),pool=[turn(mode?sh:mir(sh),R(0,3)),tw(sh),tw(mir(sh)),tw(turn(sh,R(1,3)))].map(c=>mode?c:c);
 const wrong=[],seen=new Set([ky(cor)]);for(const c of pool){if(!good.has(ky(c))&&!seen.has(ky(c))){wrong.push(c);seen.add(ky(c))}}
 if(wrong.length<3)return null;
 const opt=SH([cor,...wrong.slice(0,3)]);if(opt.filter(c=>good.has(ky(c))).length!=1)return null;
 return{q:`<div class="tgt">${pxs(sh)}</div><p class="sub">${mode?ak('mirrorOpt'):ak('rot')}</p>`,a:String(opt.indexOf(cor)),o:['0','1','2','3'],ol:opt.map(c=>pxs(c)),h:mode?['A mirror image flips left and right.','Rotating a shape never changes its handedness; a mirror image does.']:['Turning a shape never flips it. Follow the longest arm.','Some options are mirror images, others have a block moved.']}},

teaser(d){const t=P(TZ);return{q:`<p class="rid">${t[0]}</p>`,a:String(t[1]),h:[t[2],t[3]]}}
});

/* ===== question wording (several phrasings per puzzle type) ===== */
const ASK={
oddFig:['Which figure does not belong?','Spot the odd one out!','One of these is not like the others. Tap it!','Find the intruder in the group.'],
missingFig:['Which figure completes the grid?','Find the piece that fits the empty square.','What belongs in the ? square?','Pick the figure that finishes the pattern.'],
nextFig:['What comes next in the row?','Which figure continues the pattern?','Find the next figure in the chain.'],
seq:['What comes next?','Find the number that continues the sequence.','Crack the rule: what is the next number?'],
pattern:['Every row follows the same rule.','Crack the row rule, then fill the ?','The same secret rule hides in every row.'],
rule:['The machine applies the same rule every time.','Discover the machine\'s secret rule.','What does the machine turn the last number into?'],
logic:['Find the mystery number.','Which number fits every clue?','Use the clues to catch the hidden number.'],
pyramid:['Each block is the sum of the two blocks beneath it.','Climb the pyramid: the two blocks below add up to the block above.','Work out the missing block.'],
magic:['Every row, column and diagonal must add up to the same total.','Complete the magic square.','Fill the gaps so every line shares one total.'],
latin:['Every row and column needs each figure exactly once.','Fill the grid: no figure may repeat in a row or column.','Complete the figure grid.'],
rot:['Which figure is this one, just turned?','Which option is the same piece, rotated?','Find the turned copy of the target piece.'],
mirrorOpt:['Which figure is a mirror image of this one?','Which option is the flipped twin?','Find the reflection of the target piece.'],
match:['Move N to make the equation true.','Fix the equation: move N.','Make the sum correct by moving N.','Rearrange N to repair the equation.'],
sym:['Each figure hides a number. What is the last line worth?','Crack the figure values to solve the last line.','Find what the last row equals.'],
pipe:['Turn the pipes so water flows from the drop to the sprout.','Rotate the tiles to connect the water to the plant.','Tap pipes to guide the water all the way across.'],
slide:['Slide the tiles into order, with the gap last.','Put the numbers back in order: 1, 2, 3…','Unscramble the tiles by sliding them into the gap.'],
lights:['Light every lamp!','Switch all the lamps on.','Turn the whole board bright.'],
fit:['Fill the board with all the pieces.','Build the shape: every piece must fit, no gaps.','Pack the pieces into the board.'],
mirror:['Complete the mirror image.','Fold along the dashed line: paint the matching squares.','Make the picture symmetrical.'],
arrange:['Arrange the tiles to make the equation true.','Fill the boxes so the sum comes out right.','Place the numbers to balance the equation.'],
twist:['Turn the piece until it matches the target.','Rotate your piece to copy the target.','Make your piece look exactly like the target.']};
const ak=k=>P(ASK[k]);

/* ===== helpers for hands-on puzzles ===== */
const pcx=(cells,cs,col)=>{const h=Math.max(...cells.map(x=>x[0]))+1,w=Math.max(...cells.map(x=>x[1]))+1;return`<div class="pcx" style="width:${w*cs}px;height:${h*cs}px">${cells.map(([r,c])=>`<i style="left:${c*cs}px;top:${r*cs}px;width:${cs}px;height:${cs}px;background:${col}"></i>`).join('')}</div>`};
const part=(h,w,k)=>{for(let t=0;t<300;t++){const own=Array(h*w).fill(-1);let pc=0,ok=true;
 for(let s=0;s<h*w&&ok;s++){if(own[s]>=0)continue;const cells=[s];own[s]=pc;
  while(cells.length<k){const o=[];cells.forEach(i=>{const r=i/w|0,c=i%w;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const y=r+a,x=c+b;if(y>=0&&x>=0&&y<h&&x<w&&own[y*w+x]<0)o.push(y*w+x)})});
   if(!o.length){ok=false;break}const x=P(o);own[x]=pc;cells.push(x)}
  pc++}
 if(ok)return own}return null};

Object.assign(G,{
nextFig(d){const sp=SH([0,1,2,3,4]),cp=SH([0,1,2,3,4,5]),t=d<10?0:d<18?1:2,
 f=t==0?i=>({s:sp[i%3],c:cp[0],m:0}):t==1?i=>({s:sp[i%3],c:cp[i%2],m:0}):i=>({s:sp[i%3],c:cp[(i>>1)%3],m:0}),key=o=>o.s+'.'+o.c+'.'+o.m,ok=f(5);
 const cand=[f(3),f(4),f(6),f(7),{...ok,c:cp[(cp.indexOf(ok.c)+1)%6]},{...ok,s:sp[3]}],seen=new Set([key(ok)]),ds=[];
 for(const o of SH(cand)){if(!seen.has(key(o))){seen.add(key(o));ds.push(o)}}
 if(ds.length<3)return null;
 const opt=SH([ok,...ds.slice(0,3)]);
 return{q:`<p class="sub">${ak('nextFig')}</p><div class="fseq">${[0,1,2,3,4].map(i=>`<div class="fc">${shp(f(i).s,f(i).c,0)}</div>`).join('')}<div class="fc q">?</div></div>`,a:String(opt.indexOf(ok)),o:['0','1','2','3'],ol:opt.map(o=>shp(o.s,o.c,0)),
  h:t==0?['The shapes repeat in a loop.','The loop has 3 shapes, so the 4th figure repeats the 1st.']:t==1?['Two things change at different speeds: shape and colour.','Shapes loop every 3 figures; colours swap every figure.']:['Shape loops every 3 figures; colour changes more slowly.','The same colour stays for two figures in a row.']}},

pipe(d){const n=d<6?3:d<14?4:5,D=[[-1,0,1],[0,1,2],[1,0,4],[0,-1,8]],bt=(a,b)=>D.find(x=>a[0]+x[0]==b[0]&&a[1]+x[1]==b[1])[2],op=b=>((b<<2)|(b>>2))&15,rt=m=>((m<<1)|(m>>3))&15;
 let path=null,r0=0,r1=0;
 for(let a=0;a<60&&!path;a++){r0=R(0,n-1);r1=R(0,n-1);const seen=new Set([r0*n]),p=[[r0,0]],minL=n+(n>3?2:0);let steps=0;
  const go=()=>{if(++steps>4000)return false;const[r,c]=p[p.length-1];if(r==r1&&c==n-1)return p.length>=minL;
   for(const[dr,dc]of SH(D)){const y=r+dr,x=c+dc;if(y<0||x<0||y>=n||x>=n||seen.has(y*n+x))continue;seen.add(y*n+x);p.push([y,x]);if(go())return true;p.pop();seen.delete(y*n+x)}return false};
  if(go())path=p}
 if(!path)return null;
 const base=[...Array(n*n)].map(()=>P([5,10,3,6,12,9,5,10,3,6,12,9,0]));
 path.forEach((c,i)=>{base[c[0]*n+c[1]]=(i?bt(c,path[i-1]):8)|(i<path.length-1?bt(c,path[i+1]):2)});
 let rc=[];const cur=i=>{let m=base[i];for(let k=0;k<rc[i]%4;k++)m=rt(m);return m},
 flow=()=>{const seen=new Set(),q=[],s=r0*n;if(cur(s)&8){seen.add(s);q.push(s)}
  while(q.length){const i=q.pop(),m=cur(i),r=i/n|0,c=i%n;D.forEach(([dr,dc,b])=>{if(!(m&b))return;const y=r+dr,x=c+dc;if(y<0||x<0||y>=n||x>=n)return;const j=y*n+x;if(!seen.has(j)&&(cur(j)&op(b))){seen.add(j);q.push(j)}})}return seen},
 done=()=>flow().has(r1*n+n-1)&&(cur(r1*n+n-1)&2)>0;
 let g=0;do{rc=base.map(()=>R(0,3))}while(done()&&g++<30);if(done())return null;
 const seg=m=>(m&1?'M20 20L20 -3':'')+(m&2?'M20 20L43 20':'')+(m&4?'M20 20L20 43':'')+(m&8?'M20 20L-3 20':'');
 const p={q:'',auto:true,h:['Water enters on the left at the drop and must leave on the right at the sprout. Start with the first pipe.',`The route passes through ${path.length} tiles. The first one is in row ${r0+1}.`]};
 p.bind=r=>{const upd=()=>{const f=flow();$$('.pz').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('wet',f.has(i));b.firstChild.style.transform=`rotate(${rc[i]*90}deg)`});const e=$('.pe.x');if(e)e.textContent=done()?'🌸':'🌱'};
  r.innerHTML=`<p class="sub">${ak('pipe')}</p><div class="pg" style="--n:${n+2}">`+[...Array(n)].map((_,y)=>`<i class="pe">${y==r0?'💧':''}</i>`+[...Array(n)].map((_,x)=>{const i=y*n+x;return`<button class="pz" data-i="${i}"><svg viewBox="0 0 40 40"><path d="${seg(base[i])}"/></svg></button>`}).join('')+`<i class="pe${y==r1?' x':''}">${y==r1?'🌱':''}</i>`).join('')+'</div><p class="note">Tap a pipe to turn it.</p>';
  upd();r.onclick=e=>{const b=e.target.closest('.pz');if(!b||!S.run||S.locked)return;rc[+b.dataset.i]++;SFX.click();upd();if(done())judge(true)}};
 return p},

slide(d){const C=3,Rw=d<10?2:3,n=C*Rw,nb=i=>{const r=i/C|0,c=i%C,o=[];if(r>0)o.push(i-C);if(r<Rw-1)o.push(i+C);if(c>0)o.push(i-1);if(c<C-1)o.push(i+1);return o};
 const st=[...Array(n).keys()].map(i=>(i+1)%n),k=d<10?4+(d>>1):6+(d>>2);let b=n-1,last=-1;
 for(let i=0;i<k;i++){const o=nb(b).filter(x=>x!=last),m=P(o.length?o:nb(b));[st[b],st[m]]=[st[m],st[b]];last=b;b=m}
 if(st.every((v,i)=>v==(i+1)%n))return null;
 const solved=()=>st.every((v,j)=>v==(j+1)%n),p={q:'',auto:true,h:['Slide tiles into the gap until the numbers read 1, 2, 3… with the gap at the end.','Fix the top row first, then work on the rest.']};
 p.bind=r=>{const draw=()=>r.innerHTML=`<p class="sub">${ak('slide')}</p><div class="sg" style="--c:${C}">${st.map((v,i)=>`<button class="sd${v?'':' e'}" data-i="${i}" style="background:${v?COL[v%6]:'none'}">${v||''}</button>`).join('')}</div><p class="note">Tap a tile next to the gap to slide it.</p>`;
  draw();r.onclick=e=>{const t=e.target.closest('.sd');if(!t||!S.run||S.locked)return;const i=+t.dataset.i,g=st.indexOf(0);if(nb(g).includes(i)){[st[g],st[i]]=[st[i],st[g]];SFX.click();draw();if(solved())judge(true)}}};
 return p},

lights(d){const n=d<30?3:4,tp=d<12?R(1,2):d<30?R(2,3):R(3,4),on=Array(n*n).fill(1),taps=SH([...Array(n*n).keys()]).slice(0,tp);
 const tg=(g,i)=>{const r=i/n|0,c=i%n;[i,...(r>0?[i-n]:[]),...(r<n-1?[i+n]:[]),...(c>0?[i-1]:[]),...(c<n-1?[i+1]:[])].forEach(j=>g[j]^=1)};
 taps.forEach(i=>tg(on,i));if(on.every(Boolean))return null;
 const p={q:'',auto:true,h:['Tapping a lamp flips it and the lamps right above, below, left and right of it.',`One tap that helps: row ${(taps[0]/n|0)+1}, column ${taps[0]%n+1}.`]};
 p.bind=r=>{const draw=()=>r.innerHTML=`<p class="sub">${ak('lights')}</p><div class="lg" style="--n:${n}">${on.map((v,i)=>`<button class="lb${v?' on':''}" data-i="${i}"></button>`).join('')}</div><p class="note">A tap flips the lamp and its four neighbours.</p>`;
  draw();r.onclick=e=>{const b=e.target.closest('.lb');if(!b||!S.run||S.locked)return;tg(on,+b.dataset.i);SFX.click();draw();if(on.every(Boolean))judge(true)}};
 return p},

mirror(d){const vert=R(0,1)==0,[a,b]=d<14?[3,2]:[4,3],rows=vert?a:2*b,cols=vert?2*b:a,n=rows*cols,src=i=>vert?(i%cols)<b:((i/cols|0)<b),
 mm=i=>{const r=i/cols|0,c=i%cols;return vert?r*cols+(cols-1-c):(rows-1-r)*cols+c},ids=[...Array(n).keys()],S1=ids.filter(src),col=COL[R(0,5)];
 const pat=Array(n).fill(0);S1.forEach(i=>pat[i]=R(0,9)<5?1:0);const cnt=S1.filter(i=>pat[i]).length;if(cnt<Math.ceil(S1.length*.4)||cnt>S1.length-1)return null;
 const tg=Array(n).fill(0);ids.filter(i=>!src(i)).forEach(i=>tg[i]=pat[mm(i)]);const st=Array(n).fill(0);
 const ok=()=>ids.every(i=>src(i)||st[i]==tg[i]),p={q:'',auto:true,h:['Imagine folding the picture along the dashed line: every filled square lands on its twin.',`You need to paint ${cnt} squares on the empty side.`]};
 p.bind=r=>{const draw=()=>r.innerHTML=`<p class="sub">${ak('mirror')}</p><div class="mr" style="--c:${cols};--col:${col}">${ids.map(i=>{const s=src(i),on=s?pat[i]:st[i],r_=i/cols|0,c_=i%cols,edge=vert?c_==b-1:r_==b-1;return`<button class="mc${on?' on':''}${s?' fx':''}${edge?vert?' mv':' mh':''}" data-i="${i}"></button>`}).join('')}</div><p class="note">Tap empty squares to paint them.</p>`;
  draw();r.onclick=e=>{const c=e.target.closest('.mc');if(!c||!S.run||S.locked)return;const i=+c.dataset.i;if(src(i))return;st[i]^=1;SFX.click();draw();if(ok())judge(true)}};
 return p},

arrange(d){const n=d<16?3:4,O=d<12?['+','×']:['+','-','×'],ev=(v,o)=>{const t=[v[0]];o.forEach((c,i)=>{c=='×'?t[t.length-1]*=v[i+1]:t.push(c=='+'?v[i+1]:-v[i+1])});return t.reduce((s,x)=>s+x,0)};
 const v=SH([2,3,4,5,6,7,8,9]).slice(0,n),o=[...Array(n-1)].map(()=>P(O)),T0=ev(v,o);if(T0<1)return null;
 const dec=SH([1,2,3,4,5,6,7,8,9].filter(x=>!v.includes(x)))[0],tiles=SH([...v,...(d>=8?[dec]:[])]),sl=Array(n).fill(-1);
 const p={q:'',auto:true,h:['Multiplication is worked out before addition and subtraction.',`The first box holds ${v[0]}.${d>=8?' One tile is a decoy.':''}`]};
 p.bind=r=>{const draw=()=>r.innerHTML=`<p class="sub">${ak('arrange')}</p><div class="bq">${sl.map((t,i)=>`<button class="bs${t>=0?' f':''}" data-s="${i}">${t>=0?tiles[t]:''}</button>${i<n-1?`<span>${o[i]=='-'?'−':o[i]}</span>`:''}`).join('')}<span>= ${T0}</span></div><div class="bk">${tiles.map((t,i)=>sl.includes(i)?'':`<button class="tl" data-t="${i}">${t}</button>`).join('')}</div>`;
  p.reset=()=>{sl.fill(-1);draw()};draw();
  r.onclick=e=>{if(!S.run||S.locked)return;const s=e.target.closest('.bs'),t=e.target.closest('[data-t]');
   if(s&&sl[+s.dataset.s]>=0){sl[+s.dataset.s]=-1;SFX.click();draw()}
   else if(t){const j=sl.indexOf(-1);if(j<0)return;sl[j]=+t.dataset.t;SFX.click();draw();if(!sl.includes(-1))judge(ev(sl.map(i=>tiles[i]),o)==T0)}}};
 return p},

twist(d){let sh=[[1,1]];while(sh.length<5){const n=nbs(sh);if(!n.length)return null;sh.push(P(n))}sh=nrm(sh);
 const A=new Set([0,1,2,3].map(i=>ky(turn(sh,i)))),Bm=new Set([0,1,2,3].map(i=>ky(turn(mir(sh),i))));if([...A].some(k=>Bm.has(k))||A.size<4)return null;
 const fl=d>=18&&R(0,1)==1,a=R(0,3),tgt=turn(fl?mir(sh):sh,a);if(!fl&&a==0)return null;
 let k=0,f=0;const cur=()=>turn(f?mir(sh):sh,k),p={q:'',auto:true,h:fl?['Turning never changes a shape into its mirror image.','The target is a mirror image: press Flip once, then turn the piece.']:['Tap your piece to turn it a quarter turn each time.','Follow the longest arm of the shape. Where must it point?']};
 p.bind=r=>{const draw=()=>r.innerHTML=`<p class="sub">${ak('twist')}</p><div class="tn"><div><small>Target</small>${pxs(tgt,'#b9a6ee')}</div><div><small>Yours</small><button class="you" data-a="">${pxs(cur(),'#7a4de0')}</button></div></div>${fl?'<button class="btn sm" id="flp">⇋ Flip</button>':''}<p class="note">Tap your piece to turn it.</p>`;
  draw();r.onclick=e=>{if(!S.run||S.locked)return;if(e.target.closest('.you'))k=(k+1)%4;else if(e.target.closest('#flp'))f^=1;else return;SFX.click();draw();if(ky(cur())==ky(tgt))judge(true)}};
 return p},

fit(d){const[h,w,k]=d<9?[2,3,3]:d<14?[3,3,3]:d<22?[3,4,4]:d<32?[4,4,4]:d<40?[4,5,5]:[5,5,5],own=part(h,w,k);if(!own)return null;
 const n=h*w/k,cols=SH([0,1,2,3,4,5]).slice(0,n),pcs=[...Array(n)].map((_,id)=>{const cells=[];own.forEach((o,i)=>{if(o==id)cells.push([i/w|0,i%w])});return{id,cells:nrm(cells),col:COL[cols[id]],cn:CN[cols[id]],at:null}});
 if(d>=9)pcs.forEach(q=>q.cells=turn(q.cells,R(0,3)));
 const p={q:'',auto:true,h:['Start with the piece that has the most awkward shape. It fits in the fewest places.',`The top-left square belongs to the ${pcs[own[0]].cn} piece.`]};
 p.bind=r=>{const cs=Math.max(34,Math.min(64,Math.floor(Math.min(r.clientWidth||320,340)/w))),ts=Math.max(22,Math.round(cs*.6));let dr=null;
  const occ=()=>{const o=Array(h*w).fill(-1);pcs.forEach(q=>{if(q.at)q.cells.forEach(([a,b])=>o[(q.at[0]+a)*w+q.at[1]+b]=q.id)});return o};
  const fits=(q,y,x,o)=>q.cells.every(([a,b])=>{const yy=y+a,xx=x+b;return yy>=0&&xx>=0&&yy<h&&xx<w&&o[yy*w+xx]<0});
  const draw=()=>{const o=occ();r.innerHTML=`<p class="sub">${ak('fit')}</p><div class="fitb" style="grid-template-columns:repeat(${w},${cs}px)">${o.map((id,i)=>`<b class="fcell${id>=0?' on':''}" data-i="${i}" style="${id>=0?'background:'+pcs[id].col:''}"></b>`).join('')}</div><div class="tray">${pcs.filter(q=>!q.at).map(q=>`<div class="fpc" data-id="${q.id}">${pcx(q.cells,ts,q.col)}</div>`).join('')}</div><p class="note">Tap a piece to turn it. Drag it onto the board. Tap a placed piece to take it back.</p>`};
  const spot=e=>{const bd=r.querySelector('.fitb').getBoundingClientRect(),q=dr.q,fw=Math.max(...q.cells.map(c=>c[1]))+1,fh=Math.max(...q.cells.map(c=>c[0]))+1,L=e.clientX-fw*cs/2,T=e.clientY-fh*cs-30;return{L,T,y:Math.round((T-bd.top)/cs),x:Math.round((L-bd.left)/cs)}};
  const mv=e=>{if(!dr||S.p!==p)return;if(!dr.moved&&Math.hypot(e.clientX-dr.sx,e.clientY-dr.sy)>8){dr.moved=true;dr.fl=document.createElement('div');dr.fl.className='fl';dr.fl.innerHTML=pcx(dr.q.cells,cs,dr.q.col);document.body.appendChild(dr.fl)}
   if(!dr.moved)return;const s=spot(e);dr.fl.style.left=s.L+'px';dr.fl.style.top=s.T+'px';const o=occ(),ok=fits(dr.q,s.y,s.x,o);$$('.fcell').forEach(c=>c.classList.remove('pv'));
   if(ok)dr.q.cells.forEach(([a,b])=>{const c=$$('.fcell')[(s.y+a)*w+s.x+b];if(c)c.classList.add('pv')})};
  const up=e=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);if(!dr)return;const x=dr;dr=null;if(x.fl)x.fl.remove();if(S.p!==p)return;
   if(x.moved){const s={...spotAt(x,e)};if(fits(x.q,s.y,s.x,occ())){x.q.at=[s.y,s.x];SFX.click()}else SFX.bad()}else{x.q.cells=rt90(x.q.cells);SFX.click()}
   draw();if(pcs.every(q=>q.at))judge(true)};
  const spotAt=(x,e)=>{dr=x;const s=spot(e);dr=null;return s};
  r.onpointerdown=e=>{if(!S.run||S.locked||dr)return;const t=e.target.closest('.fpc'),c=e.target.closest('.fcell.on');
   if(c){const q=pcs[occ()[+c.dataset.i]];q.at=null;SFX.click();draw();return}
   if(!t)return;e.preventDefault();dr={q:pcs[+t.dataset.id],sx:e.clientX,sy:e.clientY,moved:false};document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)};
  draw()};
 return p}
});

/* ===== categories, puzzle kinds and level planning ===== */
const CATS=[['🔢','Number Mysteries','Sequences, pyramids, equations'],['🔷','Figure & Shape','Spot, match and fit figures'],['🟪','Magic Squares','Every line, one total'],['🔧','Lines & Matchsticks','Move sticks, turn pipes'],['🎨','Visual Logic','Figures, lamps and secret values'],['🔄','Spatial','Turn, flip, slide and mirror'],['🔍','Hidden Patterns','Find the secret rule'],['💡','Brain Teasers','Careful reading beats fast math']];
const KD={oddFig:['Odd Figure Out',1,1,.9],pipe:['Pipe Flow',3,1,1.3],slide:['Slide Puzzle',5,2,1.4],missingFig:['Missing Figure',1,3,1.2],lights:['Lamp Lights',4,4,1.4],seq:['Number Sequence',0,5,1],fit:['Piece Fit',1,6,1.9],nextFig:['Next Figure',1,7,1],sym:['Figure Values',4,8,1.4],mirror:['Mirror Paint',5,9,1.3],arrange:['Equation Builder',0,10,1.5],pyramid:['Number Pyramid',0,11,1.3],magic:['Magic Square',2,11,1.6],teaser:['Brain Teaser',7,12,1.1],pattern:['Row Rule',6,13,1.1],rule:['Number Machine',6,14,1.2],riddle:['Math Riddle',7,15,1.2],latin:['Figure Grid',4,15,1.4],match:['Matchsticks',3,16,1.4],twist:['Turn & Flip',5,18,1.3],rot:['Spatial Turn',5,21,1],logic:['Mystery Number',7,23,1.4]};
const cmin=c=>Math.min(...Object.values(KD).filter(k=>k[1]==c).map(k=>k[2])),avail=l=>Object.keys(KD).filter(k=>KD[k][2]<=l);
function plan(l,cat){let pl=avail(l);if(cat!=null)pl=pl.filter(k=>KD[k][1]==cat);const ty=cat==null?pl.filter(k=>KD[k][2]==l):[],n=Math.min(8,4+(l>>3));
 while(ty.length<n){let k;do k=P(pl);while(pl.length>1&&k==ty[ty.length-1]);ty.push(k)}return ty}
function build(k,l){for(let i=0;i<80;i++){let p=null;try{p=G[k](l)}catch(e){}if(!p||(p.o&&!p.o.includes(p.a)))continue;p.type=KD[k][0];if(p.a!==undefined&&!p.o&&!p.chk&&!p.auto&&tier(l)<=1)p.o=opts(+p.a);return p}
 const p=G.seq(l);p.type=KD.seq[0];return p}
const today=()=>{const t=new Date();return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function dailySet(){const old=RND;RND=seeded([...today()].reduce((s,c)=>s*31+c.charCodeAt(0)|0,7));
 const d=20+R(0,10),cs=SH([...Array(8).keys()]).filter(c=>Object.values(KD).some(k=>k[1]==c&&k[2]<=d)).slice(0,5),ty=cs.map(c=>P(Object.keys(KD).filter(k=>KD[k][1]==c&&KD[k][2]<=d))),pre=ty.map(k=>build(k,d));RND=old;return{d,ty,pre}}

/* ===== game state & flow ===== */
const S={run:false,locked:true,done:false,id:0,ty:[],l:1,i:0,score:0,st:0,ok:0,mis:0,hl:3,hu:0,left:0,total:0,sp:0,lc:0,cfg:{l:1,mode:'lvl'},pre:null,prac:false,mx:1,mode:'lvl'};
let TM=null,last=0;
const mul=()=>(1+Math.min(S.st,10)*.1)*S.mx,base=l=>l<=5?10+(l-1)*.5:l<=15?12+(l-5)*.7:l<=30?19+(l-15)*.6:28+Math.min(l-30,20)*.4,par=i=>Math.max(8,Math.round(base(S.l)*KD[S.ty[i]][3]));
const menuUp=()=>{$('#bplay').textContent=SV.unlocked>1?'▶ Continue · Level '+SV.unlocked:'▶ Play';$('#bdaily').textContent='📅 Daily'+(SV.daily[today()]!=null?' ✓':'')};
const show=id=>{$$('.scr').forEach(s=>s.classList.toggle('on',s.id==id));if(id=='menu')menuUp();scrollTo(0,0)};
const ov=id=>$$('.ov').forEach(o=>o.classList.toggle('on',o.id==id));
let mt;function msg(t,ms=1800){const e=$('#msg');e.textContent=t;clearTimeout(mt);mt=setTimeout(()=>e.textContent='',ms)}
const shake=e=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')},bump=e=>{e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')};
const upd=()=>{$('#snd').textContent='🔊 Sound: '+(SV.snd?'on':'off');$('#prac').textContent='🎯 Practice mode (no timer): '+(SV.prac?'on':'off')};
function ach(k,t){if(SV.ach[k])return;SV.ach[k]=1;save();const e=$('#toast');e.textContent='🏆 '+t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2600)}
function burst(n=14){const b=($('.board').offsetParent?$('.board'):document.body).getBoundingClientRect();for(let i=0;i<n;i++){const e=document.createElement('i'),a=Math.random()*6.28,r=40+Math.random()*90;e.className='pt';e.style.cssText=`left:${b.left+b.width/2}px;top:${Math.max(80,b.top+b.height/2)}px;background:${COL[i%6]};--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px`;document.body.appendChild(e);setTimeout(()=>e.remove(),750)}}

function resume(){if(TM)return;S.run=true;last=performance.now();TM=setInterval(tick,100)}
function stop(){clearInterval(TM);TM=null;S.run=false}
function tick(){const n=performance.now(),dt=(n-last)/1000;last=n;S.sp+=dt;if(S.prac)return;S.left-=dt;const c=Math.ceil(S.left);
 if(c!=S.lc){S.lc=c;if(c>0&&c<=5)SFX.tick()}
 if(S.left<=0){S.left=0;hud();over()}else hud()}
function hud(){$('#sc').textContent=S.score;$('#stk').textContent=S.st+' · ×'+mul().toFixed(1);$('#hb').textContent='Hint ('+S.hl+')';
 const c=Math.ceil(S.left),f=S.prac?1:S.left/S.total;$('#tm').textContent=S.prac?'∞':c<60?c:Math.floor(c/60)+':'+String(c%60).padStart(2,'0');
 $('#rp').style.strokeDashoffset=119.4*(1-f);$('#tm').style.fontSize=S.prac||c<60?'':'19px';{const w=$('.rw'),lo=!S.prac&&(S.left<=10||f<.2);w.classList.toggle('low',lo);w.classList.toggle('mid',!lo&&!S.prac&&f<.5)}}
const prog=()=>$('#prog').innerHTML=S.ty.map((_,i)=>`<i class="${i<S.i?'d':i==S.i?'c':''}"></i>`).join('');

function start(cfg){stop();S.id++;S.cfg=cfg;let{l,mode,cat}=cfg,ty,pre=null;
 if(mode=='daily'){const ds=dailySet();ty=ds.ty;pre=ds.pre;l=ds.d}else ty=plan(l,cat);
 Object.assign(S,{l,mode,ty,pre,i:0,score:0,st:0,ok:0,mis:0,hl:3,hu:0,sp:0,lc:0,locked:false,done:false,mx:mode=='daily'?2:1,prac:SV.prac&&mode!='daily'});
 S.total=S.left=ty.reduce((s,_,i)=>s+par(i),0)*(mode=='daily'?1.3:1);
 $('#lvl').textContent=mode=='daily'?'Daily':mode=='cat'?CATS[cat][1].split(' ')[0]:l;$('#tier').textContent=mode=='lvl'?'Level':mode=='cat'?'Run':'Challenge';
 ov();show('game');prog();nextP();hud();resume();
 const nw=[...new Set(ty.filter(k=>KD[k][2]==l))];if(mode=='lvl'&&nw.length)msg('New: '+nw.map(k=>KD[k][0]).join(', '),4000)}

function nextP(){S.p=S.pre?S.pre[S.i]:build(S.ty[S.i],S.l);S.hu=0;S.sp=0;S.locked=false;const p=S.p,q=$('#q');
 $('#ptype').textContent=p.type+(S.prac?'':' · '+par(S.i)+'s');q.onclick=null;q.innerHTML=p.q;$('#hint').innerHTML='';
 $('#opts').innerHTML=p.o?p.o.map((o,i)=>`<button class="tl opt" data-a="opt" data-v="${o}">${p.ol?p.ol[i]+`<small>${'ABCDEF'[i]}</small>`:M(o)}</button>`).join(''):'';
 const iv=!p.ol&&!p.chk&&!p.auto,i=$('#inp');i.style.display=iv?'':'none';$('.ctl').style.display=iv?'':'none';i.value='';i.className='';
 $('.board').classList.remove('good');if(p.bind)p.bind(q);if(iv&&matchMedia('(hover:hover)').matches)i.focus()}

function submit(){if(!S.run||S.locked)return;const v=norm($('#inp').value);if(!v)return;judge(v===S.p.a)}
function judge(ok){if(!S.run||S.locked)return;S.locked=true;const id=S.id,i=$('#inp'),bd=$('.board');
 if(ok){S.ok++;S.st++;SV.solved++;SV.bs=Math.max(SV.bs,S.st);
  const base=Math.max(40,100+S.l*5-25*S.hu),spd=S.prac?0:Math.max(0,Math.round(par(S.i)-S.sp))*3,gain=Math.round((base+spd)*mul());
  S.score+=gain;save();i.className='ok';bd.classList.add('good');SFX.ok();burst(S.st>2?22:12);msg(`+${gain}${S.st>1?'  ·  combo ×'+mul().toFixed(1):''}`);hud();bump($('#stk'));
  ach('first','First puzzle solved');if(S.st>=5)ach('s5','Hot streak: 5 in a row');if(S.st>=10)ach('s10','Unstoppable: 10 in a row');
  setTimeout(()=>{if(id!=S.id||S.done)return;S.i++;prog();S.i>=S.ty.length?win():nextP()},750)
 }else{S.mis++;S.st=0;SV.wrong++;save();S.score=Math.max(0,S.score-20);if(!S.prac)S.left=Math.max(.5,S.left-4);
  i.className='no';shake(bd);SFX.bad();msg(S.prac?'Not quite. Look again.':'Not quite: −4s, −20 points');hud();
  const t=$('.opt.sel');if(t)t.classList.add('bad');if(S.p.reset)S.p.reset();
  setTimeout(()=>{if(id!=S.id)return;i.className='';i.value='';S.locked=false},450)}}

function hint(){if(!S.run||S.locked)return;
 if(S.hl<=0){msg('No hints left on this level');return}
 if(S.hu>=S.p.h.length){msg('That is every clue for this puzzle');return}
 S.hl--;S.hu++;$('#hint').innerHTML='💡 '+S.p.h.slice(0,S.hu).join('<br>💡 ');msg('Hint used: −25 points on this puzzle');SFX.click();hud()}

function win(){stop();S.done=S.locked=true;const f=S.left/S.total,dl=S.mode=='daily',stars=S.prac?(S.mis?S.mis<3?2:1:3):(f>.12&&!S.mis?3:f>.04&&S.mis<3?2:1);
 S.score+=200+stars*100+(S.prac?0:Math.round(S.left)*5)+(dl?500:0);
 const rec=S.mode=='lvl'&&!S.prac;let nu=false;
 if(rec){const pu=SV.unlocked;nu=S.l<LV&&S.l+1>pu;SV.unlocked=Math.max(pu,Math.min(S.l+1,LV));SV.stars[S.l]=Math.max(SV.stars[S.l]||0,stars);SV.best[S.l]=Math.max(SV.best[S.l]||0,S.score)}
 if(dl){const k=today();SV.daily[k]=Math.max(SV.daily[k]||0,S.score);ach('daily','Daily challenger')}
 const hs=!S.prac&&S.score>SV.hs;if(hs)SV.hs=S.score;if(stars==3&&!S.prac)ach('perfect','Perfect: three stars');save();
 $('#wt').textContent=dl?'Daily complete':S.prac?'Practice complete':S.mode=='cat'?'Run complete':'Level complete';
 $('#wstars').innerHTML=[1,2,3].map(n=>`<span class="${n<=stars?'':'off'}" style="animation-delay:${n*.2}s">★</span>`).join('');
 $('#wsc').textContent=S.score;$('#wtm').textContent=S.prac?`Mistakes: ${S.mis}`:`Time left: ${Math.ceil(S.left)}s · Mistakes: ${S.mis}`;
 $('#wmsg').textContent=[hs?'New high score!':'',nu?`Level ${S.l+1} unlocked!`:'',dl?'+500 daily bonus':''].filter(Boolean).join(' ');
 $('#wnext').style.display=S.mode=='lvl'&&S.l<LV?'':'none';ov('win');SFX.win();burst(40)}
function over(){stop();S.done=S.locked=true;const hs=S.score>SV.hs;if(hs){SV.hs=S.score;save()}
 $('#osc').textContent=S.score;$('#ook').textContent=`Puzzles solved: ${S.ok} of ${S.ty.length}`;$('#obest').textContent=(hs?'New high score! ':'Best score: ')+SV.hs;ov('over');SFX.over()}
function pause(){if(!S.run)return;stop();ov('pause')}

function grid(){$('#grid').innerHTML=[...Array(LV)].map((_,i)=>{const l=i+1,lk=l>SV.unlocked,st=SV.stars[l]||0;
 return`<button class="lv ${lk?'lock':st?'done':''} ${l==SV.unlocked?'cur':''}" data-a="lvl" data-l="${l}">${lk?'🔒':l}<small>${lk?'':'★'.repeat(st)}</small></button>`}).join('')}
const cats=()=>{$('#cgrid').innerHTML=CATS.map((c,i)=>{const lk=SV.unlocked<cmin(i);return`<button class="cc ${lk?'lock':''}" data-a="cat" data-c="${i}"><b>${c[0]}</b><strong>${c[1]}</strong><small>${lk?'Unlocks at level '+cmin(i):c[2]}</small></button>`}).join('')};
let rs=0;
const A={
play:()=>start({l:Math.min(SV.unlocked,LV),mode:'lvl'}),
daily:()=>start({l:20,mode:'daily'}),
levels:()=>{stop();ov();grid();show('levels')},cats:()=>{stop();ov();cats();show('cats')},how:()=>show('how'),settings:()=>show('settings'),
stats:()=>{const n=SV.solved+SV.wrong;$('#stx').innerHTML=[['Puzzles solved',SV.solved],['Levels completed',Object.keys(SV.stars).length+' / '+LV],['Stars collected',Object.values(SV.stars).reduce((a,b)=>a+b,0)],['Highest score',SV.hs],['Best streak',SV.bs],['Accuracy',(n?Math.round(SV.solved/n*100):0)+'%'],['Daily challenges done',Object.keys(SV.daily).length],['Trophies',Object.keys(SV.ach).length+' / 5']].map(([a,b])=>`<div class="st"><span>${a}</span><b>${b}</b></div>`).join('');show('stats')},
menu:()=>{stop();ov();show('menu')},
snd:()=>{SV.snd=!SV.snd;save();upd();SFX.click()},prac:()=>{SV.prac=!SV.prac;save();upd()},
rst:()=>{const b=$('#rst');if(!rs){rs=1;b.textContent='Tap again to erase all progress';setTimeout(()=>{rs=0;b.textContent='🗑️ Reset progress'},3000)}else{SV=fresh();SV.snd=true;save();rs=0;b.textContent='Progress erased';upd()}},
lvl:b=>{const l=+b.dataset.l;if(l<=SV.unlocked)start({l,mode:'lvl'});else{SFX.bad();shake(b)}},
cat:b=>{const c=+b.dataset.c;if(SV.unlocked<cmin(c)){SFX.bad();shake(b);return}start({l:Math.min(SV.unlocked,LV),mode:'cat',cat:c})},
opt:b=>{if(!S.run||S.locked)return;$$('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');$('#inp').value=b.dataset.v;submit()},
pause,hint,
resume:()=>{ov();resume()},
restart:()=>start(S.cfg),replay:()=>start(S.cfg),next:()=>start({l:Math.min(S.l+1,LV),mode:'lvl'})};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!A[b.dataset.a])return;if(b.dataset.a!='snd')SFX.click();A[b.dataset.a](b)});
$('#inp').addEventListener('keydown',e=>{if(e.key==='Enter')submit()});
$('#inp').addEventListener('input',()=>{const i=$('#inp');if(S.p&&S.p.a&&i.style.display!='none'&&norm(i.value).length>=S.p.a.length)submit()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.run&&$('#game').classList.contains('on'))pause()});
$('#hero').innerHTML=[shp(4,2),'8',shp(0,0),'3',shp(1,1),'5',shp(2,3),'4',shp(3,4)].map((x,i)=>`<div class="ht" style="--r:${(i*37%7)-3}deg">${x}</div>`).join('');
upd();show('menu');
