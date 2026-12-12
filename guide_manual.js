const APP_VERSION = '2.4';
let tourMuted = localStorage.getItem('o3_tour_muted') === '1';
let lastSeenVer = localStorage.getItem('o3_last_ver') || '';

function buildAutoManualItems(){
  const items = [
    {cat:'Kalender', badge:'CORE', title:'Wochenplan & grafische Arbeitszeiten', desc:'Zeigt deine Schichten (z. B. Veloplus 08:00–17:00) als durchgehend ausgefüllte Blöcke über alle Stunden an. Klicke auf einen Block für den Alarm.'},
    {cat:'Kalender', badge:'CORE', title:'Interaktiver Monatskalender', desc:'Blättere mit ◀ / ▶ durch Monate oder tippe auf Heute. Beim Klick auf einen Tag bleibt der Monatskalender offen und aktualisiert Wochenplan & Mein Tag.'},
    {cat:'Sync', badge:'NEU', title:'Einsatzplan- & Mail-Synchronisation', desc:'Klicke im Kalender auf «🔴 Einsatzplan» oder unter «⚙️ Einstellungen» auf Mail-Sync, um Schichten aus Mails/PDFs nach deinem Namen zu filtern.'},
    {cat:'Putzplan', badge:'NEU', title:'ADHS-Putzplan mit Bestätigungs-Pflicht', desc:'Zeigt im Fokus-Modus immer nur 1 Mikro-Schritt mit Time-Timer. Jede erledigte Position wird per Häkchen & Zeitstempel verbindlich bestätigt.'},
    {cat:'Medis & Scan', badge:'CORE', title:'Smart-Scanner & Medikamenten-Vorrat', desc:'Scanne Dokumente, Stundenpläne oder Medikamente per Kamera und verwalte deinen Tablettenvorrat mit Nachbestell-Warnung.'},
    {cat:'Wecker', badge:'CORE', title:'Wecker & eigene Klingeltöne', desc:'Wähle ADHS-freundliche Töne, lade eigene MP3/M4A-Dateien vom Smartphone oder übergebe Wecker direkt an den iPhone-Kalender.'},
    {cat:'Einstellungen', badge:'NEU', title:'Zahnrad ⚙️ (Sprache, Farbe, Schrift & Begleitung)', desc:'Passe App-Farbe, Schriftart, Schriftgrösse, Schriftfarbe, Sprache und dein persönliches Nutzer-Profil jederzeit selbst an.'}
  ];
  if(typeof calFilterMode !== 'undefined'){
    items.unshift({cat:'Kalender', badge:'UPDATE v' + APP_VERSION, title:'Schnell-Filter & Live-Suche im Wochenplan', desc:'Filtere den Wochenplan direkt oben nach Arbeit/Schicht, Familie & Kind, Putzplan, Mit Wecker oder per Stichwortsuche.'});
  }
  return items;
}

window.openAppIntro = function(force = false){
  const isNewUpdate = lastSeenVer !== APP_VERSION;
  if(!force && tourMuted && !isNewUpdate) return;
  localStorage.setItem('o3_last_ver', APP_VERSION);
  lastSeenVer = APP_VERSION;

  const m = document.getElementById('modal');
  m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:450px;max-height:92vh;overflow-y:auto;border:2px solid #d97706">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>👋 Willkommen • App-Vorstellung (v' + APP_VERSION + ')</h3></div>' +
    (isNewUpdate ? '<div style="background:#dcfce7;color:#15803d;padding:8px 10px;border-radius:10px;font-size:12px;font-weight:700;margin-bottom:10px">✨ Automatisch aktualisiert auf Version ' + APP_VERSION + ': Neue Kalender-Filter, Putz-Bestätigung & Handbuch aktiv!</div>' : '') +
    '<div style="background:#faf3dd;padding:10px;border-radius:12px;margin-bottom:8px;font-size:12px;line-height:1.45">' +
      '<b>1. 📅 Wochenplan & Monatskalender:</b> Links Datum wählen, in der Mitte siehst du deine ausgefüllten Arbeitszeiten und rechts deinen Tag.<br><br>' +
      '<b>2. ✨ ADHS-Fokus-Putzplan:</b> Immer nur 1 Schritt auf einmal mit Timer und verbindlicher Bestätigung.<br><br>' +
      '<b>3. ⚙️ Zahnrad & 📖 Handbuch:</b> Oben rechts findest du deine Einstellungen (Mail-Sync, Farben, Schrift) und das selbstaktualisierende Nachschlagewerk.' +
    '</div>' +
    '<label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;margin:10px 0;cursor:pointer">' +
      '<input id="muteIntroChk" type="checkbox" ' + (tourMuted ? 'checked' : '') + ' onchange="tourMuted=this.checked;localStorage.setItem(\'o3_tour_muted\',this.checked?\'1\':\'0\')">' +
      '<span>Vorstellung beim Start manuell abstellen (meldet sich nur bei neuen Updates wieder)</span>' +
    '</label>' +
    '<div style="display:flex;gap:6px">' +
      '<button type="button" class="btn btn-g" style="flex:1" onclick="closeM();vManual()">📖 Zum Nachschlagewerk</button>' +
      '<button type="button" class="btn" style="flex:1" onclick="closeM()">✓ App starten</button>' +
    '</div></div>';
};

