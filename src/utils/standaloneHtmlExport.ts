import { LAB_CONFIG } from '../config/labConfig';

/**
 * Menghasilkan satu file HTML mandiri (inline CSS + JS + SVG + jsPDF CDN)
 * sehingga guru SMP Negeri 10 Jember dapat membagikan versi offline melalui
 * Google Classroom atau WhatsApp jika diperlukan.
 */
export function downloadStandaloneHtml(): void {
  const configJson = JSON.stringify(LAB_CONFIG, null, 2);
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${LAB_CONFIG.identitas.judulAplikasi} — ${LAB_CONFIG.identitas.sekolah}</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>
<style>
  :root { --bg:#f8fafc; --card:#ffffff; --text:#0f172a; --muted:#475569; --border:#e2e8f0; --accent:#0284c7; --ok:#059669; --warn:#d97706; --scale:1; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--text); font-size:calc(16px * var(--scale)); line-height:1.6; }
  header { background:#fff; border-bottom:1px solid var(--border); padding:14px 20px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; position:sticky; top:0; z-index:20; }
  .brand { font-weight:800; font-size:1.05rem; color:var(--text); }
  .controls { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
  button { cursor:pointer; border:1px solid var(--border); background:#fff; color:var(--text); padding:9px 14px; border-radius:8px; font-weight:600; font-size:0.875rem; min-height:42px; }
  button.primary { background:var(--accent); color:#fff; border-color:var(--accent); }
  button.primary:hover { filter:brightness(0.94); }
  main { max-width:1040px; margin:20px auto; padding:0 16px 60px; }
  .stepper { display:flex; gap:6px; overflow-x:auto; padding-bottom:8px; margin-bottom:16px; }
  .step-btn { white-space:nowrap; font-size:0.8rem; padding:7px 12px; border-radius:8px; }
  .step-btn.active { background:var(--accent); color:#fff; border-color:var(--accent); }
  .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:20px; margin-bottom:16px; box-shadow:0 1px 3px rgba(15,23,42,0.05); }
  label { display:block; font-weight:600; margin:12px 0 6px; font-size:0.9rem; }
  input[type=text], input[type=number], textarea, select { width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:8px; font-size:0.95rem; font-family:inherit; }
  textarea { min-height:84px; resize:vertical; }
  .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  @media(max-width:768px){ .grid2 { grid-template-columns:1fr; } }
  canvas { width:100%; max-width:100%; background:#f1f5f9; border:1px solid var(--border); border-radius:10px; display:block; }
  table { width:100%; border-collapse:collapse; font-size:0.85rem; margin-top:10px; }
  th, td { border:1px solid var(--border); padding:8px; text-align:left; }
  th { background:#f1f5f9; }
  .note { background:#eff6ff; border:1px solid #bfdbfe; padding:12px; border-radius:8px; font-size:0.88rem; margin:10px 0; }
  .error { color:#b91c1c; font-weight:600; font-size:0.85rem; margin-top:6px; }
</style>
</head>
<body>
<header>
  <div class="brand">${LAB_CONFIG.identitas.judulAplikasi} · ${LAB_CONFIG.identitas.sekolah}</div>
  <div class="controls">
    <button onclick="setFont(-0.1)">A-</button>
    <button onclick="setFont(0.1)">A+</button>
    <button onclick="resetAll()">Mulai Ulang</button>
  </div>
</header>
<main>
  <div class="stepper" id="stepper"></div>
  <div id="stageContainer"></div>
</main>
<script>
const CONFIG = ${configJson};
const STORAGE_KEY = 'lkpd_stem_smpn10_jember_v1';
let state = {
  step: 0,
  identity: { nama: '', kelas: '9A', absen: '', tanggal: new Date().toISOString().slice(0,10) },
  m1: { tanya: '', hipotesis: '' },
  m2: { k1: '', k2: '', k3: '', k4: '' },
  m3: { bebas: '', terikat: '', kontrol: '', catatan: '', records: [] },
  m4: { interpretasi: '', chartUrl: '' },
  m5: { rangkaian: 'seri', magnet: 'neodymium', alasan: '', prediksi: '' },
  m6: { kesimpulan: '', kaitan: '', refleksi: '' },
  m7: { answers: {}, checked: false, score: 0 }
};
try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) state = Object.assign(state, JSON.parse(saved)); } catch(e){}
function save(){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(e){} }
function setFont(delta){ const cur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scale')) || 1; document.documentElement.style.setProperty('--scale', Math.min(1.3, Math.max(0.85, cur + delta)).toFixed(2)); }
function resetAll(){ if(confirm('Hapus seluruh jawaban dan mulai dari awal?')){ try{localStorage.removeItem(STORAGE_KEY);}catch(e){} location.reload(); } }

const STEPS = ['0. Identitas','1. Masalah','2. Konsep','3. Lab Maya','4. Olah Data','5. Mobil Surya','6. Kesimpulan','7. Evaluasi','8. Unduh PDF'];
function renderStepper(){
  document.getElementById('stepper').innerHTML = STEPS.map((s,i)=>'<button class="step-btn '+(i===state.step?'active':'')+'" onclick="go('+i+')">'+s+'</button>').join('');
}
function go(i){ if(i<=state.step || validateStep(state.step, true)){ state.step=i; save(); render(); } }
function validateStep(step, silent){
  let msg = '';
  if(step===0 && (!state.identity.nama.trim() || !state.identity.absen.trim())) msg = 'Isi Nama dan Nomor Absen terlebih dahulu.';
  if(step===1 && (!state.m1.tanya.trim() || !state.m1.hipotesis.trim())) msg = 'Lengkapi pertanyaan penyelidikan dan dugaan awal.';
  if(step===3 && state.m3.records.length < 3) msg = 'Rekam minimal 3 data simulasi sebelum lanjut ke olah data.';
  if(msg && !silent){ const el = document.getElementById('err'); if(el) el.textContent = msg; }
  return !msg;
}

let labOrgan = 'jantung', labI = 2.0, labR = 2.0;
function calcB(organ, I_mA, r_cm){
  const alpha = CONFIG.simulasi.organBiomagnetik[organ].faktorAlpha;
  const B_tesla = (CONFIG.simulasi.mu0 * (I_mA * 1e-3) * alpha) / (2 * Math.PI * (r_cm * 1e-2));
  return Number((B_tesla * 1e12).toFixed(3));
}

function render(){
  renderStepper();
  const c = document.getElementById('stageContainer');
  if(state.step===0){
    c.innerHTML = '<div class="card"><h2>Identitas Detektif Sains — '+CONFIG.identitas.sekolah+'</h2><p>'+CONFIG.identitas.fokusUtama+'</p><div class="grid2"><div><label>Nama Lengkap *</label><input type="text" value="'+esc(state.identity.nama)+'" oninput="state.identity.nama=this.value;save()"></div><div><label>Kelas</label><input type="text" value="'+esc(state.identity.kelas)+'" oninput="state.identity.kelas=this.value;save()"></div><div><label>Nomor Absen *</label><input type="text" value="'+esc(state.identity.absen)+'" oninput="state.identity.absen=this.value;save()"></div><div><label>Tanggal</label><input type="text" value="'+esc(state.identity.tanggal)+'" readonly></div></div><div id="err" class="error"></div><p style="margin-top:14px"><button class="primary" onclick="next()">Mulai Misi 1</button></p></div>';
  } else if(state.step===1){
    c.innerHTML = '<div class="card"><h2>Misi 1: Temukan Masalah</h2><div class="note"><strong>Kasus Detektif Sains:</strong> Mengapa dokter bisa mendeteksi medan magnet jantung (MCG) dan otak (MEG) tanpa menyentuh kulit, mengapa kunci besi dilarang masuk ruang MRI padahal darah mengandung zat besi, dan bagaimana gaya magnet menggerakkan mobil listrik surya?</div><label>Pertanyaan Penyelidikanmu *</label><textarea oninput="state.m1.tanya=this.value;save()">'+esc(state.m1.tanya)+'</textarea><label>Dugaan Awal (Hipotesis) *</label><textarea oninput="state.m1.hipotesis=this.value;save()">'+esc(state.m1.hipotesis)+'</textarea><div id="err" class="error"></div><p style="margin-top:14px"><button class="primary" onclick="next()">Lanjut ke Misi 2</button></p></div>';
  } else if(state.step===2){
    c.innerHTML = '<div class="card"><h2>Misi 2: Pelajari Konsep Inti (Pertemuan 1–5)</h2>'+CONFIG.konsepMateri.map(m=>'<div class="note"><strong>'+m.pertemuan+' — '+m.judul+'</strong><br>'+m.ringkasan+'<br><code>'+m.rumus+'</code></div>').join('')+'<p><button class="primary" onclick="next()">Lanjut ke Lab Maya</button></p></div>';
  } else if(state.step===3){
    const B = calcB(labOrgan, labI, labR);
    c.innerHTML = '<div class="card"><h2>Misi 3: Lab Maya Biomagnetisme Tubuh</h2><div class="grid2"><div><canvas id="labCanvas" width="520" height="300"></canvas><div class="note"><strong>Asumsi Simulasi:</strong> '+CONFIG.simulasi.asumsiSimulasi[0]+'</div></div><div><label>Organ Sumber Arus Ionik</label><select onchange="labOrgan=this.value;render()"><option value="jantung" '+(labOrgan==='jantung'?'selected':'')+'>Jantung (MCG)</option><option value="otak" '+(labOrgan==='otak'?'selected':'')+'>Otak (MEG)</option><option value="otot" '+(labOrgan==='otot'?'selected':'')+'>Otot Rangka (MMG)</option></select><label>Arus Ionik Organ (I): <span id="lblI">'+labI+'</span> mA</label><input type="range" min="0.5" max="5" step="0.5" value="'+labI+'" oninput="labI=parseFloat(this.value);document.getElementById(\'lblI\').textContent=labI;updateLabReadout()"><label>Jarak Sensor Magnetometer (r): <span id="lblR">'+labR+'</span> cm</label><input type="range" min="1" max="10" step="0.5" value="'+labR+'" oninput="labR=parseFloat(this.value);document.getElementById(\'lblR\').textContent=labR;updateLabReadout()"><div class="note">Medan Magnet Terukur: <strong id="lblB">'+B+' pT</strong> (Bandingkan dengan Medan Bumi: 50.000.000 pT)</div><button class="primary" onclick="rekamData()">Rekam Data Simulasi ('+state.m3.records.length+'/3 min)</button></div></div><div class="grid2" style="margin-top:12px"><div><label>Variabel Bebas</label><input type="text" value="'+esc(state.m3.bebas)+'" oninput="state.m3.bebas=this.value;save()"></div><div><label>Variabel Terikat</label><input type="text" value="'+esc(state.m3.terikat)+'" oninput="state.m3.terikat=this.value;save()"></div></div><table><thead><tr><th>No</th><th>Organ</th><th>Arus (mA)</th><th>Jarak (cm)</th><th>Medan B (pT) — Data Simulasi</th></tr></thead><tbody>'+state.m3.records.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+r.organ+'</td><td>'+r.I+'</td><td>'+r.r+'</td><td>'+r.B+'</td></tr>').join('')+'</tbody></table><div id="err" class="error"></div><p style="margin-top:14px"><button class="primary" onclick="next()">Olah Data & Grafik</button></p></div>';
    drawLabCanvas();
  } else if(state.step===4){
    c.innerHTML = '<div class="card"><h2>Misi 4: Olah Data & Grafik Otomatis (Data Simulasi)</h2><canvas id="chartCanvas" width="680" height="280"></canvas><label>Interpretasi Pola Grafik</label><textarea oninput="state.m4.interpretasi=this.value;save()">'+esc(state.m4.interpretasi)+'</textarea><p style="margin-top:14px"><button class="primary" onclick="next()">Lanjut ke Misi 5</button></p></div>';
    drawChart();
  } else if(state.step===5){
    c.innerHTML = '<div class="card"><h2>Misi 5: Rancang Prototipe Mobil Listrik Surya</h2><div class="grid2"><div><label>Rangkaian Panel Surya</label><select onchange="state.m5.rangkaian=this.value;save()"><option value="seri" '+(state.m5.rangkaian==='seri'?'selected':'')+'>Seri (Tegangan dijumlahkan)</option><option value="paralel" '+(state.m5.rangkaian==='paralel'?'selected':'')+'>Paralel (Kapasitas arus diperbesar)</option></select></div><div><label>Magnet Motor DC</label><select onchange="state.m5.magnet=this.value;save()"><option value="neodymium" '+(state.m5.magnet==='neodymium'?'selected':'')+'>Neodymium (Kuat)</option><option value="ferit" '+(state.m5.magnet==='ferit'?'selected':'')+'>Ferit Standar</option></select></div></div><label>Alasan Desain Rekayasa</label><textarea oninput="state.m5.alasan=this.value;save()">'+esc(state.m5.alasan)+'</textarea><label>Prediksi Kinerja Prototipe</label><textarea oninput="state.m5.prediksi=this.value;save()">'+esc(state.m5.prediksi)+'</textarea><p style="margin-top:14px"><button class="primary" onclick="next()">Lanjut ke Kesimpulan</button></p></div>';
  } else if(state.step===6){
    c.innerHTML = '<div class="card"><h2>Misi 6: Kesimpulan & Refleksi</h2><label>Kesimpulan Terhadap Hipotesis Awal</label><textarea oninput="state.m6.kesimpulan=this.value;save()">'+esc(state.m6.kesimpulan)+'</textarea><label>Kaitan dalam Kehidupan Sehari-hari</label><textarea oninput="state.m6.kaitan=this.value;save()">'+esc(state.m6.kaitan)+'</textarea><label>Refleksi Diri</label><textarea oninput="state.m6.refleksi=this.value;save()">'+esc(state.m6.refleksi)+'</textarea><p style="margin-top:14px"><button class="primary" onclick="next()">Lanjut ke Evaluasi</button></p></div>';
  } else if(state.step===7){
    c.innerHTML = '<div class="card"><h2>Misi 7: Evaluasi Akhir</h2>'+CONFIG.soalEvaluasi.map((q,idx)=>'<div class="note"><strong>'+(idx+1)+'. '+q.pertanyaan+'</strong><br>'+q.opsi.map((op,oi)=>'<label style="font-weight:400;display:flex;gap:8px;align-items:center"><input type="radio" name="'+q.id+'" '+(state.m7.answers[q.id]===oi?'checked':'')+' onchange="state.m7.answers[\''+q.id+'\']='+oi+';save()"> '+op+'</label>').join('')+(state.m7.checked?'<div style="margin-top:6px;color:'+(state.m7.answers[q.id]===q.jawabanIndex?'#059669':'#b91c1c')+'">'+q.penjelasan+'</div>':'')+'</div>').join('')+'<button class="primary" onclick="periksaEval()">Periksa Jawaban</button> <button onclick="next()">Lihat Rekap & Unduh PDF</button></div>';
  } else {
    c.innerHTML = '<div class="card"><h2>Rekap & Unduh LKPD PDF</h2><p>Nama: <strong>'+esc(state.identity.nama)+'</strong> · Kelas: <strong>'+esc(state.identity.kelas)+'</strong> · Skor Evaluasi: <strong>'+state.m7.score+'/100</strong></p><button class="primary" onclick="downloadPdf()">Unduh Laporan LKPD (PDF)</button></div>';
  }
}
function next(){ if(validateStep(state.step, false)){ state.step = Math.min(8, state.step+1); save(); render(); } }
function updateLabReadout(){ const b = calcB(labOrgan, labI, labR); const el=document.getElementById('lblB'); if(el) el.textContent = b+' pT'; drawLabCanvas(); }
function rekamData(){ state.m3.records.push({ organ: labOrgan, I: labI, r: labR, B: calcB(labOrgan, labI, labR) }); save(); render(); }
function drawLabCanvas(){
  const cv = document.getElementById('labCanvas'); if(!cv) return; const ctx = cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.fillStyle='#f8fafc'; ctx.fillRect(0,0,cv.width,cv.height);
  ctx.fillStyle='#0284c7'; ctx.beginPath(); ctx.arc(140,150,48,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='bold 14px sans-serif'; ctx.textAlign='center'; ctx.fillText(labOrgan.toUpperCase(),140,155);
  const px = 190 + labR * 24;
  ctx.strokeStyle='#0ea5e9'; ctx.lineWidth=2; ctx.setLineDash([5,5]); ctx.beginPath(); ctx.moveTo(188,150); ctx.lineTo(px,150); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='#0f172a'; ctx.fillRect(px,125,70,50);
  ctx.fillStyle='#38bdf8'; ctx.font='bold 12px monospace'; ctx.fillText(calcB(labOrgan,labI,labR)+' pT', px+35, 154);
}
function drawChart(){
  const cv = document.getElementById('chartCanvas'); if(!cv) return; const ctx = cv.getContext('2d');
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,cv.width,cv.height);
  const recs = state.m3.records;
  ctx.strokeStyle='#cbd5e1'; ctx.strokeRect(50,20,cv.width-80,cv.height-60);
  if(recs.length===0){ ctx.fillStyle='#64748b'; ctx.fillText('Belum ada data simulasi.', 240, 140); return; }
  const maxB = Math.max(...recs.map(r=>r.B), 1);
  ctx.strokeStyle='#0284c7'; ctx.lineWidth=3; ctx.beginPath();
  recs.forEach((r,i)=>{ const x = 70 + (i*(cv.width-120)/Math.max(1,recs.length-1)); const y = (cv.height-45) - (r.B/maxB)*(cv.height-80); if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); ctx.fillStyle='#0284c7'; ctx.fillRect(x-4,y-4,8,8); });
  ctx.stroke();
  state.m4.chartUrl = cv.toDataURL('image/png'); save();
}
function periksaEval(){
  let benar=0; CONFIG.soalEvaluasi.forEach(q=>{ if(state.m7.answers[q.id]===q.jawabanIndex) benar++; });
  state.m7.checked=true; state.m7.score=Math.round((benar/CONFIG.soalEvaluasi.length)*100); save(); render();
}
function downloadPdf(){
  if(!window.jspdf){ alert('Pustaka PDF sedang dimuat.'); return; }
  const { jsPDF } = window.jspdf; const doc = new jsPDF();
  doc.setFontSize(14); doc.text('LKPD LAB MAYA — '+CONFIG.identitas.sekolah, 14, 18);
  doc.setFontSize(10); doc.text('Nama: '+state.identity.nama+' | Kelas: '+state.identity.kelas+' | Absen: '+state.identity.absen, 14, 28);
  doc.text('Pertanyaan Misi 1: '+state.m1.tanya, 14, 38, { maxWidth: 180 });
  doc.text('Hipotesis: '+state.m1.hipotesis, 14, 52, { maxWidth: 180 });
  if(doc.autoTable){ doc.autoTable({ startY: 66, head:[['No','Organ','I (mA)','r (cm)','B (pT) - Data Simulasi']], body: state.m3.records.map((r,i)=>[i+1,r.organ,r.I,r.r,r.B]) }); }
  doc.save('LKPD_KelistrikanKemagnetan_'+(state.identity.nama||'Siswa').replace(/\\s+/g,'_')+'.pdf');
}
function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
render();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'LKPD_LabMaya_KelistrikanKemagnetan_SMPN10Jember.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
