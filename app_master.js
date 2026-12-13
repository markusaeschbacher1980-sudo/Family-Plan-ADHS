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

window.openTModal = function(d=0, hr=9){
  const m = document.getElementById('modal'); m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:390px"><div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>📅 Termin / Ferien eintragen</h3></div>' +
    '<input id="tTit" placeholder="Titel (z.B. Schicht, Ferien, Arzt)..." style="width:100%;padding:8px;border:1px solid #e7d8b1;border-radius:8px;margin-bottom:8px">' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px"><input id="tS" type="time" value="' + String(hr).padStart(2,'0') + ':00" style="padding:7px;border-radius:8px;border:1px solid #e7d8b1"><input id="tE" type="time" value="17:00" style="padding:7px;border-radius:8px;border:1px solid #e7d8b1"></div>' +
    '<select id="tKat" style="width:100%;padding:8px;border-radius:8px;border:1px solid #e7d8b1;margin-bottom:10px">' + kats.map(k => '<option value="' + k.col + '">' + k.name + '</option>').join('') + '</select>' +
    '<button class="btn" style="width:100%;padding:10px" onclick="if(tTit.value){evs.push({t:tS.value+\'–\'+tE.value+\' \'+tTit.value+\' 🔔\',d:' + d + ',h:Number(tS.value.split(\':\')[0]),c:tKat.value});saveCore();closeM();vCal()}">✓ Speichern</button></div>';
};

window.openSyncModal = function(){
  const m = document.getElementById('modal'); m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:440px;border:2px solid #e2001a">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>🔴 Einsatzplan & Ferien Auto-Sync</h3></div>' +
    '<div style="background:#faf3dd;padding:8px;border-radius:10px;margin-bottom:8px;font-size:12px"><b>Konto:</b> ' + (uCfg.mail || 'Noch keine Mail hinterlegt') + ' • <b>Filter:</b> ' + (uCfg.name || 'Alle') + '</div>' +
    '<textarea id="syncRaw" rows="3" placeholder="Dienstplan-Mail einfügen (z.B. Mo 08:00-17:00, Mi 13:00-18:30, Sa Ferien)..." style="width:100%;padding:8px;border:1px solid #fda4af;border-radius:8px;margin-bottom:8px"></textarea>' +
    '<button class="btn" style="width:100%;background:#e2001a;padding:10px" onclick="parseSyncLines(syncRaw.value);closeM()">⚡ Schichten & Ferien in Wochenplan eintragen</button></div>';
};

function parseSyncLines(txt){
  const dMap = {mo:0,montag:0,di:1,dienstag:1,mi:2,mittwoch:2,do:3,donnerstag:3,fr:4,freitag:4,sa:5,samstag:5,so:6,sonntag:6};
  let n = 0;
  String(txt || '').split(/[\r\n,;]+/).forEach(ln => {
    const low = ln.toLowerCase();
    const md = low.match(/\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|mo|di|mi|do|fr|sa|so)\b/);
    if(!md) return;
    const dIdx = dMap[md[1]];
    if(low.includes('ferien') || low.includes('frei')){
      evs.push({t:'08:00–18:00 🌴 Ferien / Frei', d:dIdx, h:8, c:'#16a34a'}); n++; return;
    }
    const mt = ln.match(/(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/);
    if(mt){
      const t1 = mt[1].replace('.',':'), t2 = mt[2].replace('.',':');
      evs.push({t:t1+'–'+t2+' '+(uCfg.job||'Schicht')+' ('+(uCfg.name||'Ich')+') 🔔', d:dIdx, h:Number(t1.split(':')[0]), c:'#e2001a'}); n++;
    }
  });
  if(n > 0){ saveCore(); vCal(); }
}

