const APP_VER = '3.0';
let mYear = 2026, mMonth = 11, mDay = 13;
let calFilter = 'all', calSearch = '', sCol = '#d97706';

let kats = JSON.parse(localStorage.getItem('o4_kats')) || [
  {id:'vp', name:'🔴 Einsatzplan / Arbeit', col:'#e2001a', vis:true},
  {id:'fer', name:'🌴 Ferien & Frei', col:'#16a34a', vis:true},
  {id:'fam', name:'👨‍👩‍👧 Familie & Kind', col:'#0d9488', vis:true},
  {id:'putz', name:'✨ ADHS-Putzplan', col:'#d97706', vis:true}
];

let evs = JSON.parse(localStorage.getItem('o4_evs')) || [
  {t:'08:00–17:00 VELOPLUS+ Schicht 🔔', d:0, h:8, c:'#e2001a'},
  {t:'08:30–11:30 🔁 ✨ Putzplan 114m²', d:0, h:8, c:'#d97706'},
  {t:'08:00–17:00 VELOPLUS+ Schicht 🔔', d:2, h:8, c:'#e2001a'},
  {t:'09:00–11:30 Klapp: Waldmorgen', d:4, h:9, c:'#0d9488'},
  {t:'08:00–17:00 VELOPLUS+ Schicht 🔔', d:4, h:8, c:'#e2001a'},
  {t:'00:00–23:59 🌴 Ferien / Frei', d:5, h:8, c:'#16a34a'}
];

let uCfg = JSON.parse(localStorage.getItem('o4_ucfg')) || {
  name:'Markus', job:'Veloplus', mail:'', kw:'Einsatzplan', ignore:'', lang:'de', theme:'#d97706', size:100, txtCol:'#3d3522'
};

function saveCore(){
  localStorage.setItem('o4_kats', JSON.stringify(kats));
  localStorage.setItem('o4_evs', JSON.stringify(evs));
  localStorage.setItem('o4_ucfg', JSON.stringify(uCfg));
}

function ring(t){
  document.getElementById('aTxt').textContent = '⏰ ' + t;
  document.getElementById('alarm').style.display = 'flex';
}
function closeM(){ document.getElementById('modal').style.display = 'none'; }
function openExt(u){ window.open('https://' + u, '_blank', 'noopener'); }

function getKw(dt){
  const d = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  return Math.ceil((((d - new Date(Date.UTC(d.getUTCFullYear(),0,1))) / 86400000) + 1) / 7);
}

function parseSpan(txt){
  const m = String(txt || '').match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if(!m) return null;
  const s = Number(m[1]) + Number(m[2])/60;
  const e = Number(m[3]) + Number(m[4])/60;
  return {start: s, end: e > s ? e : s + 1};
}

