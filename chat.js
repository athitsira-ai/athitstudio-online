/* ATHIT chat widget — conversation, booking calendar 17:00–22:00, email notify (mock) */
(function(){
var STUDIO_MAIL='athitsira.studio@gmail.com';
var ENDPOINT='https://script.google.com/macros/s/AKfycbyOBbrEIEkzhXoydW2T2Q8XkgxjJDMNIpj1V_XyTaespgffFQASJa_AAnHXbJjE7Xfi/exec'; // ใส่ URL ของ Apps Script web app เมื่อเปิดใช้งานจริง (doPost → MailApp + CalendarApp)
var SLOTS=['17:00','18:00','19:00','20:00','21:00'];
var TH_M=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
var TH_WD=['อา','จ','อ','พ','พฤ','ศ','ส'];
var TH_WDL=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];

/* ---------- mascot: ผู้ชายใส่แว่น ชุดขาวคอจีน ---------- */
function mascot(o){o=o||{};var vb=o.head?'22 14 76 76':'0 0 120 130';
return '<svg viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
'<path d="M12 132C14 106 33 95 60 95s46 11 48 37z" fill="#fff" stroke="#D5DBE5" stroke-width="1.4"/>'+
'<path d="M30 112c6-7 14-11 22-12M90 112c-6-7-14-11-22-12" stroke="#E6EAF0" stroke-width="2" fill="none" stroke-linecap="round"/>'+
'<rect x="51" y="78" width="18" height="20" rx="7" fill="#E4B08A"/>'+
'<path d="M45 92c5 7 25 7 30 0v8c-6 6-24 6-30 0z" fill="#fff" stroke="#D5DBE5" stroke-width="1.4"/>'+
'<path d="M60 101v31" stroke="#E2E6EC" stroke-width="1.6"/><circle cx="60" cy="109" r="1.7" fill="#C5CDD8"/><circle cx="60" cy="119" r="1.7" fill="#C5CDD8"/>'+
(o.wave?'<g class="cw-arm"><path d="M93 106c6-6 10-16 12-28l9 2c-1 14-6 26-14 33z" fill="#fff" stroke="#D5DBE5" stroke-width="1.4"/><circle cx="110" cy="74" r="7.5" fill="#F3CBA8"/><path d="M106 69l1-5M110 67v-5M114 69l1.5-4.5" stroke="#E4B08A" stroke-width="2.4" stroke-linecap="round"/></g>':'')+
'<ellipse cx="33" cy="58" rx="5" ry="7" fill="#EDBD97"/><ellipse cx="87" cy="58" rx="5" ry="7" fill="#EDBD97"/>'+
'<ellipse cx="60" cy="55" rx="27" ry="30" fill="#F3CBA8"/>'+
'<path d="M31 52c-3-22 11-35 29-35 19 0 32 11 29 35-3-9-9-14-16-15 1 3 0 6-2 7-3-5-9-8-17-8-7 0-13 3-17 8-3 2-5 5-6 8z" fill="#17181C"/>'+
'<path d="M44 26c4-4 10-6 16-6M66 21c6 1 11 4 14 8" stroke="#3A3C44" stroke-width="1.6" fill="none" stroke-linecap="round"/>'+
'<path d="M40 44q7-4 13-1M67 43q6-3 13 1" stroke="#17181C" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+
'<g class="cw-blink"><circle cx="47" cy="56.5" r="2.6" fill="#17181C"/><circle cx="73" cy="56.5" r="2.6" fill="#17181C"/><circle cx="48" cy="55.4" r=".9" fill="#fff"/><circle cx="74" cy="55.4" r=".9" fill="#fff"/></g>'+
'<rect x="36.5" y="48.5" width="21" height="16" rx="6" fill="rgba(255,255,255,.22)" stroke="#202227" stroke-width="2.4"/>'+
'<rect x="62.5" y="48.5" width="21" height="16" rx="6" fill="rgba(255,255,255,.22)" stroke="#202227" stroke-width="2.4"/>'+
'<path d="M57.5 54q2.5-2 5 0M36.5 54l-4-1.5M83.5 54l4-1.5" stroke="#202227" stroke-width="2.2" fill="none" stroke-linecap="round"/>'+
'<ellipse cx="41" cy="68" rx="4.5" ry="2.4" fill="#F28F8F" opacity=".4"/><ellipse cx="79" cy="68" rx="4.5" ry="2.4" fill="#F28F8F" opacity=".4"/>'+
'<path d="M51.5 70q8.5 9 17 0q-8.5 4-17 0z" fill="#8E3A2C"/><path d="M53.5 71q6.5 2.6 13 0" stroke="#fff" stroke-width="1.6" fill="none"/>'+
'</svg>';}
window.athitMascot=mascot;

/* ---------- build DOM ---------- */
var d=document,root=d.createElement('div');
var online=(function(){var h=new Date().getHours();return h>=17&&h<22})();
root.className='cw';root.dataset.v='a';
root.innerHTML=
'<button type="button" class="cw-launch" aria-label="เปิดแชทคุยกับ ATHIT SIRA"><span class="av">'+mascot({head:1})+'<span class="dot'+(online?'':' off')+'"></span></span><span class="lbl"><b>คุยกับเรา</b><small>สอบถาม · จองคิวคุยงาน</small></span><span class="cw-badge">1</span></button>'+
'<div class="cw-peek" role="button" tabindex="0" aria-label="เปิดแชท"><div class="say">สวัสดีครับ 👋<br>มีอะไรให้<b>ช่วย</b>ไหมครับ?</div><div class="body">'+mascot({wave:1})+'</div></div>'+
'<section class="cw-panel" role="dialog" aria-label="แชทกับ ATHIT SIRA" aria-modal="false">'+
 '<header class="cw-head"><span class="av">'+mascot({head:1})+'</span><span class="who"><strong>ATHIT SIRA</strong><small><i class="'+(online?'':'off')+'"></i>'+(online?'ออนไลน์ · ตอบเร็วช่วงนี้':'ตอบกลับช่วง 17.00–22.00 น.')+'</small></span><button type="button" class="cw-x" aria-label="ปิดแชท"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>'+
 '<div class="cw-hero"><h3>สวัสดีครับ<br>อยากให้แบรนด์ถูกเห็นใช่ไหม?</h3><p>คุยงาน สอบถาม หรือจองคิวได้ทันที · ตอบกลับ 17.00–22.00 น.</p><div class="big">'+mascot({wave:1})+'</div></div>'+
 '<div class="cw-body" aria-live="polite"></div>'+
 '<div class="cw-quick"></div>'+
 '<form class="cw-input" autocomplete="on"><input type="text" placeholder="พิมพ์ข้อความ..." aria-label="พิมพ์ข้อความ"><button type="submit" class="cw-send" aria-label="ส่ง"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-6 16-2-7z"/></svg></button></form>'+
 '<div class="cw-foot">ข้อความและการจองจะแจ้งไปที่อีเมลทีมงาน · ตอบกลับ 17.00–22.00 น.</div>'+
'</section>'+
'<div class="cw-toast" role="status"></div>'+
'<div class="cw-mail" aria-hidden="true"><div class="cw-mail-box"></div></div>';
d.body.appendChild(root);
var $=function(s){return root.querySelector(s)};
var body=$('.cw-body'),quick=$('.cw-quick'),form=$('.cw-input'),input=form.querySelector('input'),toast=$('.cw-toast'),mail=$('.cw-mail');

/* ---------- state ---------- */
var S={mode:'idle',data:{},started:false,last:null};
function open(){root.classList.add('open');var b=$('.cw-badge');if(b)b.remove();if(!S.started){S.started=true;start()}setTimeout(function(){if(matchMedia('(hover:hover)').matches)input.focus()},400)}
function close(){root.classList.remove('open')}
$('.cw-launch').onclick=open;$('.cw-peek').onclick=open;$('.cw-peek').onkeydown=function(e){if(e.key==='Enter'||e.key===' ')open()};
$('.cw-x').onclick=close;
d.addEventListener('keydown',function(e){if(e.key==='Escape'){if(mail.classList.contains('show'))mail.classList.remove('show');else close()}});
mail.onclick=function(e){if(e.target===mail||e.target.closest('[data-close]'))mail.classList.remove('show')};

/* ---------- rendering ---------- */
function scroll(){requestAnimationFrame(function(){body.scrollTop=body.scrollHeight})}
function row(who,html){var r=d.createElement('div');r.className='cw-row cw-'+who+(S.last===who?' cont':'');S.last=who;
 r.innerHTML=(who==='bot'?'<span class="mini">'+mascot({head:1})+'</span>':'')+'<div class="cw-msg"></div>';
 var m=r.querySelector('.cw-msg');if(who==='me')m.textContent=html;else m.innerHTML=html;body.appendChild(r);scroll();return r}
function me(t){return row('me',t)}
var queue=Promise.resolve();
function bot(html,after){queue=queue.then(function(){return new Promise(function(res){
 var t=d.createElement('div');t.className='cw-row cw-bot'+(S.last==='bot'?' cont':'');t.innerHTML='<span class="mini">'+mascot({head:1})+'</span><div class="cw-msg cw-typing"><i></i><i></i><i></i></div>';body.appendChild(t);scroll();
 setTimeout(function(){t.remove();row('bot',html);if(after)after();res()},Math.min(400+html.length*6,1100))})});return queue}
function chips(list){queue.then(function(){quick.innerHTML='';list.forEach(function(c,i){var b=d.createElement('button');b.type='button';b.className='cw-chip';b.style.animationDelay=(i*50)+'ms';b.textContent=c[0];b.onclick=function(){quick.innerHTML='';me(c[0]);c[1]()};quick.appendChild(b)})})}
function block(el){queue.then(function(){body.appendChild(el);S.last='blk';scroll()})}
function links(items){var w=d.createElement('div');w.className='cw-links';
 items.forEach(function(it){var a=d.createElement('a');a.className='cw-link';a.href=it.href;a.innerHTML='<span class="ic">'+it.ic+'</span><span><strong>'+it.t+'</strong><span class="s">'+it.s+'</span></span><span class="go">→</span>';
  a.onclick=function(e){if(it.href.charAt(0)==='#'){e.preventDefault();var el=d.querySelector(it.href);if(el){el.scrollIntoView({behavior:'smooth'});if(innerWidth<641)close()}}};w.appendChild(a)});block(w)}
function say(t){toast.innerHTML=t;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(function(){toast.classList.remove('show')},3600)}

/* ---------- flows ---------- */
var MENU=function(){chips([['⚡ คุยสดกับทีมงาน',liveIntro],['💼 สนใจใช้บริการ',interest],['💬 สอบถามข้อมูล',ask],['🎬 ดูผลงาน',works],['📅 จองคิวคุยงาน',book]])};
function start(){if(liveResume())return;bot('สวัสดีครับ 👋 ยินดีต้อนรับสู่ <b>ATHIT SIRA</b>');bot('วันนี้<b>สนใจใช้บริการ</b> หรืออยาก<b>สอบถาม</b>เรื่องไหนครับ? เลือกด้านล่าง หรือพิมพ์มาได้เลย');MENU()}
function home(){S.mode='idle';bot('มีอะไรให้ช่วยต่อไหมครับ? 😊');MENU()}

var SV={
 page:{t:'ดูแลเพจ + ผลิตสื่อ',m:'แพ็กเกจดูแลเพจพร้อมสื่อ <b>เริ่มต้น 2,500 บาท</b> — ผลิตสื่อ ภาพ วิดีโอสั้น โพสต์ตามแผนคอนเทนต์ และดูแลเพจ (ยังไม่รวมค่ายิงแอด)',l:{href:'#about',ic:'💎',t:'แพ็กเกจดูแลเพจ + สื่อ',s:'ดูรายละเอียดราคาเริ่มต้น'}},
 video:{t:'วิดีโอ / MV',m:'งานวิดีโอและมิวสิกวิดีโอ ตั้งแต่พัฒนาแนวคิด วางสตอรีบอร์ด กำกับ จนถึงตัดต่อ<br>ตัดต่อคลิป <b>เริ่มต้น 500 บาท</b> · รอรับ 1–2 วัน',l:{href:'#music',ic:'🎬',t:'music/',s:'ผลงานมิวสิกวิดีโอ'}},
 web:{t:'เว็บไซต์ & SEO',m:'ออกแบบเว็บไซต์ วางโครงสร้างเนื้อหาและคำค้นหาเพื่อให้ค้นเจอบน Google เชื่อมกับโซเชียลและ LINE OA<br><b>เริ่มต้น 3,500 บาท จ่ายครั้งเดียวจบ</b> · รายเดือนแค่ค่าโดเมน · ดูแลฟรี 3 เดือน<br>🎁 ก่อนมี.ค. 2570 แถมแผนการตลาด + ออกแบบฟรี<br>LINE OA ตอบแชทลูกค้า <b>เริ่มต้น 3,500 บาท</b> · ก่อนมี.ค. 2570 ลด 300 บาท + ดูแลฟรี 1 เดือน',l:{href:'#online',ic:'🌐',t:'online/',s:'กรณีศึกษาเว็บไซต์ & ดิจิทัล'}},
 ads:{t:'ยิงแอด FB / TikTok',m:'ยิงแอดตรงกลุ่มและสรุปผลทุกแคมเปญ — คิดค่าบริการแยกตามงบโฆษณา',l:{href:'#about',ic:'📈',t:'ขั้นตอน คิด → ผลิต → โพสต์ → ยิงแอด',s:'ดูวิธีทำงานแบบครบวงจร'}},
 all:{t:'ครบวงจร',m:'คิด ผลิต โพสต์ ยิงแอด และวัดผล — จบครบในทีมเดียว ไม่ต้องประสานหลายเจ้า',l:{href:'#index',ic:'✨',t:'index/',s:'ดูผลงานทุกหมวด'}}
};
function interest(){S.data.type='interest';bot('เยี่ยมเลยครับ 🙌 สนใจบริการด้านไหนครับ?');
 chips(Object.keys(SV).map(function(k){return [SV[k].t,function(){pickService(k)}]}))}
function pickService(k){var s=SV[k];S.data.service=s.t;bot(s.m);links([s.l]);
 bot('อยากนัดคุยรายละเอียดไหมครับ? เลือกวันเวลาที่สะดวก ทีมงานรับนัด <b>17.00–22.00 น.</b>');
 chips([['📅 จองคิวคุยงาน',book],['💬 ฝากข้อความไว้ก่อน',leave],['🏠 เมนูหลัก',home]])}

var FAQ=[
 ['ราคาเริ่มต้นเท่าไหร่?',function(){bot('แพ็กเกจดูแลเพจพร้อมสื่อ <b>เริ่มต้น 2,500 บาท</b> ครับ<br>รับทำเว็บไซต์ <b>เริ่มต้น 3,500 บาท จ่ายครั้งเดียวจบ</b> — รายเดือนจ่ายแค่ค่าโดเมน ดูแลฟรี 3 เดือนหลังส่งมอบ<br>🎁 จ้างก่อนมีนาคม 2570 แถมฟรีแผนการตลาด + ออกแบบฟรี<br>ตัดต่อคลิป <b>เริ่มต้น 500 บาท</b> — คิดคอนเทนต์ วางสตอรีบอร์ด ลำดับภาพ ใส่เสียง รอรับ 1–2 วัน<br>LINE Official Account เชื่อมต่อ/ทำระบบตอบแชท <b>เริ่มต้น 3,500 บาท</b> — ก่อนมี.ค. 2570 ลดทันที 300 บาท พร้อมดูแลหลังการขายฟรี 1 เดือน');links([SV.page.l]);afterFaq()}],
 ['รวมค่ายิงแอดไหม?',function(){bot('ยังไม่รวมครับ ค่ายิงแอดคิดแยกตามงบโฆษณาที่ลูกค้ากำหนด และมีสรุปผลให้ทุกแคมเปญ');afterFaq()}],
 ['ทำอะไรได้บ้าง?',function(){bot('ครบตั้งแต่ <b>คิด → ผลิต → โพสต์ → ยิงแอด & วัดผล</b><br>• วิดีโอ / MV<br>• คอนเทนต์ Facebook & TikTok<br>• เว็บไซต์ & SEO · LINE OA');links([SV.all.l]);afterFaq()}],
 ['ติดต่อช่องทางไหน?',function(){bot('โทร <a href="tel:0656944464"><b>065-694-4464</b></a> หรือฝากข้อความในแชทนี้ได้เลย ทีมงานจะได้รับทางอีเมลและตอบกลับช่วง <b>17.00–22.00 น.</b>');afterFaq()}],
 ['✍️ พิมพ์คำถามเอง',function(){S.mode='question';bot('พิมพ์คำถามมาได้เลยครับ 👇')}]
];
function ask(){S.data.type='question';bot('ถามได้เลยครับ หรือเลือกคำถามยอดฮิตด้านล่าง');chips(FAQ)}
function afterFaq(){chips([['📅 จองคิวคุยงาน',book],['💬 ถามเพิ่ม',ask],['🏠 เมนูหลัก',home]])}

function works(){bot('ผลงานแบ่งเป็นหมวดนี้ครับ แตะเพื่อเลื่อนไปดูได้เลย 👇');
 links([{href:'#featured',ic:'🏆',t:'featured/',s:'The Chevron Fund for Life Project'},{href:'#music',ic:'🎵',t:'music/',s:'มิวสิกวิดีโอ · 3 ผลงาน'},{href:'/content/',ic:'📱',t:'content/',s:'คอนเทนต์แบรนด์ · 5 ผลงาน'},{href:'#online',ic:'🌐',t:'online/',s:'เว็บไซต์ & ดิจิทัล'},{href:'#latest',ic:'🆕',t:'latest/',s:'อัพเดทล่าสุด · 6 คลิป'}]);
 bot('ถ้าชอบสไตล์ไหน จองคิวคุยงานต่อได้เลยครับ');chips([['📅 จองคิวคุยงาน',book],['💼 สนใจใช้บริการ',interest],['🏠 เมนูหลัก',home]])}

function leave(){S.data.type='message';S.mode='question';bot('พิมพ์ข้อความที่อยากฝากไว้ได้เลยครับ ทีมงานจะได้รับทางอีเมล 📧')}

/* ---------- booking ---------- */
function book(){S.data.type='booking';S.mode='book';bot('เลือก<b>วันที่สะดวก</b>ได้เลยครับ 📅<br><small>รับนัดคุยงาน 17.00–22.00 น. ทุกวัน</small>',function(){calendar()})}
function ymd(dt){return dt.getFullYear()+'-'+('0'+(dt.getMonth()+1)).slice(-2)+'-'+('0'+dt.getDate()).slice(-2)}
function calendar(){
 var card=d.createElement('div');card.className='cw-card';var now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),max=new Date(t0);max.setDate(max.getDate()+45);
 var view=new Date(t0.getFullYear(),t0.getMonth(),1);
 function draw(){var y=view.getFullYear(),m=view.getMonth(),first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate();
  var h='<div class="cw-cal-h"><button type="button" data-p aria-label="เดือนก่อน"'+(view<=new Date(t0.getFullYear(),t0.getMonth(),1)?' disabled':'')+'>‹</button><span>'+TH_M[m]+' '+(y+543)+'</span><button type="button" data-n aria-label="เดือนถัดไป"'+(new Date(y,m+1,1)>max?' disabled':'')+'>›</button></div><div class="cw-cal">';
  TH_WD.forEach(function(w){h+='<span class="wd">'+w+'</span>'});
  for(var i=0;i<first;i++)h+='<span></span>';
  for(var dd=1;dd<=n;dd++){var dt=new Date(y,m,dd),past=dt<t0||dt>max,todayFull=ymd(dt)===ymd(t0)&&now.getHours()>=21;
   h+='<button type="button" data-d="'+ymd(dt)+'"'+(past||todayFull?' disabled':'')+' class="'+(ymd(dt)===ymd(t0)?'today':'')+(S.data.date===ymd(dt)?' sel':'')+'">'+dd+'</button>'}
  card.innerHTML=h+'</div>';
  card.querySelector('[data-p]').onclick=function(){view=new Date(y,m-1,1);draw()};
  card.querySelector('[data-n]').onclick=function(){view=new Date(y,m+1,1);draw()};
  card.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){if(S.mode!=='book')return;S.data.date=b.dataset.d;draw();pickDate()}})}
 draw();block(card)}
