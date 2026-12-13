let extraSyncTerms = localStorage.getItem('o4_extra_terms') || 'Ferien, Schulferien, Frei, Dienstplan';
let introTimer = null;

function speakTourText(txt){
  try {
    if(!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = 'de-CH';
    u.rate = 0.98;
    window.speechSynthesis.speak(u);
  } catch(e){}
}

window.stopVideoTour = function(){
  if(introTimer){ clearInterval(introTimer); introTimer = null; }
  try { if(window.speechSynthesis) window.speechSynthesis.cancel(); } catch(e){}
};

window.openVideoIntro = function(slide = 0, withAudio = true){
  stopVideoTour();
  const slides = [
    {ic:'📅', title:'1. Dein interaktiver Wochen- & Monatskalender', txt:'Links wählst du jeden Tag im Monatskalender. In der Mitte siehst du deine Veloplus-Arbeitszeiten und Ferientage farbig ausgefüllt über den ganzen Tag.'},
    {ic:'🔴', title:'2. Mehrere Dienstpläne & Ferien synchronisieren', txt:'Trage deine E-Mail-Adresse und beliebig viele Suchbegriffe wie Einsatzplan, Ferien oder Stundenplan ein. Die App übernimmt deine Tage automatisch.'},
    {ic:'✨', title:'3. ADHS-Fokus-Putzplan mit Bestätigung', txt:'Statt einer riesigen Liste zeigt dir der Putzplan immer nur einen einzelnen Schritt mit Timer und verbindlicher Bestätigung.'},
    {ic:'⚙️', title:'4. Einstellungen, Klingeltöne & Handbuch', txt:'Passe Farben, Schriftgrösse und eigene Wecker-Töne an. Im Handbuch mit Suchfunktion findest du jederzeit alle Funktionen erklärt.'}
  ];
  const s = slides[slide % slides.length];
  if(withAudio) speakTourText(s.title + '. ' + s.txt);

  const m = document.getElementById('modal');
  m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:440px;border:2px solid #d97706">' +
    '<div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="stopVideoTour();closeM()">✕</button><h3>🎬 App-Vorstellung (Video & Ton)</h3></div>' +
    '<div style="background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:16px;padding:18px;text-align:center;margin-bottom:10px;border:1px solid #f59e0b">' +
      '<div style="font-size:44px;margin-bottom:6px">' + s.ic + '</div>' +
      '<b style="font-size:15px;color:#92400e;display:block;margin-bottom:6px">' + s.title + '</b>' +
      '<p style="font-size:12px;line-height:1.45;color:#3d3522">' + s.txt + '</p>' +
      '<div style="display:flex;justify-content:center;gap:5px;margin-top:10px">' +
        slides.map((_, idx) => '<span style="width:24px;height:5px;border-radius:3px;background:' + (idx===(slide%slides.length)?'#d97706':'rgba(217,119,6,0.25)') + '"></span>').join('') +
      '</div>' +
    '</div>' +
    '<div style="display:flex;gap:6px;margin-bottom:8px">' +
      '<button type="button" class="btn btn-g" style="flex:1" onclick="openVideoIntro(' + ((slide+slides.length-1)%slides.length) + ',' + withAudio + ')">◀ Zurück</button>' +
      '<button type="button" class="btn" style="flex:1;background:#0284c7" onclick="openVideoIntro(' + (slide%slides.length) + ',' + (!withAudio) + ')">' + (withAudio ? '🔊 Ton AN' : '🔇 Ton AUS') + '</button>' +
      '<button type="button" class="btn btn-g" style="flex:1" onclick="openVideoIntro(' + ((slide+1)%slides.length) + ',' + withAudio + ')">Weiter ▶</button>' +
    '</div>' +
    '<button type="button" class="btn" style="width:100%" onclick="stopVideoTour();closeM()">✓ Vorstellung beenden & App nutzen</button>' +
  '</div>';

  introTimer = setTimeout(() => {
    if(document.getElementById('modal').style.display === 'flex'){
      openVideoIntro((slide + 1) % slides.length, withAudio);
    }
  }, 6500);
};

const origSettingsPlus = window.openSettingsModal;
window.openSettingsModal = function(){
  if(typeof origSettingsPlus === 'function') origSettingsPlus();
  const box = document.querySelector('#modal .box');
  if(!box) return;

  const extraFieldHtml =
    '<div style="background:#fff;border:1px solid #fda4af;padding:8px;border-radius:10px;margin:8px 0">' +
      '<small style="font-weight:800;color:#be123c;display:block;margin-bottom:4px">➕ Weitere Dienstpläne, Ferien & Kalender suchen:</small>' +
      '<input id="extraTermsIn" value="' + extraSyncTerms + '" oninput="extraSyncTerms=this.value;localStorage.setItem(\'o4_extra_terms\',this.value)" placeholder="z.B. Ferien, Schulferien, Stundenplan, Frei, Schicht 2" style="width:100%;padding:7px;border:1px solid #fda4af;border-radius:8px;font-size:12px">' +
      '<small style="font-size:10px;color:#6b5c3e;display:block;margin-top:3px">Trenne mehrere Suchwörter einfach mit Komma – alle werden beim Sync berücksichtigt.</small>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">' +
      '<button type="button" class="btn" style="background:#0284c7;padding:10px" onclick="closeM();openVideoIntro(0,true)">🎬 App-Vorstellung (Video & Ton)</button>' +
      '<button type="button" class="btn" style="background:#2e6f40;padding:10px" onclick="closeM();vManual()">📖 Handbuch & Suche</button>' +
    '</div>';

  box.insertAdjacentHTML('beforeend', extraFieldHtml);
};
