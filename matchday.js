'use strict';
const themes=[['Volt','#d6ff41'],['Ghiaccio','#7ee5ff'],['Arancio','#ff9e59'],['Lilla','#ccb4ff'],['Rosa','#ff99c6']];
const words = s => String(s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,' ').replace(/\s+/gu,' ').trim();
const pair=v=>String(v).padStart(2,'0');
const complete=m=>Number.isInteger(m.x)&&Number.isInteger(m.y);
const signed=x=>x>0?'+'+x:String(x);
const canScore=x=>Number.isInteger(x)&&x>=0&&x<=99;
function rounds(n,double){
 const ids=Array.from({length:n},(_,i)=>i);
 if(n%2)ids.push(-1);
 const days=[];
 for(let r=0;r<ids.length-1;r++){
  const matches=[];let bye=-1;
  for(let j=0;j<ids.length/2;j++){
   let a=ids[j],b=ids[ids.length-j-1];
   if(a<0||b<0){bye=Math.max(a,b);continue}
   if(j===0?r%2===1:j%2===1)[a,b]=[b,a];
   matches.push({a,b,x:null,y:null});
  }
  days.push({matches,bye,caption:''});
  ids.splice(1,0,ids.pop());
 }
 if(double)days.push(...days.map(d=>({...d,matches:d.matches.map(({a,b})=>({a:b,b:a,x:null,y:null}))})));
 return days;
}
function table(s,until=s.day){
 const t=s.names.map((name,id)=>({id,name,played:0,w:0,d:0,l:0,gf:0,ga:0,diff:0,points:0}));
 for(const day of s.days.slice(0,until+1))for(const m of day.matches){
  if(!complete(m))continue;
  const a=t[m.a],b=t[m.b];a.played++;b.played++;a.gf+=m.x;a.ga+=m.y;b.gf+=m.y;b.ga+=m.x;
  if(m.x===m.y){a.points++;b.points++;a.d++;b.d++}
  else {let win=m.x>m.y?a:b,lose=m.x>m.y?b:a;win.points+=3;win.w++;lose.l++}
 }
 for(const v of t)v.diff=v.gf-v.ga;
 t.sort((a,b)=>b.points-a.points||b.diff-a.diff||b.gf-a.gf||a.name.localeCompare(b.name,'it',{numeric:true})||a.id-b.id);
 return t;
}
function blank(league,names,dbl=false,tone=0){
 return {schema:'AltavelaMatchday-1',league,names,dbl,tone,day:0,footer:'',days:rounds(names.length,dbl)}
}
function example(){
 const s=blank('Riviera League',['Porto Blu','Athletic Faro','Vela Rossa','Dynamo Est','Real Pineta','Aurora','Virtus Lido','Onda FC']);
 const scores=[[[2,1],[1,1],[1,3],[2,0]],[[1,3],[2,0],[2,1],[0,2]],[[2,0],[0,2],[1,1],[3,1]]];
 scores.forEach((v,i)=>s.days[i].matches.forEach((m,j)=>[m.x,m.y]=v[j]));
 s.day=2;s.footer='Serie A  /  Stagione 26–27';s.days[2].caption='Sabato 19 dicembre';s.days[3].caption='Sabato 9 gennaio';return s
}
const labels=['Classifica','Risultati','Calendario'];

