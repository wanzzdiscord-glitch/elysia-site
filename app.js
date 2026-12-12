(()=>{
const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0');
const NAMES=['Monokrom','Glassmorphism','Cyberpunk','3D Clay','Neon & Glow','Vintage / Retro','Chrome / Metalik','Kartun 2D','Neumorphism','Emas Mewah','Biru Korporat','Material Design','Perak Eksekutif','Slate & Emas','Navy & Krem'];
const fmtMB=b=>b?(b/1048576).toFixed(1).replace('.',',')+' MB':'';
const fmtDate=(d,opt)=>new Intl.DateTimeFormat('id-ID',Object.assign({timeZone:'Asia/Jakarta'},opt)).format(d);
/* ---- langit berbintang ---- */
(()=>{
 const c=$('#sky'),x=c.getContext('2d');if(!x)return;
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let W,H,S=[],M=[];
 const R=()=>{const d=Math.min(devicePixelRatio||1,2);W=c.width=innerWidth*d;H=c.height=innerHeight*d;x.setTransform(1,0,0,1,0,0);
  S=Array.from({length:Math.round(innerWidth*innerHeight/6500)},()=>({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.3+.4)*d,p:Math.random()*6.28,v:Math.random()*.9+.4,s:(Math.random()*.12+.03)*d}))};
 R();addEventListener('resize',R);
 const draw=t=>{x.clearRect(0,0,W,H);
  for(const s of S){s.y=(s.y+s.s)%H;const a=.4+.6*Math.abs(Math.sin(s.p+t/1000*s.v));x.fillStyle=`rgba(225,230,255,${a})`;x.beginPath();x.arc(s.x,s.y,s.r,0,6.283);x.fill()}
  if(!still&&Math.random()<.012&&M.length<3){const d=devicePixelRatio||1;M.push({x:Math.random()*W*1.1,y:-40,l:0,v:(9+Math.random()*6)*d})}
  M=M.filter(m=>{m.x-=m.v*.62;m.y+=m.v*.78;m.l+=1;const L=150*(devicePixelRatio||1),g=x.createLinearGradient(m.x,m.y,m.x+L*.62,m.y-L*.78);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.strokeStyle=g;x.lineWidth=2*(devicePixelRatio||1);x.beginPath();x.moveTo(m.x,m.y);x.lineTo(m.x+L*.62,m.y-L*.78);x.stroke();return m.y<H+60&&m.x>-200});
  if(!still)requestAnimationFrame(draw)};
 requestAnimationFrame(draw);
})();
/* ---- ikon ---- */
$('#icons').innerHTML=NAMES.map((n,i)=>`<figure class="rv"><img loading="lazy" src="assets/icons/${pad(i+1)}.webp" alt="Ikon ${n}" width="256" height="256"><figcaption>${n}</figcaption></figure>`).join('');
/* ---- data rilis ---- */
fetch('data.json?t='+Date.now()).then(r=>r.json()).then(init).catch(()=>{$('#dlText').textContent='Gagal memuat data';$('#timeline').innerHTML='<p class="muted">Data update tidak bisa dimuat. Coba muat ulang halaman.</p>'});
function init(D){
 const site=D.site||{},rels=D.releases||[],last=rels[0]||null,at=site.releaseAt?Date.parse(site.releaseAt):0;
 const btn=$('#dlBtn'),txt=$('#dlText'),nav=$('#navDl');
 if(last){$('#verPill').textContent='ELYSIA MUSIC · v'+last.version}
 const chips=[];if(last&&last.version)chips.push('v'+last.version);chips.push('Android '+(site.minAndroid||'7.0')+'+',site.abi||'arm64-v8a');if(last&&last.size){chips.push(fmtMB(last.size));$('#sizeInline').textContent=fmtMB(last.size)}
 $('#chips').innerHTML=chips.map(c=>`<li>${c}</li>`).join('')+(last&&last.sha256?`<li class="hash" id="hash" title="Ketuk untuk menyalin SHA-256">SHA-256 ${last.sha256.slice(0,12)}…</li>`:'');
 const h=$('#hash');if(h)h.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(last.sha256).then(()=>{h.textContent='SHA-256 disalin ✓';setTimeout(()=>h.textContent='SHA-256 '+last.sha256.slice(0,12)+'…',1800)})};
 function state(){
  const left=at-Date.now(),locked=at&&left>0,has=last&&last.file;
  $('#countdown').hidden=!locked;
  if(locked){
   const s=Math.floor(left/1000);$('#cdD').textContent=pad(Math.floor(s/86400));$('#cdH').textContent=pad(Math.floor(s%86400/3600));$('#cdM').textContent=pad(Math.floor(s%3600/60));$('#cdS').textContent=pad(s%60);
   $('#cdDate').textContent=fmtDate(at,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · '+fmtDate(at,{hour:'2-digit',minute:'2-digit',hour12:false}).replace(':','.')+' WIB';
   txt.textContent='Segera rilis';btn.setAttribute('aria-disabled','true');btn.removeAttribute('href');btn.removeAttribute('download');nav.textContent='Segera';
  }else if(has){
   txt.textContent='⬇ Unduh APK v'+last.version;btn.setAttribute('aria-disabled','false');btn.href='download/'+last.file;btn.setAttribute('download','');nav.textContent='Unduh';nav.href='download/'+last.file;
  }else{txt.textContent='APK belum tersedia';btn.setAttribute('aria-disabled','true');btn.removeAttribute('href')}
  return locked;
 }
 if(state()){const t=setInterval(()=>{if(!state())clearInterval(t)},1000)}
 const tl=$('#timeline');
 tl.innerHTML=rels.length?rels.map((r,i)=>{
  const d=r.date?fmtDate(new Date(r.date+'T12:00:00+07:00'),{day:'numeric',month:'long',year:'numeric'}):'';
  const dl=r.file&&!(i===0&&at&&at>Date.now())?`<a class="rel-a" href="download/${r.file}" download>Unduh v${r.version}${r.size?' · '+fmtMB(r.size):''}</a>`:'';
  return `<article class="rel rv${i===0?' new':''}"><div class="rel-h"><b>v${r.version}</b>${i===0?'<span class="tag">TERBARU</span>':''}<time>${d}</time></div><ul>${(r.notes||[]).map(n=>`<li>${n.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</li>`).join('')}</ul>${dl}</article>`}).join(''):'<p class="muted">Belum ada rilis.</p>';
 observe();
}
function observe(){
 const els=document.querySelectorAll('.rv:not(.in)');
 if(!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('in'));return}
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
 els.forEach(e=>io.observe(e));
}
observe();
})();