window.openAppIntro = function(force = false){
  const muted = localStorage.getItem('o4_mute') === '1';
  const lastV = localStorage.getItem('o4_ver') || '';
  if(!force && muted && lastV === APP_VER) return;
  localStorage.setItem('o4_ver', APP_VER);
  const m = document.getElementById('modal'); m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:440px;border:2px solid #d97706">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>👋 App-Vorstellung (v' + APP_VER + ')</h3></div>' +
    '<div style="background:#dcfce7;color:#15803d;padding:7px 10px;border-radius:8px;font-size:12px;font-weight:700;margin-bottom:8px">✨ Neu in v' + APP_VER + ': Einsatzplan- & Ferien-Spalten, grafische Arbeitsblöcke & Handbuch!</div>' +
    '<div style="background:#faf3dd;padding:10px;border-radius:10px;font-size:12px;line-height:1.45;margin-bottom:8px">' +
      '<b>• 📅 Wochenplan:</b> Links Datum & Spalten (Einsatzplan, Ferien, Familie, Putzplan) wählen.<br>' +
      '<b>• 🔴 Auto-Sync:</b> Über «Einsatzplan & Ferien Sync» Schichten und Ferientage einlesen.<br>' +
      '<b>• 📖 Handbuch:</b> Oben in der Leiste findest du jederzeit alle Funktionen mit Suchfunktion.' +
    '</div>' +
    '<label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-bottom:10px"><input type="checkbox" ' + (muted?'checked':'') + ' onchange="localStorage.setItem(\'o4_mute\',this.checked?\'1\':\'0\')"> Beim Start nicht mehr automatisch zeigen (meldet sich bei Updates)</label>' +
    '<div style="display:flex;gap:6px"><button class="btn btn-g" style="flex:1" onclick="closeM();vManual()">📖 Handbuch öffnen</button><button class="btn" style="flex:1" onclick="closeM()">✓ Los geht’s</button></div></div>';
};

window.vManual = function(q = ''){
  const docs = [
    {t:'📅 Wochenkalender & grafische Arbeitszeiten', d:'Zeigt Schichten (08:00–17:00) und Ferientage farbig ausgefüllt an. Links im Monatskalender beliebig blättern.'},
    {t:'🔴 Einsatzplan & Ferien Auto-Sync', d:'Klicke im Kalender auf «🔴 Einsatzplan & Ferien Sync», um Schichten und Ferientage aus Mails einzulesen.'},
    {t:'➕ Eigene Kalender-Spalten anlegen', d:'Links unter «Kalender & Spalten» kannst du beliebig neue Kategorien (Ferien, Sport, Schule) hinzufügen und ein-/ausblenden.'},
    {t:'⚙️ Zahnrad-Einstellungen', d:'Oben rechts Sprache, App-Farbe, Schriftgrösse, Schriftfarbe und dein persönliches Mail-Profil einstellen.'}
  ].filter(x => (x.t + x.d).toLowerCase().includes(q.toLowerCase()));
  let h = '<div class="box" style="max-width:720px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3>📖 Nachschlagewerk & Handbuch (v' + APP_VER + ')</h3><button class="btn" onclick="openAppIntro(true)">👋 App-Vorstellung</button></div>';
  h += '<input id="mSrch" value="' + q + '" oninput="vManual(this.value)" placeholder="🔍 Funktion nachschlagen..." style="width:100%;padding:9px;border:1px solid #d97706;border-radius:10px;margin-bottom:12px">';
  h += docs.map(x => '<div class="ev" style="display:block;padding:12px;margin-bottom:8px"><b>' + x.t + '</b><div style="font-size:12px;margin-top:4px">' + x.d + '</div></div>').join('') + '</div>';
  document.getElementById('view').innerHTML = h;
  const i = document.getElementById('mSrch'); if(i && q){ i.focus(); i.setSelectionRange(q.length, q.length); }
};

(function initNavAndStart(){
  const nav = document.querySelector('.nav');
  if(nav && !document.getElementById('navManBtn')){
    nav.insertAdjacentHTML('beforeend', '<button id="navManBtn" onclick="vManual()">📖 Handbuch</button>');
  }
  const p = new URLSearchParams(window.location.search).get('vp');
  if(p){ parseSyncLines(decodeURIComponent(p)); window.history.replaceState({}, '', window.location.pathname); }
  vCal();
  setTimeout(() => openAppIntro(false), 300);
})();

let extraTerms = localStorage.getItem('o4_extra_terms') || 'Ferien, Schulferien, Frei, Dienstplan';
let vSlideTimer = null;