function drawPoster(ctx,s,mode,photo,story=false,demo=false){
 const W=1080,H=story?1920:1350,ink='#101315',pale='#f2f5ee',muted='#c2c7c7',accent=themes[s.tone][1],d=s.days[s.day],num=s.day+1;
 const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)};
 const poly=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill()};
 function word(v,x,y,sz,width,fill=pale,align='left',type='Cond',w=700){
  ctx.fillStyle=fill;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=w+' '+sz+'px '+type+', sans-serif';
  let text=String(v),small=Math.max(sz*.72,Math.min(sz,sz*width/Math.max(1,ctx.measureText(text).width)));
  if(small<sz)ctx.font=w+' '+small+'px '+type+', sans-serif';
  ctx.fillText(text,x,y,width);
 }
 function stripes(x,y,count,size,color){
  for(let i=0;i<count;i++){const a=x+i*size*.64;poly([[a,y+size],[a+.39*size,y],[a+.8*size,y],[a+.42*size,y+size]],color)}
 }
 function shield(i,x,y,r){
  const n=s.names[i].split(' '),letters=(Array.from(n[0])[0]+(n.length>1?Array.from(n[n.length-1])[0]:Array.from(n[0])[1]||'')).toLocaleUpperCase('it-IT');
  const colors=['#5f95ff','#81e49b','#ff7675','#feb661','#b9acff','#ff89cc','#58dabe','#f0e090'];
  const color=colors[i%colors.length];ctx.save();ctx.translate(x,y);ctx.scale(r/25,r/25);
  ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.beginPath();
  if(i%3===0){ctx.moveTo(-24,-21);ctx.lineTo(0,-26);ctx.lineTo(24,-21);ctx.lineTo(23,1);ctx.quadraticCurveTo(22,16,0,27);ctx.quadraticCurveTo(-22,16,-23,1)}
  if(i%3===1)ctx.arc(0,0,25,0,2*Math.PI);
  if(i%3===2){ctx.moveTo(-21,-23);ctx.lineTo(21,-23);ctx.lineTo(25,4);ctx.lineTo(0,27);ctx.lineTo(-25,4)}
  ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.stroke();ctx.clip();
  poly([[-38,16],[11,-30],[35,-30],[-21,30],[-38,30]],'#ffffff47');word(letters,0,-1,26,38,ink,'center');ctx.restore()
 }
 ctx.save();rect(0,0,W,H,ink);
 const numRows=mode===0?s.names.length:d.matches.length;
 const head= (story?580:((numRows<=5)?476:(numRows>12?280:378)));
 if(photo&&photo.width){
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,head);ctx.clip();
  const h=head*(story?1.38:1.55),w=h*photo.width/photo.height;
  ctx.drawImage(photo,W-w,-h*.19,w,h);
  const pen=ctx.createLinearGradient(0,0,W,0);
  pen.addColorStop(0,ink);pen.addColorStop(.4,ink);pen.addColorStop(.60,'rgba(16,19,21,.82)');pen.addColorStop(.77,'rgba(16,19,21,.10)');pen.addColorStop(1,'rgba(16,19,21,.08)');
  rect(0,0,W,head,pen);ctx.restore()
 }
 const y0=head*.5;const px=story?42:36;
 stripes(55,y0-head*.30-px*.5,3,px,accent);
 word(s.league.toLocaleUpperCase('it-IT'),55+px*2.35,y0-head*.30,story?50:39,535,pale,'left','Sans');
 const title=labels[mode].toLocaleUpperCase('it-IT');
 word(title,47,y0-head*.015,Math.min(150,head*.45),665,accent,'left','Slant');
 word('GIORNATA '+pair(num),55,y0+head*.285,story?48:38,213,pale);
 if(d.caption){rect(280,y0+head*.285-12,3,24,accent);word(d.caption,302,y0+head*.285+1,story?34:29,350,pale,'left','Sans')}
 rect(0,head,W,5,accent);
 const foot=H-(story?162:111);
 if(mode===0){
  const list=table(s),y=head+68;
  const h=Math.min((foot-y)/list.length,story?205:150),fs=Math.min(Math.round(h*.60),story?73:62);
  const middle=y+Math.max(0,foot-y-list.length*h)*.48;
  const cols=[['PG',554],['V',628],['N',701],['P',773],['DR',852],['PT',971]];
  word('#',82,head+35,28,52,muted,'center','Sans');
  word('SQUADRA',196,head+35,26,250,muted,'left','Sans');
  cols.forEach(([name,x])=>word(name,x,head+35,27,64,name==='PT'?accent:muted,'center','Sans'));
  list.forEach((a,i)=>{
   const top=middle+i*h,cy=top+h/2;
   let bg=i===0?accent:(i%2?'#202427':'#191d1f'),fc=i===0?ink:pale;
   rect(39,top,1002,h-3,bg);
   word(pair(i+1),82,cy,fs*.84,58,i===0?ink:muted,'center');
   shield(a.id,145,cy,Math.min(32,h*.35));word(a.name,196,cy,fs,305,fc);
   [a.played,a.w,a.d,a.l,signed(a.diff),a.points].forEach((v,j)=>word(v,cols[j][1],cy,fs*(j===5?1.07:.86),j===5?102:(j===4?86:62),j===5&&i!==0?accent:fc,'center'));
  })
 }else{
  const area=foot-head-32-(d.bye>=0?62:0),h=Math.min(area/d.matches.length,story?320:260),start=head+18+(area-d.matches.length*h)/2;
  const fs=Math.min(62,h*.55);
  d.matches.forEach((m,i)=>{
   const top=start+i*h,y=top+h/2;
   rect(39,top,1002,h-5,i%2?'#191d1f':'#202427');
   shield(m.a,103,y,Math.min(37,h*.33));shield(m.b,977,y,Math.min(37,h*.33));
   word(s.names[m.a],414,y,fs,262,pale,'right');word(s.names[m.b],666,y,fs,262);
   let played=complete(m)&&mode===1;
   let bh=Math.min(106,h*.76);rect(441,y-bh/2,198,bh,played?accent:'#0e1113');
   word(played?m.x+' – '+m.y:'VS',540,y,Math.min(76,h*.63),174,played?ink:accent,'center','Slant')
  });
  if(d.bye>=0)word('RIPOSA   /   '+s.names[d.bye].toLocaleUpperCase('it-IT'),540,foot-36,34,934,muted,'center','Sans')
 }
 const fy=foot+(H-foot)*.50;
 word(s.footer||(mode===0?'PG  PARTITE     DR  DIFF. RETI     PT  PUNTI':s.league),46,fy,32,demo?562:804,pale,'left','Sans');
 if(demo) word('DEMO   /   MATCHDAY',1034,fy,36,350,accent,'right','Slant');else stripes(926,fy-17,5,34,accent);
 ctx.restore()
}

