/* ── CHAT WIDGET ─────────────────────────────────────────── */
/* Placeholder contact details — replace with the real ones in one place. */
const GY_CHAT={
  phone:'+233200000000',        phoneDisplay:'053-089-2489',
  emergencyPhone:'+233240000000', emergencyDisplay:'024-000-0000',
  whatsapp:'233200000000',       // digits only, no "+"
  mapsUrl:'https://maps.google.com/?q=EMEFS+Estate+Police+Station,+Tema-Akosombo+Highway,+Afienya-Mataheko,+Ghana'
};
const gyWrap=document.getElementById('gy-chat');
const gyPanel=document.getElementById('gy-chat-panel');
const gyLog=document.getElementById('gy-chat-log');
const gyQuick=document.getElementById('gy-chat-quick');
const gyForm=document.getElementById('gy-chat-form');
const gyInput=document.getElementById('gy-chat-input');
const gyLauncher=document.getElementById('gy-chat-launcher');
const gyClose=document.getElementById('gy-chat-close');
const gyRM=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
const gyWA='https://wa.me/'+GY_CHAT.whatsapp+'?text='+encodeURIComponent('Hello Graceyard Hospital, I have a question.');

const gyActCall={label:'Call us',kind:'link',href:'tel:'+GY_CHAT.phone};
const gyActWA={label:'WhatsApp',kind:'link',href:gyWA};
const gyActBook={label:'Open booking form',kind:'booking'};

const gyIntents=[
  {keys:['emergency','urgent','ambulance','accident','critical','severe','bleeding','collapsed','unconscious'],
   emergency:true,
   reply:()=>({text:'If this is a medical emergency, call our after-hours line now — it is answered after 8 PM daily. During the day, come straight to the hospital.',
     actions:[{label:'Call '+GY_CHAT.emergencyDisplay,kind:'link',href:'tel:'+GY_CHAT.emergencyPhone}]})},

  {rx:/\bhow (are|r) (you|u|things|you doing|you today)\b|how's it going|hows it going|how do you do/,
   reply:()=>({text:"I'm doing well, thanks for asking! I'm here to help you with anything about Graceyard Hospital. What can I do for you?"})},

  {keys:['price','prices','cost','fee','fees','how much','charge','insurance','nhis'],
   reply:()=>({text:'Fees vary by service, so the team gives you exact pricing based on what you need. Please call or message us on WhatsApp for current rates.',
     actions:[gyActCall,gyActWA]})},

  {keys:['book','booking','appointment','appointmnet','consult','consultation','schedule','register','see a doctor','see the doctor','reserve'],
   reply:(raw)=>{
     const svc=gyDetectService(raw);
     return {text:'I can take you to the booking form'+(svc?' with "'+svc.replace(/ \(.*\)/,'')+'" selected':'')+' — fill in your details and our team confirms within one business day.',
       actions:[svc?{label:'Open booking form',kind:'booking',service:svc}:gyActBook,gyActCall]};
   }},

  {keys:['hour','hours','open','opening','close','closing','time','when are you','what time','today','weekend','sunday','saturday'],
   reply:()=>({text:'Opening hours:\n• Monday – Saturday: 8:00 AM – 8:00 PM\n• Sunday: closed — call ahead for urgent needs\n• After-hours line: available after 8 PM daily'})},

  {keys:['where','location','located','address','directions','direction','map','find you','how do i get','get there','area'],
   reply:()=>({text:'Graceyard Hospital is off the Tema-Akosombo Highway, at EMEFS Estate Police Station, Afienya-Mataheko, Greater Accra.',
     actions:[{label:'Get directions',kind:'link',href:GY_CHAT.mapsUrl}]})},

  {keys:['service','services','clinic','treat','specialist','dental','dentist','lab','laboratory','pharmacy','scan','x-ray','xray','ultrasound','imaging','paediatric','pediatric','children','physio','physical therapy','gynae','gynaecology','obstetric','pregnan','antenatal','pain management'],
   reply:()=>({text:'We offer General & Specialist clinics, Obstetrics & Gynaecology, Paediatrics, Pain Management, Physical Therapy, Dental Care, Ultrasound & X-Ray imaging, plus an in-house Pharmacy and Laboratory.',
     actions:[{label:'See all services',kind:'scroll',sel:'#services-section'},gyActBook]})},

  {keys:['call','phone','contact','number','reach','whatsapp','speak','talk','someone','agent','human','representative','support'],
   reply:()=>({text:'You can reach our team directly:',
     actions:[gyActCall,gyActWA]})},

  {rx:/\b(help|assist|assistance|support me|need (a hand|help|assistance)|can you help|i need your help)\b/,
   reply:()=>({text:'Of course — I can help with our opening hours, directions to the hospital, the services we offer, pricing questions, or booking an appointment. What do you need?'})},

  {rx:/\b(hi|hey|hiya|hello|yo|howdy|good (morning|afternoon|evening|day))\b/,
   reply:()=>({text:'Hello! I can help with opening hours, our location, services, or booking an appointment. What do you need?'})},

  {keys:['thank','thx','appreciate','cheers','much obliged'],
   reply:()=>({text:"You're welcome! Anything else I can help with?"})},

   {keys:['alright','great','next time', 'byee'],
   reply:()=>({text:"See you later!"})},


  {rx:/\b(bye|goodbye|good bye|see ya|see you later|farewell|catch you later|that is all| thank you)\b|^take care/,
   reply:()=>({text:'Thanks for stopping by. Take care, and we hope to see you at Graceyard Hospital soon!'})}
];