function applyThemeCfg(){
  let st = document.getElementById('dynSt') || document.head.appendChild(Object.assign(document.createElement('style'),{id:'dynSt'}));
  const dark = uCfg.theme === '#1e293b';
  st.textContent =
    'body{font-family:'+(uCfg.font||'-apple-system,sans-serif')+' !important;color:'+(uCfg.txtCol||'#3d3522')+' !important;background:'+(dark?'#0f172a':'#fbf7eb')+' !important}' +
    'html{font-size:'+(uCfg.size||100)+'% !important}' +
    '.nav,.btn{background:'+(uCfg.theme||'#d97706')+' !important}';
}

window.stopTourAudio = function(){
  if(vSlideTimer){ clearTimeout(vSlideTimer); vSlideTimer = null; }
  try { if(window.speechSynthesis) window.speechSynthesis.cancel(); } catch(e){}
};

window.openVideoIntro = function(idx = 0, sound = true){
  stopTourAudio();
  const slides = [
    {ic:'📅', t:'1. Wochenkalender & Monatsansicht', d:'Links wählst du jeden Tag im Monatskalender. In der Mitte siehst du deine Veloplus-Arbeitszeiten und Ferientage farbig ausgefüllt.'},
    {ic:'🔴', t:'2. Mehrere Dienstpläne & Ferien synchronisieren', d:'Hinterlege deine E-Mail-Adresse und beliebig viele Suchwörter wie Einsatzplan, Ferien oder Stundenplan.'},
    {ic:'✨', t:'3. ADHS-Putzplan mit Bestätigung', d:'Immer nur ein Schritt auf einmal mit Timer und verbindlicher Bestätigung.'},
    {ic:'⚙️', t:'4. Einstellungen & Handbuch', d:'Passe Farben, Schriftgrösse und eigene Wecker-Töne an. Im Handbuch mit Suchfunktion findest du jederzeit alle Funktionen.'}
  ];
  const s = slides[idx % slides.length];
  if(sound && window.speechSynthesis){
    const u = new SpeechSynthesisUtterance(s.t + '. ' + s.d);
    u.lang = 'de-CH';
    window.speechSynthesis.speak(u);
  }
  const m = document.getElementById('modal'); m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:430px;border:2px solid #d97706">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="stopTourAudio();closeM()">✕</button><h3>🎬 App-Vorstellung (Video & Ton)</h3></div>' +
    '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:14px;padding:16px;text-align:center;margin-bottom:10px">' +
      '<div style="font-size:40px">' + s.ic + '</div><b>' + s.t + '</b><p style="font-size:12px;margin-top:6px">' + s.d + '</p>' +
    '</div>' +
    '<div style="display:flex;gap:6px;margin-bottom:8px">' +
      '<button type="button" class="btn btn-g" style="flex:1" onclick="openVideoIntro(' + ((idx+3)%4) + ',' + sound + ')">◀ Zurück</button>' +
      '<button type="button" class="btn" style="flex:1;background:#0284c7" onclick="openVideoIntro(' + idx + ',' + (!sound) + ')">' + (sound ? '🔊 Ton AN' : '🔇 Ton AUS') + '</button>' +
      '<button type="button" class="btn btn-g" style="flex:1" onclick="openVideoIntro(' + ((idx+1)%4) + ',' + sound + ')">Weiter ▶</button>' +
    '</div>' +
    '<button type="button" class="btn" style="width:100%" onclick="stopTourAudio();closeM()">✓ Schliessen</button></div>';
  vSlideTimer = setTimeout(() => { if(m.style.display==='flex') openVideoIntro((idx+1)%4, sound); }, 6500);
};