const $=s=>document.getElementById(s);
const cv=$('poster'),cx=cv.getContext('2d'),photo=$('photo');
let ready=false,toastTimer,mode=0,story=false;
const el=(tag,txt='',cl='')=>{let e=document.createElement(tag);e.textContent=txt;if(cl)e.className=cl;return e};
function note(text){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=text;toastTimer=setTimeout(()=>$('toast').hidden=true,3800)}
function toggle(id,items,sel,press,color=false){
 let wrap=$(id);wrap.replaceChildren();
 items.forEach((itm,i)=>{
  let b=el('button',color?'':itm);b.type='button';b.setAttribute('aria-pressed',String(i===sel));
  if(color){b.style.setProperty('--sw',itm[1]);b.title=itm[0];b.setAttribute('aria-label','Colore '+itm[0]);}
  b.onclick=()=>{press(i);Array.from(wrap.children).forEach((z,k)=>z.setAttribute('aria-pressed',String(i===k)))};
  wrap.append(b)
 })
}
function draw(){
 if(!ready)return;
 if(cv.height!==(story?1920:1350))cv.height=story?1920:1350;
 cv.style.aspectRatio=story?'9/16':'4/5';
 drawPoster(cx,state,mode,photo,story,isDemo);
 cv.setAttribute('aria-label',labels[mode]+' di '+state.league+', giornata '+(state.day+1));
}
function buttons(){
 toggle('tones',themes,state.tone,i=>{state.tone=i;document.documentElement.style.setProperty("--accent",themes[i][1]);draw()},true);
 toggle('kinds',labels,mode,i=>{mode=i;kindChange();draw()});
}
function fixtures(){
 const day=state.days[state.day],box=$('games');box.replaceChildren();
 for(const m of day.matches){
  const row=el('div','','score');
  const input=(key,id)=>{
   const field=el('input');field.type='text';field.inputMode='numeric';field.pattern='[0-9]{0,2}';field.maxLength=2;field.autocomplete='off';field.placeholder='–';
   field.value=m[key]??'';field.setAttribute('aria-label','Gol di '+state.names[id]);field.onfocus=()=>field.select();
   field.oninput=()=>{
    if(!/^\d{0,2}$/.test(field.value)){field.value=m[key]??'';note('Usa un numero da 0 a 99.');return}
    m[key]=field.value===''?null:Number(field.value);onGame()
   };
   field.onchange=()=>field.value=m[key]??'';return field
  };
  row.append(el('span',state.names[m.a]),input('x',m.a),el('span','–','sep'),input('y',m.b),el('span',state.names[m.b]));
  box.append(row)
 }
 if(day.bye>=0)box.append(el('p','Riposa '+state.names[day.bye]+'.','small'));
}
async function startArt(){
 try{await Promise.all([photo.decode(),document.fonts.load('700 36px Slant'),document.fonts.load('700 36px Cond'),document.fonts.load('700 36px Sans')])}
 catch{await document.fonts.ready}
 ready=true;draw();
}

const isDemo=true;let state=example();

function kindChange(){$('cap').textContent=['La classifica tiene conto delle prime tre giornate.','I punteggi compaiono sulla grafica in tempo reale.','Il calendario mostra gli abbinamenti prima di giocare.'][mode]}
function onGame(){
 draw();const v=table(state),k=state.days[state.day].matches.filter(complete).length;
 $('summary').textContent='In testa '+v[0].name+' con '+v[0].points+' punti.'+(k<4?' Solo i risultati completi contano.':'');
}
function reset(){state=example();mode=0;fixtures();buttons();onGame();kindChange()}
$('reset').onclick=reset;
$('scenario').onclick=()=>{
  reset();
  state.days[2].matches[0].y=6;
  fixtures();
  onGame();
  $('summary').scrollIntoView({block:'center'});
};
reset();
startArt();