function thDate(s){var p=s.split('-'),dt=new Date(+p[0],p[1]-1,+p[2]);return 'วัน'+TH_WDL[dt.getDay()]+'ที่ '+dt.getDate()+' '+TH_M[dt.getMonth()]+' '+(dt.getFullYear()+543)}
function loadTaken(date){if(!ENDPOINT)return Promise.resolve([]);return fetch(ENDPOINT+'?action=slots&date='+date).then(function(r){return r.json()}).then(function(j){return (j&&j.taken)||[]}).catch(function(){return []})}
function pickDate(){me(thDate(S.data.date));S.mode='slot';var tk=loadTaken(S.data.date);bot('ช่วงเวลาไหนสะดวกครับ? ⏰',function(){tk.then(function(taken){
 var card=d.createElement('div');card.className='cw-card';var g=d.createElement('div');g.className='cw-slots';
 var now=new Date(),isToday=S.data.date===ymd(now);
 SLOTS.forEach(function(s){var b=d.createElement('button');b.type='button';b.textContent=s+' น.';var hh=+s.slice(0,2);if((isToday&&hh<=now.getHours())||taken.indexOf(s)>=0){b.disabled=true;if(taken.indexOf(s)>=0)b.title='มีคิวแล้ว'}
  b.onclick=function(){if(S.mode!=='slot')return;g.querySelectorAll('button').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');S.data.time=s;me(s+' – '+(('0'+(hh+1)).slice(-2))+':00 น.');S.mode='name';bot('รับทราบครับ ✅ ขอ<b>ชื่อ</b>ของคุณหน่อยครับ')};g.appendChild(b)});
 card.appendChild(g);if(taken.length===SLOTS.length){bot('วันนี้คิวเต็มแล้วครับ ลองเลือกวันอื่นนะครับ 🙏');S.mode='book';calendar();return}body.appendChild(card);S.last='blk';scroll()})})}

/* contact collection (booking + questions) */
function askContact(){S.mode='name';bot('ขอ<b>ชื่อ</b>ของคุณหน่อยครับ ทีมงานจะได้ตอบกลับถูกคน 🙂')}
function onName(v){S.data.name=v;S.mode='phone';bot('ยินดีที่ได้รู้จักครับคุณ<b>'+esc(v)+'</b> 🙏 ขอ<b>เบอร์โทร หรือ LINE ID</b> สำหรับติดต่อกลับครับ')}
function onPhone(v){if(v.replace(/\s/g,'').length<4){bot('ขอเบอร์โทรหรือ LINE ID อีกครั้งนะครับ 🙏');return}S.data.phone=v;S.mode='email';bot('และ<b>อีเมล</b>สำหรับรับการยืนยันครับ (ข้ามได้)');chips([['ข้าม',function(){onEmail('')}]])}
function onEmail(v){if(v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){bot('รูปแบบอีเมลยังไม่ถูกนะครับ ลองอีกครั้ง หรือกดข้าม');chips([['ข้าม',function(){onEmail('')}]]);return}
 S.data.email=v;quick.innerHTML='';S.mode='confirm';summary()}
function summary(){var D=S.data,isB=D.type==='booking';
 bot(isB?'ตรวจสอบรายละเอียดการจองก่อนยืนยันนะครับ 👇':'ตรวจสอบข้อความก่อนส่งนะครับ 👇',function(){
  var c=d.createElement('div');c.className='cw-card';
  c.innerHTML='<div class="cw-sum">'+(isB?'<div><span>วันที่</span><b>'+thDate(D.date)+'</b></div><div><span>เวลา</span><b>'+D.time+' – '+(('0'+(+D.time.slice(0,2)+1)).slice(-2))+':00 น.</b></div>':'')+(D.service?'<div><span>บริการ</span><b>'+esc(D.service)+'</b></div>':'')+(D.msg?'<div><span>ข้อความ</span><b>'+esc(D.msg)+'</b></div>':'')+'<div><span>ชื่อ</span><b>'+esc(D.name)+'</b></div><div><span>ติดต่อ</span><b>'+esc(D.phone)+'</b></div>'+(D.email?'<div><span>อีเมล</span><b>'+esc(D.email)+'</b></div>':'')+'</div>';
  block(c);var edit=['✏️ แก้ไข',function(){S.data={type:D.type,service:D.service};D.type==='booking'?book():leave()}];
  if(isB||!ENDPOINT){chips([[isB?'✅ ยืนยันการจอง':'📨 ส่งข้อความ',submit],edit]);return}
  bot('อยาก<b>รอคุยกับทีมงานตอนนี้</b> หรือให้<b>ติดต่อกลับภายหลัง</b>ครับ?<br><small>คุยสด: ทีมงานจะตอบในแชทนี้ภายใน 5 นาที ถ้าเกินเวลา เราจะติดต่อกลับทาง '+esc(D.phone)+(D.email?' / '+esc(D.email):'')+'</small>');
  chips(S.wantLive?[['⚡ รอคุยสด (ไม่เกิน 5 นาที)',liveStart],['📨 ให้ติดต่อกลับภายหลัง',submit],edit]:[['📨 ให้ติดต่อกลับภายหลัง',submit],['⚡ รอคุยสด (ไม่เกิน 5 นาที)',liveStart],edit])})}
function submit(){var D=S.data,isB=D.type==='booking';S.mode='sending';
 send(D).then(function(res){
  if(!res||!res.ok){
   if(res&&res.error==='taken'){S.mode='slot';S.data.time=null;bot('ขออภัยครับ เวลานี้เพิ่งมีคนจองไป 🙏 เลือกเวลาอื่นได้เลย');S.mode='book';pickDateAgain();return}
   S.mode='confirm';bot('ส่งไม่สำเร็จครับ 😥 ลองอีกครั้ง หรือโทร <a href="tel:0656944464"><b>065-694-4464</b></a>');chips([['🔁 ลองส่งอีกครั้ง',submit],['🏠 เมนูหลัก',home]]);return}
  S.mode='done';
  if(res.fallback){fallbackDone(D,isB);return}
  bot(isB?'จองคิวเรียบร้อยครับ 🎉 ทีมงานจะยืนยันกลับช่วง <b>17.00–22.00 น.</b>':'ได้รับข้อความแล้วครับ ✅ ทีมงานจะตอบกลับช่วง <b>17.00–22.00 น.</b>',function(){
   var c=d.createElement('div');c.className='cw-card';
   c.innerHTML='<div style="font-weight:600;font-size:14.5px">'+(isB?'📅 '+thDate(D.date)+' · '+D.time+' น.':'💬 '+esc((D.msg||'').slice(0,60)))+'</div><span class="cw-status"><i></i>'+(isB?'จองแล้ว · รอทีมงานยืนยัน':'รอตอบกลับ')+'</span><div class="cw-acts">'+(isB?'<button type="button" class="cw-btn p" data-ics>＋ เพิ่มลงปฏิทิน</button>':'')+'</div>';
   var ib=c.querySelector('[data-ics]');if(ib)ib.onclick=function(){ics(D)};
   block(c);
   chips([['🎬 ดูผลงานระหว่างรอ',works],['🏠 เมนูหลัก',home]]);
  });
  say('📧 ส่งรายละเอียดถึงทีมงานแล้ว');
 })}

/* ---------- send (mock → Apps Script when ENDPOINT set) ---------- */
function send(D){var payload=Object.assign({page:location.href,hp:''},D);
 if(!ENDPOINT){console.info('[athit-chat] mock send',payload);return new Promise(function(r){setTimeout(function(){r({ok:true,fallback:true})},400)})}
 return fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).then(function(r){return r.json()}).catch(function(){return {ok:false}})}
function pickDateAgain(){S.mode='book';calendar()}
function mailText(D){var isB=D.type==='booking';
 var sub=isB?'[จองคิว] '+D.name+' — '+thDate(D.date)+' '+D.time+' น.':'[สอบถาม] '+D.name+(D.service?' — '+D.service:'');
 var L=[];if(isB)L.push('วันเวลานัด: '+thDate(D.date)+' '+D.time+'–'+(('0'+(+D.time.slice(0,2)+1)).slice(-2))+':00 น.');
 if(D.service)L.push('บริการที่สนใจ: '+D.service);if(D.msg)L.push('ข้อความ: '+D.msg);
 L.push('ชื่อ: '+D.name,'เบอร์ / LINE: '+D.phone);if(D.email)L.push('อีเมล: '+D.email);L.push('','ส่งจากแชทบนเว็บไซต์ athitstudio.online');
 return 'mailto:'+STUDIO_MAIL+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(L.join('\n'))}
function fallbackDone(D,isB){
 bot('อีกขั้นเดียวครับ 📧 กด <b>ส่งอีเมลถึงทีมงาน</b> เพื่อยืนยัน'+(isB?'คิว':'ข้อความ')+' ทีมงานจะตอบกลับช่วง <b>17.00–22.00 น.</b>',function(){
  var c=d.createElement('div');c.className='cw-card';
  c.innerHTML='<div style="font-weight:600;font-size:14.5px">'+(isB?'📅 '+thDate(D.date)+' · '+D.time+' น.':'💬 '+esc((D.msg||'').slice(0,60)))+'</div><span class="cw-status"><i></i>รอส่งอีเมลยืนยัน</span><div class="cw-acts"><a class="cw-btn p" href="'+mailText(D)+'">📧 ส่งอีเมลถึงทีมงาน</a>'+(isB?'<button type="button" class="cw-btn s" data-ics>＋ เพิ่มลงปฏิทิน</button>':'')+'<a class="cw-btn s" href="tel:0656944464">📞 โทร 065-694-4464</a></div>';
  var ib=c.querySelector('[data-ics]');if(ib)ib.onclick=function(){ics(D)};
  c.querySelector('a.cw-btn.p').addEventListener('click',function(){var st=c.querySelector('.cw-status');st.classList.add('ok');st.innerHTML='<i></i>'+(isB?'ส่งแล้ว · รอทีมงานยืนยัน':'ส่งแล้ว · รอตอบกลับ')});
  block(c);chips([['🎬 ดูผลงานระหว่างรอ',works],['🏠 เมนูหลัก',home]]);
 })}
function preview(D){var isB=D.type==='booking';
 var sub=isB?'[จองคิว] '+D.name+' — '+thDate(D.date)+' '+D.time+' น.':'[ข้อความใหม่] '+D.name+(D.service?' — '+D.service:'');
 var rows=(isB?'<tr><td>วันเวลา</td><td><b>'+thDate(D.date)+'<br>'+D.time+' – '+(('0'+(+D.time.slice(0,2)+1)).slice(-2))+':00 น.</b></td></tr>':'')+(D.service?'<tr><td>บริการที่สนใจ</td><td>'+esc(D.service)+'</td></tr>':'')+(D.msg?'<tr><td>ข้อความ</td><td>'+esc(D.msg)+'</td></tr>':'')+'<tr><td>ชื่อ</td><td>'+esc(D.name)+'</td></tr><tr><td>เบอร์ / LINE</td><td>'+esc(D.phone)+'</td></tr>'+(D.email?'<tr><td>อีเมลลูกค้า</td><td>'+esc(D.email)+'</td></tr>':'')+'<tr><td>สถานะ</td><td>'+(isB?'รอยืนยันนัด':'รอตอบกลับ')+' (ตอบกลับ 17.00–22.00 น.)</td></tr>';
 mail.querySelector('.cw-mail-box').innerHTML='<div class="cw-mail-top"><span>ตัวอย่างอีเมลที่ทีมงานจะได้รับ</span><button type="button" class="cw-x" data-close aria-label="ปิด">✕</button></div><div class="cw-mail-sub">'+esc(sub)+'</div><div class="cw-mail-meta"><div><b>จาก</b>ATHIT SIRA Chat &lt;no-reply&gt;</div><div><b>ถึง</b>'+STUDIO_MAIL+'</div>'+(D.email?'<div><b>Reply-To</b>'+esc(D.email)+'</div>':'')+'</div><div class="cw-mail-body">'+(isB?'มีลูกค้าจองคิวคุยงานผ่านแชทบนเว็บไซต์ 📅<br>นัดนี้ถูกเพิ่มลง Google Calendar พร้อมแจ้งเตือนล่วงหน้า 30 นาที':'มีข้อความใหม่จากแชทบนเว็บไซต์ 💬')+'<table style="margin-top:10px">'+rows+'</table>'+(D.email?'<a class="cw-mail-cta" href="mailto:'+esc(D.email)+'">ตอบกลับลูกค้า</a>':'')+'</div>';
 mail.classList.add('show');mail.setAttribute('aria-hidden','false')}
function ics(D){var p=D.date.split('-'),hh=+D.time.slice(0,2);function z(n){return ('0'+n).slice(-2)}
 var s=new Date(Date.UTC(+p[0],p[1]-1,+p[2],hh-7,0,0)),e=new Date(s.getTime()+3600000);
 function f(x){return x.getUTCFullYear()+z(x.getUTCMonth()+1)+z(x.getUTCDate())+'T'+z(x.getUTCHours())+z(x.getUTCMinutes())+'00Z'}
 var txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ATHIT SIRA//Chat//TH','BEGIN:VEVENT','UID:'+Date.now()+'@athitstudio.online','DTSTAMP:'+f(new Date()),'DTSTART:'+f(s),'DTEND:'+f(e),'SUMMARY:คุยงานกับ ATHIT SIRA','DESCRIPTION:'+(D.service?'บริการ: '+D.service+'\\n':'')+'ติดต่อ: 065-694-4464','ORGANIZER:mailto:'+STUDIO_MAIL,'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:อีก 30 นาทีคุยงานกับ ATHIT SIRA','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 var a=d.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='athit-sira-booking.ics';a.click();say('📅 ดาวน์โหลดไฟล์ปฏิทินแล้ว')}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}


/* ---------- คุยสด: รอได้ 5 นาที แล้วสลับเป็นติดต่อกลับ ---------- */
var L=null,LKEY='cw-live';
function liveIntro(){S.data={type:'question'};S.wantLive=true;S.mode='question';
 bot('ได้เลยครับ ⚡ พิมพ์เรื่องที่อยากคุยได้เลย<br><small>ทีมงานจะเข้ามาตอบในแชทนี้ภายใน 5 นาที ถ้าเกินเวลา เราจะติดต่อกลับทางช่องทางที่คุณให้ไว้</small>')}
function liveSave(){try{if(L&&!L.end)sessionStorage.setItem(LKEY,JSON.stringify({id:L.id,k:L.k,t0:L.t0,phone:L.phone,email:L.email,staff:L.staff,out:L.out}));else sessionStorage.removeItem(LKEY)}catch(e){}}
function liveResume(){var o;try{o=JSON.parse(sessionStorage.getItem(LKEY)||'null')}catch(e){}
 if(!o||!ENDPOINT||Date.now()-o.t0>30*60000)return false;
 bot('กลับมาที่แชทสดเดิมนะครับ 💬');liveBegin(o,true);return true}
function liveStart(){var D=S.data;S.mode='sending';S.wantLive=false;
 send(Object.assign({},D,{type:'live'})).then(function(res){
  if(!res||!res.ok||!res.k){S.mode='confirm';bot('เปิดแชทสดไม่สำเร็จครับ 😥 ให้ทีมงานติดต่อกลับแทนได้เลย');chips([['📨 ให้ติดต่อกลับภายหลัง',submit],['🔁 ลองอีกครั้ง',liveStart]]);return}
  bot('ส่งถึงทีมงานแล้วครับ ⚡ กำลังเรียกทีมงานเข้ามาในแชทนี้…',function(){liveBegin({id:res.id,k:res.k,t0:Date.now(),phone:D.phone,email:D.email},false)});
  say('⚡ แจ้งทีมงานแล้ว');
 })}
function liveBegin(o,resume){
 L={id:o.id,k:o.k,t0:o.t0,phone:o.phone,email:o.email,n:resume?0:1,staff:!!o.staff,out:!!o.out,end:false,els:{},fails:0};S.mode='live';
 var c=d.createElement('div');c.className='cw-card cw-live';
 c.innerHTML='<div class="cw-lv"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg"/></svg><b>5:00</b></div><div class="cw-lvt"><strong>กำลังเรียกทีมงาน…</strong><span>ทีมงานจะตอบในแชทนี้ · พิมพ์เพิ่มได้ระหว่างรอ</span></div><button type="button" class="cw-lvx">ไม่รอแล้ว</button>';
 L.card=c;c.querySelector('.cw-lvx').onclick=function(){if(!L.staff&&!L.out){me('ไม่รอแล้ว ให้ติดต่อกลับ');liveOut()}};
 block(c);queue.then(function(){liveSave();liveTick();L.tk=setInterval(liveTick,1000);livePoll()});
 if(L.out)liveCardOut();if(L.staff)liveCardStaff()}
function liveLeft(){return Math.max(0,300-Math.floor((Date.now()-L.t0)/1000))}
function liveTick(){if(!L||L.end)return;var c=L.card;
 if(L.staff||L.out){clearInterval(L.tk);return}
 var s=liveLeft(),fg=c.querySelector('.fg');c.querySelector('.cw-lv b').textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);
 fg.style.strokeDashoffset=String(119.4*(1-s/300));
 if(s<=0)liveOut()}
function liveCardStaff(){var c=L.card;c.classList.remove('out');c.classList.add('on');c.querySelector('.cw-lvt strong').textContent='🟢 ทีมงานเข้าร่วมแชทแล้ว';c.querySelector('.cw-lvt span').textContent='คุยต่อในแชทนี้ได้เลย';c.querySelector('.cw-lv b').textContent='LIVE'}
function liveCardOut(){var c=L.card;c.classList.add('out');c.querySelector('.cw-lvt strong').textContent='รอติดต่อกลับ';c.querySelector('.cw-lvt span').textContent='ถ้าทีมงานว่างก่อน จะตอบในแชทนี้';c.querySelector('.cw-lv b').textContent='✓'}
function liveOut(){if(!L||L.out||L.staff)return;L.out=true;clearInterval(L.tk);liveCardOut();liveSave();
 fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({type:'live_timeout',id:L.id,k:L.k})}).catch(function(){});
 bot('ขออภัยครับ ตอนนี้ทีมงานยังไม่ว่าง 🙏 เราจะ<b>ติดต่อกลับทาง '+esc(L.phone)+'</b>'+(L.email?' หรืออีเมล <b>'+esc(L.email)+'</b>':'')+' โดยเร็วที่สุด<br><small>ถ้าทีมงานว่างก่อน ข้อความจะขึ้นในแชทนี้ครับ</small>');
 chips([['🎬 ดูผลงานระหว่างรอ',works],['🏠 เมนูหลัก',liveHome]])}
