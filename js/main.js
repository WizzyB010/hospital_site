/* ── CURSOR ──────────────────────────────────────────────── */
const cur = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', e=>{
  mx=e.clientX; my=e.clientY;
  cur.style.left=mx+'px'; cur.style.top=my+'px';
});
(function animRing(){
  rx+=(mx-rx)*.12; ry+=(my-ry)*.12;
  ring.style.left=rx+'px'; ring.style.top=ry+'px';
  requestAnimationFrame(animRing);
})();

/* ── YEAR ─────────────────────────────────────────────────── */
document.getElementById('fyear').textContent=new Date().getFullYear();

/* ── PRELOADER ────────────────────────────────────────────── */
const preloader=document.getElementById('preloader');
const loaderNum=document.getElementById('loader-num');
const loaderBar=document.getElementById('loader-bar');
/* Hold the preloader until the logo has finished assembling (cross risen) */
const logoReady=new Promise(res=>{
  const cross=document.querySelector('.ll-cross');
  if(!cross||window.matchMedia('(prefers-reduced-motion:reduce)').matches) return res();
  cross.addEventListener('animationend',e=>{ if(e.animationName==='ll-rise') res(); });
  setTimeout(res,2600);
});
let progress=0;
const loadInterval=setInterval(()=>{
  const step=Math.random()*3+1;
  progress=Math.min(100,progress+step);
  loaderNum.textContent=Math.floor(progress);
  loaderBar.style.width=progress+'%';
  if(progress>=100){
    clearInterval(loadInterval);
    logoReady.then(()=>setTimeout(startIntro,350));
  }
},28);

function startIntro(){
  /* Preloader out */
  gsap.to(preloader,{
    clipPath:'inset(0 0 100% 0)',
    duration:1.1,
    ease:'power4.inOut',
    onComplete:()=>{ preloader.style.display='none'; }
  });
  gsap.to(preloader,{ opacity:0, duration:.5, delay:.6, ease:'power2.inOut' });

  /* Hero in sequence */
  const tl=gsap.timeline({ delay:.5 });
  tl.to('#hero-eyebrow',{ opacity:1, y:0, duration:.7, ease:'power3.out' })
    .to('.hero-title-word',{
      y:0, duration:.9, ease:'power4.out', stagger:.1
    },'-=.3')
    .to('#hero-motto',{ opacity:1, y:0, duration:.6, ease:'power3.out' },'-=.35')
    .to('#hero-sub',{ opacity:1, y:0, duration:.7, ease:'power3.out' },'-=.35')
    .to('#hero-cta',{ opacity:1, y:0, duration:.7, ease:'power3.out' },'-=.4')
    .to('#hero-stats',{ opacity:1, y:0, duration:.7, ease:'power3.out' },'-=.3')
    .to('#scroll-indicator',{ opacity:1, duration:.5, ease:'power2.out' },'-=.3');

  /* Full-page video fade in */
  gsap.fromTo('#video-bg',
    { opacity:0 },
    { opacity:1, duration:2.5, ease:'power2.out', delay:.3 }
  );
  /* Particle canvas (hero, desktop only) */
  gsap.fromTo('#three-canvas',
    { opacity:0 },
    { opacity:.6, duration:2, ease:'power2.out', delay:1 }
  );

  /* Start title cycling after intro sequence settles */
  setTimeout(startTitleCycle, 3600);
}

/* ── HERO TITLE CYCLE ─────────────────────────────────────── */
const heroTitlePhrases = [
  { l1:['Your','Health.'],   l2:['Our','Purpose.']  },
  { l1:['Your','Care.'],     l2:['Our','Mission.']  },
  { l1:['Your','Life.'],     l2:['Our','Calling.']  },
  { l1:['Better','Health.'], l2:['Starts','Here.']  },
  { l1:['Expert','Care.'],   l2:['Always','Near.']  },
  { l1:['One','Goal.'],      l2:['Your','Health.']  },
];
let heroTitleIdx = 0;