const gyDefaultQuick=[
  {label:'Opening hours',send:'opening hours'},
  {label:'Location',send:'where are you located'},
  {label:'Book appointment',send:'book an appointment'},
  {label:'Talk to us',send:'talk to someone'},
  {label:'Emergency',send:'emergency'}
];

function gyEsc(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML;}

function gyDetectService(raw){
  const t=(raw||'').toLowerCase();
  const map=[
    ['dental','Dental Care'],['dentist','Dental Care'],
    ['paediatric','Paediatrics'],['pediatric','Paediatrics'],['my child','Paediatrics'],['my son','Paediatrics'],['my daughter','Paediatrics'],
    ['physio','Physical Therapy'],['physical therapy','Physical Therapy'],
    ['pain','Pain Management'],
    ['ultrasound','Ultrasound & X-Ray Imaging'],['x-ray','Ultrasound & X-Ray Imaging'],['xray','Ultrasound & X-Ray Imaging'],['scan','Ultrasound & X-Ray Imaging'],['imaging','Ultrasound & X-Ray Imaging'],
    ['lab','Laboratory'],['blood test','Laboratory'],
    ['pharmac','Pharmacy'],
    ['gynae','Obstetrics & Gynaecology'],['obstetric','Obstetrics & Gynaecology'],['pregnan','Obstetrics & Gynaecology'],['antenatal','Obstetrics & Gynaecology'],
    ['cardio','Specialist Clinic (Cardiology & Urology)'],['urolog','Specialist Clinic (Cardiology & Urology)'],['specialist','Specialist Clinic (Cardiology & Urology)'],
    ['general','General Clinic']
  ];
  for(const pair of map){ if(t.includes(pair[0])) return pair[1]; }
  return '';
}

function gyMatch(raw){
  const t=raw.toLowerCase();
  for(const it of gyIntents){
    if(it.rx && it.rx.test(t)) return it;
    if(it.keys && it.keys.some(k=>t.includes(k))) return it;
  }
  return null;
}

function gyRenderActions(box,actions){
  if(!actions||!actions.length) return;
  const row=document.createElement('div');
  row.className='gy-msg-actions';
  actions.forEach(a=>{
    let el;
    if(a.kind==='link'){
      el=document.createElement('a');
      el.href=a.href;el.className='gy-act';
      if(a.href.indexOf('http')===0){ el.target='_blank'; el.rel='noopener noreferrer'; }
    }else{
      el=document.createElement('button');
      el.type='button';el.className='gy-act';
      el.addEventListener('click',()=>{
        if(a.kind==='booking') gyGoBooking(a.service);
        else if(a.kind==='scroll') gyGoScroll(a.sel);
      });
    }
    el.textContent=a.label;
    row.appendChild(el);
  });
  box.appendChild(row);
}

