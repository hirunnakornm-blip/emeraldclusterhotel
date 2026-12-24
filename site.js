{
const LANGS=['th','en','zh'];
let lang='th';
try{const s=localStorage.getItem('rh-lang');if(LANGS.includes(s))lang=s}catch(e){}
try{const q=new URLSearchParams(location.search).get('lang');if(LANGS.includes(q))lang=q}catch(e){}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

// words used by script-built text
const W={
 th:{pg:'ราคา Group (6 ห้องขึ้นไป)',pf:'ราคา F.I.T. (1–5 ห้อง)',room:'ห้อง',night:'คืน',twin:'ห้องเตียงคู่ (2 คน)',triple:'ห้องสามเตียง (3 คน)',total:'รวมห้องที่ต้องใช้',est:'ประมาณค่าห้อง',per:'ต่อห้อง ต่อคืน',
  over:'กรุ๊ปนี้เกินจำนวนห้องที่โรงแรมนี้มี ผมแบ่งไปพักที่ {x} ได้ บอกผมได้เลย',copied:'คัดลอกแล้ว ส่งทาง LINE หรืออีเมลได้เลย',
  copyfail:'คัดลอกไม่ได้ ลองเลือกข้อความแล้วกดคัดลอกเอง',hello:'สวัสดีครับคุณวิน ขอราคากรุ๊ปครับ',
  f:{hotel:'โรงแรม',name:'ชื่อ',co:'บริษัท',ct:'ติดต่อกลับ',in:'เข้าพัก',out:'ออก',pax:'จำนวนคน',rooms:'ห้องที่ต้องการ',need:'ต้องการเพิ่ม',note:'หมายเหตุ'},
  needs:{bf:'อาหารเช้า',meal:'อาหารกรุ๊ป กลางวัน/เย็น',meet:'ห้องประชุม',bus:'ที่จอดรถบัส'},roomask:'สนใจห้อง'},
 en:{pg:'Group rate (6+ rooms)',pf:'F.I.T. rate (1–5 rooms)',room:'rooms',night:'nights',twin:'Twin rooms (2 pax)',triple:'Triple rooms (3 pax)',total:'Rooms needed',est:'Estimated room cost',per:'per room / night',
  over:'This group is bigger than what this hotel has in that room type. I can put the rest at {x}. Just tell me.',copied:'Copied. Paste it into LINE or email.',
  copyfail:'Could not copy. Please select the text and copy it.',hello:'Hi Win, I would like a group quote.',
  f:{hotel:'Hotel',name:'Name',co:'Company',ct:'Contact',in:'Check-in',out:'Check-out',pax:'Guests',rooms:'Rooms',need:'Also need',note:'Note'},
  needs:{bf:'Breakfast',meal:'Group lunch / dinner',meet:'Meeting room',bus:'Coach parking'},roomask:'Interested in'},
 zh:{pg:'团队价（6间及以上）',pf:'散客价（1–5间）',room:'间',night:'晚',twin:'双床房（2人）',triple:'三人房（3人）',total:'所需房间',est:'预估房费',per:'每间每晚',
  over:'这个团超过本酒店该房型的数量，其余可安排在{x}，请直接告诉我。',copied:'已复制，可粘贴到LINE或邮件发送。',
  copyfail:'无法复制，请手动选择文字复制。',hello:'Win您好，我想询问团队报价。',
  f:{hotel:'酒店',name:'姓名',co:'公司',ct:'联系方式',in:'入住',out:'退房',pax:'人数',rooms:'房间需求',need:'其他需求',note:'备注'},
  needs:{bf:'早餐',meal:'团餐（午/晚）',meet:'会议室',bus:'大巴停车'},roomask:'感兴趣的房型'}
};

function setLang(l){
  lang=l;
  try{localStorage.setItem('rh-lang',l)}catch(e){}
  document.documentElement.lang=l==='zh'?'zh-Hans':l;
  document.body.classList.toggle('zh',l==='zh');
  $$('[data-th]').forEach(e=>{const v=e.dataset[l];if(v!=null)e.textContent=v});
  $$('[data-ph-th]').forEach(e=>{e.placeholder=e.dataset['ph'+l[0].toUpperCase()+l.slice(1)]||e.placeholder});
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
  calc(); build();
}
$$('.lang button').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.l)));

// carousels
$$('.car').forEach(c=>{
  const tr=c.querySelector('.tr'),n=tr.children.length,ct=c.querySelector('.ct');
  const at=()=>Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));
  const show=()=>{if(ct)ct.textContent=(at()+1)+' / '+n};
  const go=d=>{const i=(at()+d+n)%n;tr.scrollTo({left:i*tr.clientWidth,behavior:'smooth'})};
  c.querySelector('.pv')?.addEventListener('click',()=>go(-1));
  c.querySelector('.nx')?.addEventListener('click',()=>go(1));
  tr.addEventListener('scroll',show,{passive:true});
  tr.tabIndex=0;
  tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
  show();
});

// journey rail highlight
const rail=$$('.jr a');
if(rail.length&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){rail.forEach(a=>{const on=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('on',on);if(on){const ol=a.closest('ol'),r=a.getBoundingClientRect(),o=ol.getBoundingClientRect();if(r.left<o.left||r.right>o.right)ol.scrollLeft+=r.left-o.left-16}})}})},{rootMargin:'-45% 0px -50% 0px'});
  rail.forEach(a=>{const t=document.querySelector(a.getAttribute('href'));if(t)io.observe(t)});
}