function startTitleCycle(){
  const titleEl = document.getElementById('hero-title');
  /* words[0]=line1w1  words[1]=line1w2
     words[2]=line2w1(accent)  words[3]=line2w2 */
  const words = titleEl.querySelectorAll('.hero-title-word');

  setInterval(()=>{
    heroTitleIdx = (heroTitleIdx + 1) % heroTitlePhrases.length;
    const phrase = heroTitlePhrases[heroTitleIdx];

    /* ── EXIT: reverse cascade — last word leaves first */
    gsap.to(words,{
      y:'-110%',
      duration:.4,
      ease:'power2.in',
      stagger:{ each:.065, from:'end' },
      onComplete:function(){
        /* swap text */
        words[0].textContent = phrase.l1[0];
        words[1].textContent = phrase.l1[1];
        words[2].textContent = phrase.l2[0];
        words[3].textContent = phrase.l2[1];
        titleEl.setAttribute('aria-label',
          phrase.l1.join(' ')+' '+phrase.l2.join(' '));

        /* ── ENTER: snap below clip, rise up */
        gsap.set(words,{ y:'110%' });
        gsap.to(words,{
          y:'0%',
          duration:.58,
          ease:'power3.out',
          stagger:{ each:.08 },
        });
      }
    });
  }, 10000);
}

/* ── THREE.JS PARTICLE NETWORK ────────────────────────────── */
(function initThree(){
  const canvas=document.getElementById('three-canvas');
  
  // Disable 3D on small mobile screens for performance
  if(window.innerWidth < 640) {
    canvas.style.display = 'none';
    return;
  }
  
  const renderer=new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));
  renderer.setClearColor(0x000000,0);

  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(60,1,0.1,1000);
  camera.position.z=80;

  /* Resize */
  function resize(){
    const w=canvas.parentElement.offsetWidth;
    const h=canvas.parentElement.offsetHeight;
    renderer.setSize(w,h);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize',resize);

  /* ── Node network (DNA-helix + floating particles) ── */
  const NODE_COUNT=180;
  const CONN_COUNT=200;

  /* Positions */
  const positions=new Float32Array(NODE_COUNT*3);
  const velocities=[];
  const nodeData=[];
  for(let i=0;i<NODE_COUNT;i++){
    const theta=Math.random()*Math.PI*2;
    const phi=Math.acos(2*Math.random()-1);
    const r=25+Math.random()*30;
    positions[i*3]  =r*Math.sin(phi)*Math.cos(theta);
    positions[i*3+1]=r*Math.sin(phi)*Math.sin(theta);
    positions[i*3+2]=r*Math.cos(phi);
    velocities.push(new THREE.Vector3(
      (Math.random()-.5)*.04,
      (Math.random()-.5)*.04,
      (Math.random()-.5)*.04
    ));
    nodeData.push(new THREE.Vector3(
      positions[i*3],positions[i*3+1],positions[i*3+2]
    ));
  }

  /* Node geometry */
  const nodeGeo=new THREE.BufferGeometry();
  nodeGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const nodeMat=new THREE.PointsMaterial({
    color:0x00e6c8, size:.9, transparent:true, opacity:.75,
    blending:THREE.AdditiveBlending, depthWrite:false
  });
  const nodes=new THREE.Points(nodeGeo,nodeMat);
  scene.add(nodes);

  /* Connection lines */
  const lineMat=new THREE.LineBasicMaterial({
    color:0x00bcd4, transparent:true, opacity:.18,
    blending:THREE.AdditiveBlending, depthWrite:false
  });
  const lineGroup=new THREE.Group();
  scene.add(lineGroup);

  function rebuildLines(){
    while(lineGroup.children.length) lineGroup.remove(lineGroup.children[0]);
    let count=0;
    for(let i=0;i<NODE_COUNT&&count<CONN_COUNT;i++){
      const a=nodeData[i];
      for(let j=i+1;j<NODE_COUNT&&count<CONN_COUNT;j++){
        const b=nodeData[j];
        const d=a.distanceTo(b);
        if(d<18){
          const geo=new THREE.BufferGeometry().setFromPoints([a.clone(),b.clone()]);
          lineGroup.add(new THREE.Line(geo,lineMat));
          count++;
        }
      }
    }
  }
  rebuildLines();

  /* Mouse */
  const mouse=new THREE.Vector2();
  document.addEventListener('mousemove',e=>{
    mouse.x=(e.clientX/window.innerWidth-.5)*2;
    mouse.y=-(e.clientY/window.innerHeight-.5)*2;
  });

  let frame=0;
  function animate(){
    requestAnimationFrame(animate);
    frame++;

    /* Move nodes */
    for(let i=0;i<NODE_COUNT;i++){
      nodeData[i].add(velocities[i]);
      /* Soft boundary bounce */
      ['x','y','z'].forEach(ax=>{
        if(Math.abs(nodeData[i][ax])>58){
          velocities[i][ax]*=-1;
          nodeData[i][ax]=Math.sign(nodeData[i][ax])*58;
        }
      });
      positions[i*3]  =nodeData[i].x;
      positions[i*3+1]=nodeData[i].y;
      positions[i*3+2]=nodeData[i].z;
    }
    nodeGeo.attributes.position.needsUpdate=true;

    /* Rebuild lines every 20 frames */
    if(frame%20===0) rebuildLines();

    /* Camera gentle drift + mouse reaction */
    camera.position.x+=(mouse.x*12-camera.position.x)*.015;
    camera.position.y+=(mouse.y*8 -camera.position.y)*.015;
    camera.lookAt(0,0,0);

    /* Rotate whole scene */
    scene.rotation.y+=.0015;
    scene.rotation.x+=.0004;

    renderer.render(scene,camera);
  }
  animate();
})();