window.vManual = function(q = '', cat = 'Alle'){
  const list = buildAutoManualItems();
  const cats = ['Alle','Kalender','Sync','Putzplan','Medis & Scan','Wecker','Einstellungen'];
  const filtered = list.filter(x => (cat === 'Alle' || x.cat === cat) && (x.title + x.desc + x.cat).toLowerCase().includes(q.toLowerCase()));

  let h = '<div class="box" style="max-width:760px;margin:0 auto">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px">';
  h += '<h3>📖 App-Nachschlagewerk & Funktionen (Auto-Update v' + APP_VERSION + ')</h3>';
  h += '<button type="button" class="btn" onclick="openAppIntro(true)">👋 App-Vorstellung ansehen</button></div>';

  h += '<input id="manSearch" value="' + q + '" oninput="vManual(this.value,\'' + cat + '\')" placeholder="🔍 Funktion oder Stichwort nachschlagen (z.B. Einsatzplan, Putzplan, Wecker, Filter)..." style="width:100%;padding:10px;border:1px solid #d97706;border-radius:12px;margin-bottom:10px;background:#fff">';
  h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px">' + cats.map(c => '<button type="button" class="btn ' + (cat===c?'':'btn-g') + '" style="padding:4px 9px;font-size:11px" onclick="vManual(\'\',\'' + c + '\')">' + c + '</button>').join('') + '</div>';

  filtered.forEach(item => {
    const bCol = item.badge.includes('UPDATE') || item.badge === 'NEU' ? '#16a34a' : '#d97706';
    h += '<div class="ev" style="display:block;padding:12px;margin-bottom:8px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
        '<b>' + item.title + '</b>' +
        '<span style="background:' + bCol + ';color:#fff;font-size:10px;font-weight:800;padding:2px 7px;border-radius:6px">' + item.badge + '</span>' +
      '</div>' +
      '<div style="font-size:12px;line-height:1.45;color:#574c35">' + item.desc + '</div>' +
    '</div>';
  });

  document.getElementById('view').innerHTML = h + '</div>';
  const inp = document.getElementById('manSearch');
  if(inp && q){ inp.focus(); inp.setSelectionRange(q.length, q.length); }
};

const navEl = document.querySelector('.nav');
if(navEl && !document.getElementById('btnManualNav')){
  const gear = document.getElementById('gearBtn');
  const btnHtml = '<button id="btnManualNav" onclick="vManual()">📖 Handbuch</button>';
  if(gear) gear.insertAdjacentHTML('beforebegin', btnHtml);
  else navEl.insertAdjacentHTML('beforeend', btnHtml);
}

const origSetManual = window.openSettingsModal;
window.openSettingsModal = function(){
  origSetManual();
  const box = document.querySelector('#modal .box');
  if(box){
    box.insertAdjacentHTML('beforeend',
      '<div style="display:flex;gap:6px;margin-top:8px">' +
        '<button type="button" class="btn-g" style="flex:1" onclick="closeM();openAppIntro(true)">👋 App-Vorstellung</button>' +
        '<button type="button" class="btn-g" style="flex:1" onclick="closeM();vManual()">📖 Nachschlagewerk</button>' +
      '</div>'
    );
  }
};

vCal();
setTimeout(() => openAppIntro(false), 350);
