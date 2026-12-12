let calFilterMode = 'all';
let calSearchQuery = '';

function getIsoWeek(dt){
  const d = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

window.shiftWeek = function(deltaDays){
  const next = new Date(mYear, mMonth, mDay + deltaDays);
  mYear = next.getFullYear();
  mMonth = next.getMonth();
  mDay = next.getDate();
  vCal();
};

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
  const kw = getIsoWeek(picked);

  let side = '<div class="box" style="max-width:225px">';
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
  side += '</div></div><b>Meine Kalender</b><br><br>';
  kats.forEach((k, i) => {
    side += '<div style="padding:6px 8px;margin-bottom:5px;border-radius:8px;background:#faf3dd;border-left:5px solid ' + k.col + ';font-size:12px"><label style="cursor:pointer"><input type="checkbox" ' + (k.vis ? 'checked' : '') + ' onchange="kats[' + i + '].vis=!kats[' + i + '].vis;save();vCal()"> ' + k.name + '</label></div>';
  });
  side += '</div>';

  const chips = [{id:'all',lbl:'🌐 Alle'},{id:'work',lbl:'🏢 Arbeit'},{id:'fam',lbl:'👨‍👩‍👧 Familie'},{id:'putz',lbl:'✨ Putzplan'},{id:'bell',lbl:'🔔 Wecker'}];
  let mid = '<div class="box">';
  mid += '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">';
  mid += '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap"><button class="btn" onclick="openTModal(' + dow + ',10)">+ Termin</button><button class="btn" style="background:#e2001a" onclick="openQuickVpModal()">🔴 Einsatzplan</button><button class="btn-g" onclick="shiftWeek(-7)">◀</button><button class="btn-g" onclick="const n=new Date();mYear=n.getFullYear();mMonth=n.getMonth();mDay=n.getDate();vCal()">Heute</button><button class="btn-g" onclick="shiftWeek(7)">▶</button></div>';
  mid += '<b style="font-size:13px;color:#b45309">' + mNames[mMonth] + ' ' + mYear + ' • KW ' + kw + '</b></div>';

  mid += '<div style="background:#faf3dd;padding:6px;border-radius:10px;margin-bottom:8px;display:flex;gap:4px;flex-wrap:wrap;align-items:center">';
  chips.forEach(c => { mid += '<button type="button" class="btn ' + (calFilterMode===c.id?'':'btn-g') + '" style="padding:4px 8px;font-size:11px" onclick="calFilterMode=\'' + c.id + '\';vCal()">' + c.lbl + '</button>'; });
  mid += '<input id="calSrchIn" value="' + calSearchQuery + '" oninput="calSearchQuery=this.value;vCal()" placeholder="🔍 Suchen..." style="flex:1;min-width:100px;padding:4px 8px;border:1px solid #e7d8b1;border-radius:8px;font-size:11px;background:#fff"></div>';

  mid += '<div class="wgrid"><div class="whdr">MEZ</div>';
  for(let i = 0; i < 7; i++){
    const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const hdrSt = (i === dow) ? 'background:#fef3c7;color:#b45309;font-weight:800' : '';
    mid += '<div class="whdr" style="' + hdrSt + '">' + dNames[i] + ' ' + cur.getDate() + '.</div>';
  }

  const offCols = kats.filter(k => !k.vis).map(k => k.col);
  const visEvs = evs.filter(e => {
    if(offCols.includes(e.c)) return false;
    const tx = String(e.t || '').toLowerCase();
    if(calSearchQuery && !tx.includes(calSearchQuery.toLowerCase())) return false;
    if(calFilterMode === 'work') return e.c === '#e2001a' || tx.includes('schicht') || tx.includes('veloplus');
    if(calFilterMode === 'fam') return e.c === '#0d9488' || e.c === '#9333ea' || tx.includes('klapp');
    if(calFilterMode === 'putz') return tx.includes('putz');
    if(calFilterMode === 'bell') return tx.includes('🔔');
    return true;
  });

  for(let hr = 0; hr <= 23; hr++){
    mid += '<div class="cell" style="text-align:right;color:#78716c">' + hr + ':00</div>';
    for(let d = 0; d < 7; d++){
      const hits = visEvs.filter(e => e.d === d && e.h === hr);
      const cellBg = (d === dow) ? 'background:rgba(254,243,199,0.45);' : '';
      let inner = '';
      hits.forEach(e => {
        const sp = typeof parseSpanHours === 'function' ? parseSpanHours(e.t) : null;
        const dur = sp ? (sp.end - sp.start) : 1;
        const topPx = sp ? Math.round((sp.start - hr) * 40) : 2;
        const hPx = Math.max(Math.round(dur * 40) - 3, 24);
        const bg = e.c === '#e2001a' ? 'rgba(226,0,26,0.18)' : 'rgba(217,119,6,0.16)';
        inner += '<div class="ev" onclick="event.stopPropagation();ring(\'' + e.t + '\')" style="position:absolute;left:2px;right:2px;top:' + topPx + 'px;height:' + hPx + 'px;z-index:12;background:' + bg + ';border-left:4px solid ' + (e.c||'#d97706') + ';display:flex;flex-direction:column;align-items:flex-start;padding:4px 6px;overflow:hidden"><b style="font-size:10px;line-height:1.2">' + e.t + '</b></div>';
      });
      mid += '<div class="cell" style="position:relative;' + cellBg + '" onclick="if(event.target===this)openTModal(' + d + ',' + hr + ')">' + inner + '</div>';
    }
  }
  mid += '</div></div>';

  const dayEvs = visEvs.filter(e => e.d === dow);
  let right = '<div class="box" style="max-width:240px"><b style="color:#d97706">✓ Mein Tag (' + dNames[dow] + ', ' + mDay + '. ' + mShort[mMonth] + ')</b><br><br>';
  right += dayEvs.length ? dayEvs.map(e => '<div class="ev" style="border-color:' + (e.c||'#d97706') + '" onclick="ring(\'' + e.t + '\')">' + e.t + '</div>').join('') : '<div style="font-size:12px;color:#6b5c3e;padding:6px 0">Keine Termine an diesem Tag.</div>';
  right += '<br><b>📰 News Bern</b><br><br><div class="ev" onclick="openExt(\'www.watson.ch\')">🔴 watson.ch ↗</div><div class="ev" onclick="openExt(\'www.ronorp.net/bern\')">🦉 Ron Orp Bern ↗</div></div>';

  document.getElementById('view').innerHTML = side + mid + right;
  const inp = document.getElementById('calSrchIn');
  if(inp && calSearchQuery){ inp.focus(); inp.setSelectionRange(calSearchQuery.length, calSearchQuery.length); }
};

window.openQuickVpModal = function(){
  const m = document.getElementById('modal');
  m.style.display = 'flex';
  m.innerHTML = '<div class="box" style="max-width:420px;border:2px solid #e2001a"><div style="display:flex;align-items:center;margin-bottom:10px"><button class="xbtn" onclick="closeM()">✕</button><h3>🔴 Einsatzplan in Wochenkalender</h3></div><textarea id="qVpTxt" rows="3" placeholder="Schichten einfügen (z.B. Mo 08:00-17:00, Mi 13:00-18:30, Fr 08:00-17:00)..." style="width:100%;padding:8px;border:1px solid #fda4af;border-radius:10px;margin-bottom:8px"></textarea><button type="button" class="btn" style="width:100%;background:#e2001a;padding:11px" onclick="if(typeof runScheduleImport===\'function\'){runScheduleImport(qVpTxt.value);closeM();}">✓ Schichten grafisch eintragen</button></div>';
};

vCal();