/* ── SCROLL: NAVBAR ──────────────────────────────────────── */
const navbar=document.getElementById('navbar');
window.addEventListener('scroll',()=>{
  navbar.classList.toggle('scrolled',window.scrollY>60);
},{ passive:true });

/* ── MOBILE MENU ──────────────────────────────────────────── */
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const navOverlay = document.getElementById('nav-overlay');
const navElement = document.querySelector('header nav');

function openMenu(){
  navElement.classList.add('mobile-open');
  navOverlay.classList.add('active');
  mobileMenuBtn.classList.add('open');
  mobileMenuBtn.setAttribute('aria-expanded','true');
  document.body.style.overflow='hidden';
}
function closeMenu(){
  navElement.classList.remove('mobile-open');
  navOverlay.classList.remove('active');
  mobileMenuBtn.classList.remove('open');
  mobileMenuBtn.setAttribute('aria-expanded','false');
  document.body.style.overflow='';
}

mobileMenuBtn.addEventListener('click', () => {
  navElement.classList.contains('mobile-open') ? closeMenu() : openMenu();
});

navOverlay.addEventListener('click', closeMenu);

// Close menu and scroll — delay so menu transition finishes before scrolling
document.querySelectorAll('header nav .nav-link, header nav .nav-book-btn').forEach(link => {
  link.addEventListener('click', (e) => {
    if(navElement.classList.contains('mobile-open')){
      const href = link.getAttribute('href');
      if(href && href.startsWith('#')){
        e.preventDefault();
        e.stopImmediatePropagation(); // stop general smooth-scroll handler
        closeMenu();
        setTimeout(()=>{
          const target = document.querySelector(href);
          if(target) target.scrollIntoView({behavior:'smooth'});
        }, 400); // wait for 350ms nav transition + buffer
      } else {
        closeMenu();
      }
    } else {
      closeMenu();
    }
  });
});

/* ── GSAP SCROLL REVEALS ─────────────────────────────────── */
gsap.registerPlugin(ScrollTrigger);

/* About section */
gsap.from('#about-visual',{
  scrollTrigger:{ trigger:'#about-section', start:'top 75%' },
  x:-60, opacity:0, duration:1.1, ease:'power3.out'
});
gsap.from('#about-text > *',{
  scrollTrigger:{ trigger:'#about-section', start:'top 70%' },
  y:40, opacity:0, duration:.9, ease:'power3.out', stagger:.12, delay:.15
});

