let calFilterMode = 'all';
let calSearchQuery = '';
let shiftPrefs = JSON.parse(localStorage.getItem('o3_shift_prefs')) || {
  location: '', shiftType: 'all', skipSun: true
};

function saveShiftPrefs(){
  localStorage.setItem('o3_shift_prefs', JSON.stringify(shiftPrefs));
}

function matchesCalFilter(e){
  const txt = String(e.t || '').toLowerCase();
  if(calSearchQuery && !txt.includes(calSearchQuery.toLowerCase())) return false;
  if(calFilterMode === 'work') return e.c === '#e2001a' || txt.includes('schicht') || txt.includes('veloplus');
  if(calFilterMode === 'fam') return e.c === '#0d9488' || e.c === '#9333ea' || txt.includes('klapp') || txt.includes('schule');
  if(calFilterMode === 'putz') return e.c === '#d97706' && txt.includes('putz');
  if(calFilterMode === 'bell') return txt.includes('🔔');
  return true;
}

const origVCalFilters = window.vCal;
window.vCal = function(){
  origVCalFilters();
  const midBox = document.querySelectorAll('#view .box')[1];
  if(midBox && !document.getElementById('calFilterBar')){
    const chips = [
      {id:'all', lbl:'🌐 Alle'},
      {id:'work', lbl:'🏢 Arbeit / Schicht'},
      {id:'fam', lbl:'👨‍👩‍👧 Familie & Kind'},
      {id:'putz', lbl:'✨ Putzplan'},
      {id:'bell', lbl:'🔔 Mit Wecker'}
    ];
    let bar = '<div id="calFilterBar" style="background:#faf3dd;padding:8px;border-radius:12px;margin:8px 0;display:flex;gap:5px;flex-wrap:wrap;align-items:center">';
    chips.forEach(c => {
      const act = calFilterMode === c.id;
      bar += '<button type="button" class="btn '+(act?'':'btn-g')+'" style="padding:4px 9px;font-size:11px" onclick="calFilterMode=\''+c.id+'\';vCal()">'+c.lbl+'</button>';
    });
    bar += '<input id="calSrchIn" value="'+calSearchQuery+'" oninput="calSearchQuery=this.value;vCal()" placeholder="🔍 Im Kalender suchen..." style="flex:1;min-width:130px;padding:5px 8px;border:1px solid #e7d8b1;border-radius:8px;font-size:11px;background:#fff">';
    bar += '</div>';
    midBox.firstElementChild.insertAdjacentHTML('afterend', bar);
    const inp = document.getElementById('calSrchIn');
    if(inp && calSearchQuery){ inp.focus(); inp.setSelectionRange(calSearchQuery.length, calSearchQuery.length); }
  }

  document.querySelectorAll('.wgrid .ev').forEach(el => {
    const fakeEv = {t: el.textContent, c: el.style.borderLeftColor || el.style.borderColor};
    const isRed = String(fakeEv.c).includes('226, 0, 26') || String(fakeEv.c).includes('#e2001a');
    const isTeal = String(fakeEv.c).includes('13, 148, 136') || String(fakeEv.c).includes('#0d9488');
    const isPurp = String(fakeEv.c).includes('147, 51, 234') || String(fakeEv.c).includes('#9333ea');
    const isAmber = String(fakeEv.c).includes('217, 119, 6') || String(fakeEv.c).includes('#d97706');
    const normCol = isRed ? '#e2001a' : (isTeal ? '#0d9488' : (isPurp ? '#9333ea' : (isAmber ? '#d97706' : '')));
    if(!matchesCalFilter({t: fakeEv.t, c: normCol})) el.style.display = 'none';
  });
};

const origRunImp = window.runScheduleImport;
window.runScheduleImport = function(rawText){
  const lines = String(rawText || '').split(/[\r\n,;]+/);
  const filteredLines = lines.filter(ln => {
    const low = ln.toLowerCase();
    if(shiftPrefs.skipSun && low.match(/\b(so|sonntag)\b/)) return false;
    if(shiftPrefs.location && !low.includes(shiftPrefs.location.toLowerCase())) return false;
    const mTime = ln.match(/(\d{1,2})[:.]\d{2}/);
    if(mTime && shiftPrefs.shiftType !== 'all'){
      const startHr = Number(mTime[1]);
      if(shiftPrefs.shiftType === 'early' && startHr >= 12) return false;
      if(shiftPrefs.shiftType === 'late' && startHr < 12) return false;
    }
    return true;
  });
  origRunImp(filteredLines.join('\n'));
};

const origVMedisFilter2 = window.vMedis;
window.vMedis = function(){
  origVMedisFilter2();
  const redBox = document.querySelector('#view div[style*="#ffe4e6"]');
  if(redBox && !document.getElementById('spExtraFilters')){
    const extra =
      '<div id="spExtraFilters" style="background:#fff;padding:8px;border-radius:10px;margin-bottom:6px;border:1px solid #fda4af">' +
        '<small style="font-weight:800;color:#be123c;display:block;margin-bottom:5px">🎛️ Erweiterte Dienstplan-Filter:</small>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:5px">' +
          '<input id="spLocIn" value="'+shiftPrefs.location+'" oninput="shiftPrefs.location=this.value;saveShiftPrefs()" placeholder="Standort/Filiale (z.B. Bern, Köniz)" style="padding:6px;border:1px solid #e7d8b1;border-radius:8px;font-size:11px">' +
          '<select onchange="shiftPrefs.shiftType=this.value;saveShiftPrefs()" style="padding:6px;border:1px solid #e7d8b1;border-radius:8px;font-size:11px;font-weight:700">' +
            '<option value="all" '+(shiftPrefs.shiftType==='all'?'selected':'')+'>Alle Schichtzeiten</option>' +
            '<option value="early" '+(shiftPrefs.shiftType==='early'?'selected':'')+'>🌅 Nur Frühschicht (vor 12:00)</option>' +
            '<option value="late" '+(shiftPrefs.shiftType==='late'?'selected':'')+'>🌇 Nur Spätschicht (ab 12:00)</option>' +
          '</select>' +
        '</div>' +
        '<label style="font-size:11px;font-weight:700;cursor:pointer"><input type="checkbox" '+(shiftPrefs.skipSun?'checked':'')+' onchange="shiftPrefs.skipSun=this.checked;saveShiftPrefs()"> 🚫 Sonntage beim Import automatisch ausschliessen</label>' +
      '</div>';
    const ta = redBox.querySelector('textarea');
    if(ta) ta.insertAdjacentHTML('beforebegin', extra);
  }
};
vCal();