window.vCal = function(){
  const mNames = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  const mShort = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
  const dNames = ['Mo','Di','Mi','Do','Fr','Sa','So'];

  const firstDow = (new Date(mYear, mMonth, 1).getDay() + 6) % 7;
  const daysInM = new Date(mYear, mMonth + 1, 0).getDate();
  const picked = new Date(mYear, mMonth, mDay);
  const dow = (picked.getDay() + 6) % 7;
  const wStart = mDay - dow, wEnd = wStart + 6;
  const monday = new Date(mYear, mMonth, mDay - dow);
  const kw = getKw(picked);

  let side = '<div class="box" style="max-width:230px">';
  side += '<div style="margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #ede2c4">';
  side += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px"><b>' + mNames[mMonth] + ' ' + mYear + '</b>';
  side += '<div style="display:flex;gap:3px"><button type="button" onclick="mMonth--;if(mMonth<0){mMonth=11;mYear--;}mDay=1;vCal()" style="border:none;background:#faf3dd;color:#d97706;font-weight:900;padding:3px 6px;border-radius:6px;cursor:pointer">◀</button>';
  side += '<button type="button" onclick="const n=new Date();mYear=n.getFullYear();mMonth=n.getMonth();mDay=n.getDate();vCal()" style="border:none;background:#faf3dd;color:#453a22;font-weight:700;padding:3px 5px;border-radius:6px;font-size:10px;cursor:pointer">Heute</button>';
  side += '<button type="button" onclick="mMonth++;if(mMonth>11){mMonth=0;mYear++;}mDay=1;vCal()" style="border:none;background:#faf3dd;color:#d97706;font-weight:900;padding:3px 6px;border-radius:6px;cursor:pointer">▶</button></div></div>';
  side += '<div style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:11px;gap:2px">';
  ['M','D','M','D','F','S','S'].forEach(d => side += '<b style="color:#6b5c3e;padding:2px">' + d + '</b>');
  for(let e = 0; e < firstDow; e++) side += '<span></span>';
  for(let d = 1; d <= daysInM; d++){
    const st = d === mDay ? 'background:#d97706;color:#fff;border-radius:50%;font-weight:800' : (d >= wStart && d <= wEnd ? 'background:#fef3c7;color:#b45309;border-radius:6px;font-weight:700' : 'color:#3d3522');
    side += '<div onclick="mDay=' + d + ';vCal()" style="padding:5px 0;cursor:pointer;' + st + '">' + d + '</div>';
  }
  side += '</div></div><b>Kalender & Spalten</b><br><br>';
  kats.forEach((k, i) => {
    side += '<div style="padding:6px 8px;margin-bottom:5px;border-radius:8px;background:#faf3dd;border-left:5px solid ' + k.col + ';font-size:12px"><label style="cursor:pointer"><input type="checkbox" ' + (k.vis ? 'checked' : '') + ' onchange="kats[' + i + '].vis=!kats[' + i + '].vis;saveCore();vCal()"> ' + k.name + '</label></div>';
  });
  side += '<button class="btn-g" style="width:100%;margin-top:6px" onclick="let n=prompt(\'Neue Spalte (z.B. Ferien, Sport):\');if(n){kats.push({id:\'k\'+Date.now(),name:n,col:\'#2563eb\',vis:true});saveCore();vCal()}">+ Spalte hinzufügen</button></div>';

  const chips = [{id:'all',lbl:'🌐 Alle'},{id:'vp',lbl:'🔴 Einsatzplan'},{id:'fer',lbl:'🌴 Ferien'},{id:'fam',lbl:'👨‍👩‍👧 Familie'},{id:'putz',lbl:'✨ Putzplan'}];
  let mid = '<div class="box">';
  mid += '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">';
  mid += '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap"><button class="btn" onclick="openTModal(' + dow + ',9)">+ Termin</button><button class="btn" style="background:#e2001a" onclick="openSyncModal()">🔴 Einsatzplan & Ferien Sync</button><button class="btn-g" onclick="mDay-=7;if(mDay<1){mMonth--;if(mMonth<0){mMonth=11;mYear--;}mDay=25;}vCal()">◀</button><button class="btn-g" onclick="mDay+=7;if(mDay>28){mMonth++;if(mMonth>11){mMonth=0;mYear++;}mDay=1;}vCal()">▶</button></div>';
  mid += '<b style="font-size:13px;color:#b45309">' + mNames[mMonth] + ' ' + mYear + ' • KW ' + kw + '</b></div>';

  mid += '<div style="background:#faf3dd;padding:6px;border-radius:10px;margin-bottom:8px;display:flex;gap:4px;flex-wrap:wrap;align-items:center">';
  chips.forEach(c => mid += '<button type="button" class="btn ' + (calFilter===c.id?'':'btn-g') + '" style="padding:4px 8px;font-size:11px" onclick="calFilter=\'' + c.id + '\';vCal()">' + c.lbl + '</button>');
  mid += '<input id="cSrch" value="' + calSearch + '" oninput="calSearch=this.value;vCal()" placeholder="🔍 Suchen..." style="flex:1;min-width:100px;padding:4px 8px;border:1px solid #e7d8b1;border-radius:8px;font-size:11px;background:#fff"></div>';

  mid += '<div class="wgrid"><div class="whdr">MEZ</div>';
  for(let i = 0; i < 7; i++){
    const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    mid += '<div class="whdr" style="' + (i===dow?'background:#fef3c7;color:#b45309;font-weight:800':'') + '">' + dNames[i] + ' ' + cur.getDate() + '.</div>';
  }

  const offCols = kats.filter(k => !k.vis).map(k => k.col);
  const visEvs = evs.filter(e => {
    if(offCols.includes(e.c)) return false;
    const tx = String(e.t || '').toLowerCase();
    if(calSearch && !tx.includes(calSearch.toLowerCase())) return false;
    if(calFilter === 'vp') return e.c === '#e2001a' || tx.includes('schicht');
    if(calFilter === 'fer') return e.c === '#16a34a' || tx.includes('ferien') || tx.includes('frei');
    if(calFilter === 'fam') return e.c === '#0d9488';
    if(calFilter === 'putz') return tx.includes('putz');
    return true;
  });

  for(let hr = 0; hr <= 23; hr++){
    mid += '<div class="cell" style="text-align:right;color:#78716c">' + hr + ':00</div>';
    for(let d = 0; d < 7; d++){
      const hits = visEvs.filter(e => e.d === d && e.h === hr);
      let inner = '';
      hits.forEach(e => {
        const sp = parseSpan(e.t);
        const dur = sp ? Math.min(sp.end - sp.start, 14) : 1;
        const hPx = Math.max(Math.round(dur * 40) - 3, 24);
        const bg = e.c === '#e2001a' ? 'rgba(226,0,26,0.18)' : (e.c === '#16a34a' ? 'rgba(22,163,74,0.18)' : 'rgba(217,119,6,0.16)');
        inner += '<div class="ev" onclick="event.stopPropagation();ring(\'' + e.t + '\')" style="position:absolute;left:2px;right:2px;top:2px;height:' + hPx + 'px;z-index:12;background:' + bg + ';border-left:4px solid ' + (e.c||'#d97706') + ';display:flex;flex-direction:column;align-items:flex-start;padding:4px 6px;overflow:hidden"><b style="font-size:10px;line-height:1.2">' + e.t + '</b></div>';
      });
      mid += '<div class="cell" style="position:relative;' + (d===dow?'background:rgba(254,243,199,0.45)':'') + '" onclick="if(event.target===this)openTModal(' + d + ',' + hr + ')">' + inner + '</div>';
    }
  }
  mid += '</div></div>';

  const dayEvs = visEvs.filter(e => e.d === dow);
  let right = '<div class="box" style="max-width:240px"><b style="color:#d97706">✓ Mein Tag (' + dNames[dow] + ', ' + mDay + '. ' + mShort[mMonth] + ')</b><br><br>';
  right += dayEvs.length ? dayEvs.map(e => '<div class="ev" style="border-color:' + (e.c||'#d97706') + '" onclick="ring(\'' + e.t + '\')">' + e.t + '</div>').join('') : '<div style="font-size:12px;color:#6b5c3e">Keine Termine.</div>';
  right += '<br><b>📰 News Bern</b><br><br><div class="ev" onclick="openExt(\'www.watson.ch\')">🔴 watson.ch ↗</div><div class="ev" onclick="openExt(\'www.ronorp.net/bern\')">🦉 Ron Orp Bern ↗</div></div>';

  document.getElementById('view').innerHTML = side + mid + right;
  const inp = document.getElementById('cSrch');
  if(inp && calSearch){ inp.focus(); inp.setSelectionRange(calSearch.length, calSearch.length); }
};