function liveHome(){liveStop();home()}
function liveStop(){if(!L)return;L.end=true;clearInterval(L.tk);clearTimeout(L.pt);try{sessionStorage.removeItem(LKEY)}catch(e){}}
function staffRow(m){var r=row('bot','<small class="cw-staff">ทีมงาน ATHIT SIRA</small><span class="tx"></span>');r.querySelector('.tx').textContent=m.text;if(m.edited)liveMark(r,'(แก้ไขแล้ว)');return r}
function liveMark(r,t){var e=r.querySelector('.cw-ed');if(!e){e=d.createElement('small');e.className='cw-ed';r.querySelector('.cw-msg').appendChild(e)}e.textContent=' '+t}
function livePoll(){if(!L||L.end)return;
 fetch(ENDPOINT+'?action=live&id='+encodeURIComponent(L.id)+'&k='+encodeURIComponent(L.k)+'&n='+L.n).then(function(r){return r.json()}).then(function(j){
  if(!j||!j.ok){if(j&&j.error==='expired'){liveStop();return}throw 0}
  L.fails=0;
  (j.msgs||[]).forEach(function(m){
   if(m.by==='admin'){L.els[m.i]=staffRow(m);if(!L.staff){L.staff=true;liveCardStaff();liveSave();quick.innerHTML='';if(document.hidden)document.title='💬 ทีมงานตอบแล้ว · '+document.title.replace(/^💬[^·]*· /,'')}}
   else if(m.by==='customer'&&L.n===0){L.els[m.i]=me(m.text)}
   else if(m.by==='system'&&L.n===0){row('bot',esc(m.text))}
  });
  (j.edits||[]).forEach(function(e){var r=L.els[e.i];if(!r)return;
   if(e.deleted){r.querySelector('.cw-msg').innerHTML='<i class="cw-del">ข้อความถูกลบ</i>'}
   else{var t=r.querySelector('.tx');if(t&&t.textContent!==e.text){t.textContent=e.text;liveMark(r,'(แก้ไขแล้ว)')}}});
  L.n=j.total;
  if(j.status==='waiting'&&!L.out&&!L.staff&&liveLeft()<=0){L.out=true;liveCardOut()}
  if(j.status==='done'){bot('ทีมงานปิดการสนทนาแล้ว ขอบคุณที่ติดต่อ ATHIT SIRA ครับ 🙏');liveStop();chips([['🏠 เมนูหลัก',home]]);return}
  liveNext()}).catch(function(){L.fails++;liveNext()})}