/* Services cards — 3D tilt lift */
gsap.from('#services-grid .service-card',{
  scrollTrigger:{
    trigger:'#services-section', start:'top 70%'
  },
  y:70, opacity:0, rotateX:12,
  duration:1, ease:'power3.out', stagger:.12,
  transformOrigin:'bottom center'
});

/* Why Choose Us cards */
gsap.from('#why-grid .service-card',{
  scrollTrigger:{
    trigger:'#why-section', start:'top 70%'
  },
  y:70, opacity:0, rotateX:12,
  duration:1, ease:'power3.out', stagger:.12,
  transformOrigin:'bottom center'
});

/* Scroll showcase — gentle 3D flatten on scroll */
gsap.set('#scroll-card',{ rotateX:12, scale:.96 });
gsap.to('#scroll-card',{
  scrollTrigger:{
    trigger:'#scroll-showcase',
    start:'top 85%',
    end:'center 45%',
    scrub:1.2,
  },
  rotateX:0,
  scale:1,
  ease:'none',
});
gsap.from('#scroll-title-wrap > *',{
  scrollTrigger:{ trigger:'#scroll-showcase', start:'top 80%' },
  y:36, opacity:0, duration:.9, ease:'power3.out', stagger:.1
});

/* ── FACILITY TOUR VIDEO (9:16 AUTOPLAY + MENU + MINIMIZE) ─ */
(function initFacilityVideo(){
  const wrap=document.getElementById('facility-player-wrap');
  const frame=document.getElementById('facility-frame');
  const video=document.getElementById('facility-video');
  const srcEl=document.getElementById('facility-video-src');
  const playBtn=document.getElementById('facility-play-btn');
  const tapArea=document.getElementById('facility-tap-area');
  const muteBtn=document.getElementById('facility-mute-btn');
  const fsBtn=document.getElementById('facility-fs-btn');
  const minBtn=document.getElementById('facility-min-btn');
  const minBtnBar=document.getElementById('facility-min-btn-bar');
  const restoreBtn=document.getElementById('facility-restore-btn');
  const progress=document.getElementById('facility-progress');
  const progressFill=document.getElementById('facility-progress-fill');
  const controls=frame?frame.querySelector('.facility-controls'):null;
  if(!wrap||!frame||!video) return;

  let userPaused=false;
  let isMinimized=false;
  let isMissing=false;
  let inView=false;
  let hideTimer=null;
  let lastPointerType='mouse';

  const supportsHover=()=>window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const clearHideTimer=()=>{
    if(hideTimer){ clearTimeout(hideTimer); hideTimer=null; }
  };

  const hideControls=()=>{
    clearHideTimer();
    wrap.dataset.controls='hidden';
  };

  const showControlsTemp=(delay=3500)=>{
    wrap.dataset.controls='visible';
    clearHideTimer();
    if(!video.paused){
      hideTimer=setTimeout(()=>{
        wrap.dataset.controls='hidden';
      },delay);
    }
  };

  const setPlayUI=(playing)=>{
    wrap.dataset.state=playing?'playing':'paused';
    if(playBtn) playBtn.setAttribute('aria-label',playing?'Pause video':'Play video');
    if(!playing){
      clearHideTimer();
      wrap.dataset.controls='hidden';
    }
  };

  const setMuteUI=()=>{
    wrap.dataset.muted=video.muted?'true':'false';
    if(muteBtn) muteBtn.setAttribute('aria-label',video.muted?'Unmute video':'Mute video');
  };

  const getFullscreenEl=()=>
    document.fullscreenElement||
    document.webkitFullscreenElement||
    document.mozFullScreenElement||
    document.msFullscreenElement||null;

  const setFullscreenUI=(active)=>{
    wrap.dataset.fullscreen=active?'true':'false';
    if(fsBtn) fsBtn.setAttribute('aria-label',active?'Exit fullscreen':'Enter fullscreen');
  };

  const exitFullscreen=()=>{
    const fn=document.exitFullscreen||
      document.webkitExitFullscreen||
      document.mozCancelFullScreen||
      document.msExitFullscreen;
    if(fn&&getFullscreenEl()){
      try{
        const res=fn.call(document);
        if(res&&typeof res.catch==='function') res.catch(()=>{});
      }catch(_e){}
    }
    if(video.webkitDisplayingFullscreen&&typeof video.webkitExitFullscreen==='function'){
      try{ video.webkitExitFullscreen(); }catch(_e){}
    }
  };

  const enterFullscreen=()=>{
    if(isMissing||isMinimized) return;
    const reqFrame=frame.requestFullscreen||
      frame.webkitRequestFullscreen||
      frame.mozRequestFullScreen||
      frame.msRequestFullscreen;

    if(reqFrame){
      try{
        const res=reqFrame.call(frame);
        if(res&&typeof res.catch==='function'){
          res.catch(()=>{
            if(typeof video.webkitEnterFullscreen==='function'){
              try{ video.webkitEnterFullscreen(); }catch(_e){}
            }
          });
        }
        return;
      }catch(_e){}
    }

    /* iPhone / iOS Safari native fullscreen fallback */
    if(typeof video.webkitEnterFullscreen==='function'){
      try{ video.webkitEnterFullscreen(); return; }catch(_e){}
    }
    if(typeof video.requestFullscreen==='function'){
      try{
        const res=video.requestFullscreen();
        if(res&&typeof res.catch==='function') res.catch(()=>{});
      }catch(_e){}
    }
  };

  const toggleFullscreen=()=>{
    if(getFullscreenEl()||video.webkitDisplayingFullscreen){
      exitFullscreen();
    }else{
      enterFullscreen();
    }
  };

  const safePlay=()=>{
    if(isMissing||isMinimized) return;
    const p=video.play();
    if(p&&typeof p.catch==='function'){
      p.then(()=>setPlayUI(true)).catch(()=>setPlayUI(false));
    }
  };

  const markMissing=()=>{
    isMissing=true;
    wrap.dataset.missing='true';
    setPlayUI(false);
  };

  if(srcEl) srcEl.addEventListener('error',markMissing);
  video.addEventListener('error',markMissing);
  if(video.networkState===HTMLMediaElement.NETWORK_NO_SOURCE||video.error) markMissing();
  video.addEventListener('loadeddata',()=>{
    isMissing=false;
    wrap.dataset.missing='false';
    if(inView&&!userPaused&&!isMinimized) safePlay();
  });

  video.addEventListener('play',()=>{
    setPlayUI(true);
    if(wrap.dataset.controls==='visible'&&!supportsHover()){
      showControlsTemp();
    }else if(!supportsHover()){
      hideControls();
    }
  });
  video.addEventListener('pause',()=>setPlayUI(false));
  video.addEventListener('timeupdate',()=>{
    if(!progressFill||!progress||!video.duration) return;
    const pct=Math.min(100,(video.currentTime/video.duration)*100);
    progressFill.style.width=pct+'%';
    progress.setAttribute('aria-valuenow',String(Math.round(pct)));
  });

  /* Fullscreen change listeners (all browsers + iOS native) */
  ['fullscreenchange','webkitfullscreenchange','mozfullscreenchange','MSFullscreenChange'].forEach(ev=>{
    document.addEventListener(ev,()=>setFullscreenUI(Boolean(getFullscreenEl())));
  });
  video.addEventListener('webkitbeginfullscreen',()=>setFullscreenUI(true));
  video.addEventListener('webkitendfullscreen',()=>setFullscreenUI(false));

  const togglePlay=()=>{
    if(isMissing||isMinimized) return;
    if(video.paused){
      userPaused=false;
      hideControls();
      safePlay();
    }else{
      userPaused=true;
      video.pause();
    }
  };

  const minimize=()=>{
    if(getFullscreenEl()||video.webkitDisplayingFullscreen) exitFullscreen();
    isMinimized=true;
    hideControls();
    video.pause();
    wrap.dataset.minimized='true';
    if(restoreBtn) restoreBtn.focus();
  };

  const restore=()=>{
    isMinimized=false;
    userPaused=false;
    hideControls();
    wrap.dataset.minimized='false';
    safePlay();
  };

  /* Track pointer type so mouse hover vs touch tap behave naturally */
  if(tapArea){
    tapArea.addEventListener('pointerdown',e=>{ lastPointerType=e.pointerType||'mouse'; });
    tapArea.addEventListener('click',()=>{
      if(isMissing||isMinimized) return;
      const isTouch=lastPointerType!=='mouse'||!supportsHover();
      if(isTouch&&!video.paused&&wrap.dataset.controls!=='visible'){
        /* First tap on touch reveals the menu instead of pausing */
        showControlsTemp();
        return;
      }
      togglePlay();
    });
  }

  /* Hide controls after tapping outside on touch devices */
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&supportsHover()) return;
    if(wrap.dataset.controls==='visible'&&!frame.contains(e.target)){
      hideControls();
    }
  });

  /* Keep controls alive while interacting with buttons/scrub bar on touch */
  if(controls){
    controls.addEventListener('pointerdown',()=>{
      if(!video.paused&&!supportsHover()) showControlsTemp();
    });
  }

  if(playBtn) playBtn.addEventListener('click',togglePlay);
  if(muteBtn) muteBtn.addEventListener('click',()=>{
    video.muted=!video.muted;
    setMuteUI();
    if(!video.paused&&!supportsHover()) showControlsTemp();
  });
  if(fsBtn) fsBtn.addEventListener('click',()=>{
    toggleFullscreen();
    if(!video.paused&&!supportsHover()) showControlsTemp();
  });
  if(minBtn) minBtn.addEventListener('click',minimize);
  if(minBtnBar) minBtnBar.addEventListener('click',minimize);
  if(restoreBtn) restoreBtn.addEventListener('click',restore);

  if(progress){
    const seek=(ratio)=>{
      if(!video.duration) return;
      video.currentTime=Math.max(0,Math.min(1,ratio))*video.duration;
    };
    progress.addEventListener('click',e=>{
      const r=progress.getBoundingClientRect();
      seek((e.clientX-r.left)/r.width);
      if(!video.paused&&!supportsHover()) showControlsTemp();
    });
    progress.addEventListener('keydown',e=>{
      if(e.key==='ArrowRight'){ e.preventDefault(); seek(((video.currentTime||0)+5)/(video.duration||1)); }
      if(e.key==='ArrowLeft'){ e.preventDefault(); seek(((video.currentTime||0)-5)/(video.duration||1)); }
    });
  }

  /* Autoplay when scrolled into view, pause when scrolled away */
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        inView=entry.isIntersecting;
        if(inView){
          if(!userPaused&&!isMinimized&&!isMissing) safePlay();
        }else if(!video.paused&&!getFullscreenEl()&&!video.webkitDisplayingFullscreen){
          video.pause();
        }
      });
    },{ threshold:0.45 });
    observer.observe(wrap);
  }

  setMuteUI();
  setFullscreenUI(false);
})();