function gyAppend(kind,text,actions){
  const box=document.createElement('div');
  box.className='gy-msg '+(kind==='user'?'gy-msg-user':kind==='emergency'?'gy-msg-emergency':'gy-msg-bot');
  box.innerHTML=gyEsc(text);
  gyRenderActions(box,actions);
  gyLog.appendChild(box);
  gyLog.scrollTop=gyLog.scrollHeight;
  return box;
}

function gyRenderQuick(items){
  gyQuick.innerHTML='';
  (items||gyDefaultQuick).forEach(q=>{
    const b=document.createElement('button');
    b.type='button';b.className='gy-chip';b.textContent=q.label;
    b.addEventListener('click',()=>gyHandle(q.send||q.label));
    gyQuick.appendChild(b);
  });
}

function gyGoScroll(sel){
  const t=document.querySelector(sel);
  gySetOpen(false);
  if(t){ t.scrollIntoView({behavior:'smooth'}); }
  else if(sel&&sel.startsWith('#')){ window.location.href='index.html'+sel; }
}

function gyGoBooking(service){
  const wrap=document.getElementById('booking-form-wrap');
  gySetOpen(false);
  if(!wrap){ window.location.href='index.html#contact-section'; return; }
  wrap.scrollIntoView({behavior:'smooth'});
  if(service){
    const sel=document.getElementById('f-service');
    if(sel){
      const opt=[...sel.options].find(o=>o.value===service||o.text===service);
      if(opt){ sel.value=opt.value; sel.dispatchEvent(new Event('change')); }
    }
  }
  const first=document.getElementById('f-fname');
  if(first) setTimeout(()=>first.focus(),600);
}

let gyBusy=false;
function gyHandle(raw){
  const text=(raw||'').trim();
  if(!text||gyBusy) return;
  gyAppend('user',text);
  gyInput.value='';
  gyBusy=true;
  const typing=document.createElement('div');
  typing.className='gy-typing';
  typing.innerHTML='<span></span><span></span><span></span>';
  gyLog.appendChild(typing);
  gyLog.scrollTop=gyLog.scrollHeight;
  const it=gyMatch(text);
  const done=()=>{
    typing.remove();
    if(it){ const r=it.reply(text); gyAppend(it.emergency?'emergency':'bot',r.text,r.actions); }
    else{
      gyAppend('bot',"I'm not sure about that one. You can call us, message on WhatsApp, or book a consultation and the team will help.",
        [gyActCall,gyActWA,gyActBook]);
    }
    gyRenderQuick();
    gyBusy=false;
  };
  if(gyRM) done(); else setTimeout(done,450);
}

let gyGreeted=false;
function gySetOpen(open){
  gyWrap.dataset.open=open?'true':'false';
  gyLauncher.setAttribute('aria-expanded',open?'true':'false');
  gyLauncher.setAttribute('aria-label',open?'Close chat':'Open chat');
  if(open){
    gyWrap.dataset.seen='true';
    if(!gyGreeted){
      gyGreeted=true;
      gyAppend('bot','Hi, welcome to Graceyard Hospital. I can help with opening hours, directions, our services, or booking an appointment.');
      gyRenderQuick();
    }
    setTimeout(()=>gyInput.focus(),gyRM?0:300);
  }else{
    gyLauncher.focus();
  }
}

gyLauncher.addEventListener('click',()=>gySetOpen(gyWrap.dataset.open!=='true'));
gyClose.addEventListener('click',()=>gySetOpen(false));
gyForm.addEventListener('submit',e=>{ e.preventDefault(); gyHandle(gyInput.value); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&gyWrap.dataset.open==='true') gySetOpen(false); });
const gyMenuBtn=document.getElementById('mobile-menu-btn');
if(gyMenuBtn) gyMenuBtn.addEventListener('click',()=>{ if(gyWrap.dataset.open==='true') gySetOpen(false); });
/* Unread dot + "Need help?" bubble: shown on every page load until the chat
   is first opened (deliberately not persisted, so a refresh brings them back) */
document.getElementById('gy-chat-nudge-open').addEventListener('click',()=>gySetOpen(true));
document.getElementById('gy-chat-nudge-x').addEventListener('click',()=>{
  gyWrap.dataset.nudge='dismissed';
  gyLauncher.focus();
});
setTimeout(()=>{ if(gyWrap.dataset.nudge!=='dismissed') gyWrap.dataset.nudge='true'; },4500);