window.openSettingsModal = function(){
  const cols = [{n:'Gold',c:'#d97706'},{n:'Grün',c:'#2e6f40'},{n:'Blau',c:'#0284c7'},{n:'Lavendel',c:'#7e22ce'},{n:'Nacht',c:'#1e293b'}];
  const m = document.getElementById('modal'); m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:440px;max-height:92vh;overflow-y:auto;border:2px solid #d97706">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>⚙️ Einstellungen, Sync & Handbuch</h3></div>' +

    '<div style="background:#faf3dd;padding:10px;border-radius:10px;margin-bottom:8px">' +
      '<b style="font-size:12px">🎨 App-Farbe, Schriftart & Grösse</b>' +
      '<div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0">' + cols.map(x => '<button type="button" onclick="uCfg.theme=\''+x.c+'\';saveCore();applyThemeCfg();openSettingsModal()" style="background:'+x.c+';color:#fff;border:none;padding:5px 9px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer">'+x.n+'</button>').join('') + '</div>' +
      '<select onchange="uCfg.font=this.value;saveCore();applyThemeCfg()" style="width:100%;padding:6px;border-radius:8px;border:1px solid #e7d8b1;margin-bottom:6px"><option value="-apple-system,sans-serif">Standard (Apple)</option><option value="Verdana,sans-serif">ADHS-Lesefreundlich (Breit)</option><option value="Georgia,serif">Klassisch (Serif)</option></select>' +
      '<div style="display:flex;align-items:center;gap:8px"><small>Grösse: <b>'+(uCfg.size||100)+'%</b></small><input type="range" min="85" max="130" step="5" value="'+(uCfg.size||100)+'" oninput="uCfg.size=Number(this.value);saveCore();applyThemeCfg()" style="flex:1"><input type="color" value="'+(uCfg.txtCol||'#3d3522')+'" onchange="uCfg.txtCol=this.value;saveCore();applyThemeCfg()"></div>' +
    '</div>' +

    '<div style="background:#ffe4e6;border:1px solid #fda4af;padding:10px;border-radius:10px;margin-bottom:8px">' +
      '<b style="font-size:12px;color:#be123c">📧 Kalender- & Dienstplan-Synchronisation</b>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0">' +
        '<input id="sNm" value="'+(uCfg.name||'')+'" placeholder="Name (z.B. Markus)" style="padding:6px;border-radius:8px;border:1px solid #fda4af;background:#fff">' +
        '<input id="sJb" value="'+(uCfg.job||'')+'" placeholder="Arbeitgeber (Veloplus)" style="padding:6px;border-radius:8px;border:1px solid #fda4af;background:#fff">' +
      '</div>' +
      '<input id="sMl" type="email" value="'+(uCfg.mail||'')+'" placeholder="E-Mail (Gmail, iCloud, Outlook...)" style="width:100%;padding:6px;border-radius:8px;border:1px solid #fda4af;background:#fff;margin-bottom:5px">' +
      '<input id="sKw" value="'+(uCfg.kw||'Einsatzplan')+'" placeholder="Haupt-Suchwort (z.B. Einsatzplan)" style="width:100%;padding:6px;border-radius:8px;border:1px solid #fda4af;background:#fff;margin-bottom:5px">' +
      '<input id="sEx" value="'+extraTerms+'" placeholder="➕ Weitere Dienstpläne, Ferien, Frei (mit Komma)" style="width:100%;padding:6px;border-radius:8px;border:1px solid #fda4af;background:#fff;margin-bottom:6px">' +
      '<button type="button" class="btn" style="width:100%;background:#e2001a" onclick="uCfg.name=sNm.value;uCfg.job=sJb.value;uCfg.mail=sMl.value;uCfg.kw=sKw.value;extraTerms=sEx.value;localStorage.setItem(\'o4_extra_terms\',extraTerms);saveCore();alert(\'✓ Mail-Konto & alle Suchbegriffe gespeichert!\')">✓ Mail-Konto & Suchfilter speichern</button>' +
    '</div>' +

    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">' +
      '<button type="button" class="btn" style="background:#0284c7;padding:10px" onclick="closeM();openVideoIntro(0,true)">🎬 App-Vorstellung (Video & Ton)</button>' +
      '<button type="button" class="btn" style="background:#2e6f40;padding:10px" onclick="closeM();vManual()">📖 Handbuch & Suche</button>' +
    '</div>' +
    '<button type="button" class="btn" style="width:100%;padding:10px" onclick="closeM()">✓ Fertig</button></div>';
};

(function addGearTop(){
  const nav = document.querySelector('.nav');
  if(nav && !document.getElementById('gearTopBtn')){
    nav.insertAdjacentHTML('beforeend', '<button id="gearTopBtn" onclick="openSettingsModal()" style="margin-left:auto;font-size:15px">⚙️</button>');
  }
  applyThemeCfg();
})();