// group calculator
const C=window.HOTEL||null;
function fmt(n){return n.toLocaleString('en-US')}
function calc(){
  const box=$('#calc-out');if(!box||!C)return;
  const pax=Math.max(1,parseInt($('#c-pax').value)||1), nights=Math.max(1,parseInt($('#c-n').value)||1);
  const mode=($('input[name=c-mode]:checked')||{}).value||'mix';
  let tri=0,tw=0;
  if(mode==='mix'){tri=Math.min(C.triple,Math.floor(pax/3));let r=pax-tri*3;tw=Math.ceil(r/2)}else{tw=Math.ceil(pax/2)}
  const over=tw>C.twin||tri>C.triple;
  const rooms=tri+tw, grp=rooms>=6, rate=grp||!C.fit?C.rate:C.fit, cost=rooms*nights*rate, w=W[lang];
  box.innerHTML='';
  const add=(h)=>box.insertAdjacentHTML('beforeend',h);
  add(`<p class="mute small">${w.total}</p><b class="big">${fmt(rooms)}</b> <span>${w.room}</span>`);
  if(tw)add(`<div class="rowl"><span>${w.twin}</span><b>${fmt(tw)}</b></div>`);
  if(tri)add(`<div class="rowl"><span>${w.triple}</span><b>${fmt(tri)}</b></div>`);
  if(C.fit)add(`<div class="rowl"><span>${grp?w.pg:w.pf}</span><b>THB ${fmt(rate)}</b></div>`);
  add(`<div class="rowl"><span>${w.est} (${fmt(rooms)} × ${nights} ${w.night} × ${fmt(rate)})</span><b>THB ${fmt(cost)}*</b></div>`);
  if(over)add(`<p class="warn">${w.over.replace('{x}',(C.over||{})[lang]||'')}</p>`);
  box.dataset.sum=`${pax} pax · ${nights} ${w.night} · ${tw?tw+' Twin':''}${tw&&tri?' + ':''}${tri?tri+' Triple':''}`;
  box.dataset.pax=pax;box.dataset.n=nights;
}
['#c-pax','#c-n'].forEach(s=>$(s)?.addEventListener('input',calc));
$$('input[name=c-mode]').forEach(e=>e.addEventListener('change',calc));
$('#c-use')?.addEventListener('click',()=>{
  const b=$('#calc-out');$('#f-pax').value=b.dataset.pax;$('#f-rooms').value=b.dataset.sum;
  const d=new Date();d.setDate(d.getDate()+30);const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
  if(!$('#f-in').value){$('#f-in').value=iso(d);const o=new Date(d);o.setDate(o.getDate()+(+b.dataset.n));$('#f-out').value=iso(o)}
  build();location.hash='enquiry';
});

// enquiry builder
function build(){
  const out=$('#f-out-text');if(!out||!C)return;
  const w=W[lang],v=id=>($('#'+id)?.value||'').trim();
  const needs=$$('input[name=f-need]:checked').map(e=>w.needs[e.value]).join(', ');
  const L=[w.hello,'',`${w.f.hotel}: ${C.name}`];
  const put=(k,val)=>{if(val)L.push(`${w.f[k]}: ${val}`)};
  put('name',v('f-name'));put('co',v('f-co'));put('ct',v('f-ct'));put('in',v('f-in'));put('out',v('f-out'));put('pax',v('f-pax'));put('rooms',v('f-rooms'));put('need',needs);put('note',v('f-note'));
  out.textContent=L.join('\n');
  const m=$('#f-mail');if(m)m.href='mailto:'+C.mail+'?subject='+encodeURIComponent('Group quote · '+C.name)+'&body='+encodeURIComponent(L.join('\n'));
}
$$('#enq input,#enq textarea,#enq select').forEach(e=>e.addEventListener('input',build));
$$('#enq input[type=checkbox]').forEach(e=>e.addEventListener('change',build));
$$('.room .ask').forEach(b=>b.addEventListener('click',()=>{const r=$('#f-rooms');if(r){const a=W[lang].roomask+': '+b.dataset.room;r.value=r.value&&!r.value.includes(b.dataset.room)?r.value+' · '+a:a;build()}location.hash='enquiry'}));
$('#f-copy')?.addEventListener('click',async()=>{
  const t=$('#f-toast');
  try{await navigator.clipboard.writeText($('#f-out-text').textContent);t.textContent=W[lang].copied}catch(e){t.textContent=W[lang].copyfail}
});
$('#enq')?.addEventListener('submit',e=>e.preventDefault());

// tabs (all panels show if JS is off)
$$('[data-tabs]').forEach(tb=>{
  const bs=[...tb.querySelectorAll(':scope>.tablist>[role=tab]')],ps=[...tb.querySelectorAll(':scope>.tp')];
  const sel=i=>{bs.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});ps.forEach((p,j)=>p.hidden=j!==i)};
  bs.forEach((b,i)=>{b.addEventListener('click',()=>sel(i));b.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();const k=(i+d+bs.length)%bs.length;sel(k);bs[k].focus()}})});
  tb.classList.add('on');sel(0);
});

const hd=$('.top');const sz=()=>document.documentElement.style.setProperty('--toph',hd.offsetHeight+'px');sz();addEventListener('resize',sz);
setLang(lang);
}