/* Hours band */
gsap.from('#hours-band .hours-item',{
  scrollTrigger:{ trigger:'#hours-band', start:'top 85%' },
  y:30, opacity:0, duration:.8, ease:'power3.out', stagger:.15
});

/* Contact */
gsap.from('#contact-info > *',{
  scrollTrigger:{ trigger:'#contact-section', start:'top 70%' },
  x:-50, opacity:0, duration:.9, ease:'power3.out', stagger:.12
});
gsap.from('#booking-form-wrap',{
  scrollTrigger:{ trigger:'#contact-section', start:'top 70%' },
  x:50, opacity:0, duration:.9, ease:'power3.out', delay:.15
});

/* ── MAGNETIC BUTTON EFFECT ──────────────────────────────── */
document.querySelectorAll('.btn-primary-glow,.btn-ghost,.nav-book-btn,.form-submit').forEach(btn=>{
  // Only apply magnetic effect on non-touch devices
  if(!window.matchMedia('(hover: hover)').matches) return;
  
  btn.addEventListener('mousemove',e=>{
    const r=btn.getBoundingClientRect();
    const dx=(e.clientX-r.left-r.width/2)*.25;
    const dy=(e.clientY-r.top -r.height/2)*.25;
    gsap.to(btn,{ x:dx, y:dy, duration:.3, ease:'power2.out' });
  });
  btn.addEventListener('mouseleave',()=>{
    gsap.to(btn,{ x:0, y:0, duration:.5, ease:'elastic.out(1,.6)' });
  });
});