function liveNext(){if(!L||L.end)return;var age=Date.now()-L.t0;if(age>30*60000){liveStop();return}
 var ms=document.hidden?15000:(L.staff?3000:(L.out?10000:4000));if(L.fails>2)ms=15000;L.pt=setTimeout(livePoll,ms)}
function liveSend(v){if(!L){return}
 var r=d.querySelector('.cw-row.cw-me:last-child');
 fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({type:'live_msg',id:L.id,k:L.k,text:v})}).then(function(x){return x.json()}).then(function(j){
  if(!j||!j.ok)throw 0;if(r)r.classList.add('sent')}).catch(function(){if(r)liveMark(r,'ส่งไม่สำเร็จ');say('ส่งไม่สำเร็จ ลองอีกครั้งครับ')})}
document.addEventListener('visibilitychange',function(){if(!document.hidden){document.title=document.title.replace(/^💬[^·]*· /,'');if(L&&!L.end){clearTimeout(L.pt);livePoll()}}});

/* ---------- typed input ---------- */
form.onsubmit=function(e){e.preventDefault();var v=input.value.trim();if(!v)return;input.value='';quick.innerHTML='';me(v);
 switch(S.mode){
  case 'question':S.data.msg=v;bot('ขอบคุณครับ 🙏 ข้อความนี้จะส่งถึงทีมงาน');askContact();return;
  case 'name':onName(v);return;
  case 'phone':onPhone(v);return;
  case 'email':onEmail(v);return;
  case 'book':case 'slot':bot('เลือกวันและเวลาจากปฏิทินด้านบนได้เลยครับ 👆');return;
  case 'live':liveSend(v);return;
 }
 var t=v.toLowerCase();
 if(/ราคา|เท่าไ|กี่บาท|price/.test(t))return FAQ[0][1]();
 if(/แอด|ads|โฆษณา/.test(t))return FAQ[1][1]();
 if(/ผลงาน|portfolio|ตัวอย่าง/.test(t))return works();
 if(/จอง|นัด|คิว|book/.test(t))return book();
 if(/mv|วิดีโอ|วีดีโอ|เพลง|video/.test(t))return pickService('video');
 if(/เว็บ|seo|web/.test(t))return pickService('web');
 if(/เพจ|page|คอนเทนต์|content/.test(t))return pickService('page');
 if(/สวัสดี|hello|hi\b/.test(t)){bot('สวัสดีครับ 😊 ให้ช่วยเรื่องไหนดีครับ?');return MENU()}
 S.data.type='question';S.data.msg=v;bot('ขอบคุณสำหรับข้อความครับ 🙏 ผมจะส่งต่อให้ทีมงานตอบกลับ');askContact();
};

window.athitChat={open:open,close:close,setVariant:function(v){root.dataset.v=v;try{localStorage.setItem('cwv',v)}catch(e){}}};
})();
