if(!localStorage.getItem('o3_vp_demo_seeded')){
  const hasVp = evs.some(e => e.c === '#e2001a');
  if(!hasVp){
    [0, 2, 4].forEach(d => {
      evs.push({t: '08:00–17:00 VELOPLUS+ Schicht 🔔', d: d, h: 8, c: '#e2001a'});
    });
    save();
  }
  localStorage.setItem('o3_vp_demo_seeded', '1');
}

window.openQuickVpModal = function(){
  const m = document.getElementById('modal');
  m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:420px;border:2px solid #e2001a">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>🔴 Einsatzplan in Kalender einfügen</h3></div>' +
    '<p style="font-size:12px;margin-bottom:8px;color:#6b5c3e">Füge deine Schichtzeiten aus Mail oder PDF ein (z.B. <i>Mo 08:00-17:00, Do 13:00-18:30</i>) oder wähle deine Arbeitstage direkt an:</p>' +
    '<textarea id="qVpTxt" rows="3" placeholder="Mo 08:00-17:00, Mi 08:00-17:00, Fr 08:00-17:00" style="width:100%;padding:8px;border:1px solid #fda4af;border-radius:10px;margin-bottom:8px;font-size:13px"></textarea>' +
    '<button type="button" class="btn" style="width:100%;background:#e2001a;padding:11px" onclick="if(typeof runScheduleImport===\'function\'){runScheduleImport(qVpTxt.value);closeM();}">✓ Schichten grafisch in Wochenkalender eintragen</button>' +
  '</div>';
};

const origVCalBtn = window.vCal;
window.vCal = function(){
  origVCalBtn();
  const topRow = document.querySelectorAll('#view .box')[1]?.querySelector('div div');
  if(topRow && !document.getElementById('qVpBtn')){
    topRow.insertAdjacentHTML('beforeend', '<button id="qVpBtn" type="button" class="btn" style="background:#e2001a" onclick="openQuickVpModal()">🔴 Einsatzplan</button>');
  }
};

window.confirmPutzStep = function(bi, si){
  const step = p114[bi].steps[si];
  if(step.ok){
    if(confirm('Bestätigung für «' + step.s + '» wieder aufheben?')){
      step.ok = false;
      step.confirmedAt = '';
      save114();
      vPutz();
    }
    return;
  }
  const m = document.getElementById('modal');
  m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:400px;border:2px solid #16a34a">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>✅ Putzposition bestätigen</h3></div>' +
    '<div style="background:#faf3dd;padding:12px;border-radius:12px;margin-bottom:10px;font-size:13px"><b>' + p114[bi].r + '</b><div style="margin-top:4px">' + step.s + '</div></div>' +
    '<label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;margin-bottom:12px;cursor:pointer"><input id="pzConfChk" type="checkbox" checked> Ich bestätige, dass dieser Punkt sauber erledigt wurde.</label>' +
    '<button type="button" class="btn" style="width:100%;background:#16a34a;padding:11px" onclick="if(!pzConfChk.checked){alert(\'Bitte zuerst das Häkchen zur Bestätigung setzen.\');return;}const now=new Date().toLocaleTimeString(\'de-CH\',{hour:\'2-digit\',minute:\'2-digit\'});p114['+bi+'].steps['+si+'].ok=true;p114['+bi+'].steps['+si+'].confirmedAt=now;save114();closeM();vPutz()">✓ Verbindlich bestätigen & abhaken</button>' +
  '</div>';
};

const origVPutzConf = window.vPutz;
window.vPutz = function(){
  origVPutzConf();
  let nxt = null;
  p114.forEach((b, bi) => b.steps.forEach((s, si) => { if(!s.ok && !nxt) nxt = {bi, si}; }));
  if(nxt){
    const doneBtn = document.querySelector('#view button[style*="#16a34a"]');
    if(doneBtn && doneBtn.textContent.includes('Erledigt')){
      doneBtn.textContent = '✓ Punkt prüfen & bestätigen';
      doneBtn.onclick = () => confirmPutzStep(nxt.bi, nxt.si);
    }
  }
  document.querySelectorAll('#view input[type="checkbox"]').forEach((chk, idx) => {
    let flat = 0;
    p114.forEach((b, bi) => b.steps.forEach((s, si) => {
      if(flat === idx){
        chk.onclick = (ev) => { ev.preventDefault(); confirmPutzStep(bi, si); };
        if(s.ok && s.confirmedAt && chk.parentElement && !chk.parentElement.innerHTML.includes('Bestätigt')){
          chk.parentElement.insertAdjacentHTML('beforeend', ' <span style="background:#dcfce7;color:#15803d;font-size:10px;font-weight:800;padding:2px 6px;border-radius:6px">✓ Bestätigt ' + s.confirmedAt + '</span>');
        }
      }
      flat++;
    }));
  });
};
vCal();
