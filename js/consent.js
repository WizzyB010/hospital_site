/* ── PRIVACY & TERMS ACCEPTANCE BANNER ───────────────────── */
(function initConsentBanner(){
  const STORAGE_KEY='gy_privacy_terms_accepted_v1';
  try{
    if(localStorage.getItem(STORAGE_KEY)==='true') return;
  }catch(_e){
    return;
  }

  const banner=document.createElement('div');
  banner.id='gy-consent-banner';
  banner.setAttribute('role','region');
  banner.setAttribute('aria-label','Privacy Policy and Terms acceptance');
  banner.innerHTML=
    '<div class="gy-consent-text">'+
      '<strong>Your privacy matters.</strong> By continuing to use Graceyard Hospital’s website, you agree to our '+
      '<a href="privacy.html">Privacy Policy</a> and <a href="terms.html">Terms &amp; Conditions</a>.'+
    '</div>'+
    '<div class="gy-consent-actions">'+
      '<button type="button" class="gy-consent-accept" id="gy-consent-accept">Accept &amp; Continue</button>'+
    '</div>';

  document.body.appendChild(banner);
  requestAnimationFrame(()=>banner.classList.add('show'));

  const acceptBtn=document.getElementById('gy-consent-accept');
  if(acceptBtn){
    acceptBtn.addEventListener('click',()=>{
      try{ localStorage.setItem(STORAGE_KEY,'true'); }catch(_e){}
      banner.classList.remove('show');
      setTimeout(()=>banner.remove(),320);

      /* Also pre-sync clarity if user wants — booking form checkbox stays an explicit action */
    });
  }
})();