/* ── FORM VALIDATION ──────────────────────────────────────── */
const today=new Date().toISOString().split('T')[0];
document.getElementById('f-date').min=today;

const form=document.getElementById('booking-form');
const formSuccess=document.getElementById('form-success');

function checkField(id,errId,test){
  const el=document.getElementById(id);
  const ok=test(el.value);
  el.classList.toggle('err',!ok);
  const errEl=document.getElementById(errId);
  if(errEl) errEl.classList.toggle('show',!ok);
  return ok;
}

/* Requests go to the hospital system's "Website Requests" inbox. The API only
   accepts them from origins listed in its PUBLIC_SITE_ORIGINS env var. */
const BOOKING_API = 'https://script.google.com/macros/s/AKfycbz1glmCIz6jVbkPcHW5YFX2EWGBsDctNas-UfahHNjP1bFZSX9_qmVnXeaZ4Jm6bOu9/exec';

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const consentEl = document.getElementById('f-consent');
  const consentOk = consentEl ? consentEl.checked : true;
  if (consentEl) {
    consentEl.classList.toggle('err', !consentOk);
    const errConsent = document.getElementById('err-consent');
    if (errConsent) errConsent.classList.toggle('show', !consentOk);
  }
  const v = [
    checkField('f-fname', 'err-fname', (s) => s.trim().length > 0),
    checkField('f-lname', 'err-lname', (s) => s.trim().length > 0),
    checkField('f-phone', 'err-phone', (s) => /^[\d\s\+\-\(\)]{7,}$/.test(s.trim())),
    checkField('f-service', 'err-service', (s) => s !== ''),
    checkField('f-date', 'err-date', (s) => s !== ''),
    consentOk,
  ];
  if (!v.every(Boolean)) return;

  const btn = form.querySelector('.form-submit');
  const btnLabel = btn.querySelector('span');
  const btnText = btnLabel ? btnLabel.textContent : '';
  const val = (id) => (document.getElementById(id)?.value || '').trim();

  btn.disabled = true;
  if (btnLabel) btnLabel.textContent = 'Sending…';

  try {
    const res = await fetch(BOOKING_API, {
      method: 'POST',
      // text/plain skips the CORS OPTIONS preflight that Apps Script rejects
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        firstName: val('f-fname'),
        lastName: val('f-lname'),
        phone: val('f-phone'),
        department: val('f-service'),
        preferredDate: val('f-date'),
        preferredTime: val('f-time') || undefined,
        message: val('f-notes') || undefined,
        website: val('f-website'),
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }

    form.style.display = 'none';
    formSuccess.classList.add('show');
  } catch (err) {
    console.error('Booking error:', err);
    // Replace 053-089-2489 with Graceyard Hospital's real phone number
    alert('Sorry, we could not send your request. Please call us on 053-089-2489.');
    btn.disabled = false;
    if (btnLabel) btnLabel.textContent = btnText;
  }
});

['f-fname', 'f-lname', 'f-phone', 'f-service', 'f-date', 'f-consent'].forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;
  const ev = (el.tagName === 'SELECT' || el.type === 'checkbox') ? 'change' : 'input';
  el.addEventListener(ev, () => {
    el.classList.remove('err');
    const errEl = document.getElementById('err-' + id.replace('f-', ''));
    if (errEl) errEl.classList.remove('show');
  });
});

/* ── SMOOTH ANCHOR SCROLL ────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
