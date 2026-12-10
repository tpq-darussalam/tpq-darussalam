// script.js - Semua logika TPQ Darussalam
const firebaseConfig = {
  // GANTI DISINI - CUMA DI FILE INI AJA SEKARANG
  {
  apiKey: "AIzaSyDpOb63fi1NYSyS04pTxZ1GA33szvTAc64",
  authDomain: "tpq-darussalam-8bf4c.firebaseapp.com",
  projectId: "tpq-darussalam-8bf4c",
  storageBucket: "tpq-darussalam-8bf4c.firebasestorage.app",
  messagingSenderId: "138870914077",
  appId: "1:138870914077:web:992bcbbb48d774d003daf4",
  measurementId: "G-8LCPSKDRCK"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
let currentRole = null, currentId = null, currentData = null;

// ===== LOGIN SEMUA =====
async function loginSemua(){
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value.trim();
  if(!u || !p) return alert('Isi username & password');
  if(u === 'admin' && p === 'admin123'){
    currentRole = 'admin'; currentData = { namaOrtu: 'Admin' };
    localStorage.setItem('role', 'admin'); tampilHalaman(); return;
  }
  const snapOrtu = await db.collection('orangtua').where('username','==',u).where('password','==',p).get();
  if(!snapOrtu.empty){
    snapOrtu.forEach(d => { currentRole='ortu'; currentId=d.id; currentData=d.data(); });
    localStorage.setItem('role','ortu'); localStorage.setItem('uid',currentId); tampilHalaman(); return;
  }
  const snapGuru = await db.collection('guru').where('username','==',u).where('password','==',p).get();
  if(!snapGuru.empty){
    snapGuru.forEach(d => { currentRole='guru'; currentId=d.id; currentData=d.data(); });
    localStorage.setItem('role','guru'); localStorage.setItem('uid',currentId); tampilHalaman(); return;
  }
  alert('Username / Password salah! Minta ke Admin.');
}
function tampilHalaman(){
  document.getElementById('loginPage').style.display='none';
  document.querySelectorAll('.namaLogin').forEach(el => el.innerText = currentData.namaOrtu || currentData.nama || 'Admin');
  if(currentRole==='ortu'){ document.getElementById('ortuPage').style.display='block'; loadAnakSaya(); loadPengumumanOrtu(); }
  if(currentRole==='guru'){ document.getElementById('guruPage').style.display='block'; document.getElementById('setNama').value=currentData.nama; document.getElementById('setUsername').value=currentData.username; document.getElementById('setHp').value=currentData.hp||''; loadSantriGuru(); }
  if(currentRole==='admin'){ document.getElementById('adminPage').style.display='block'; loadAdminAll(); }
}
function logout(){ localStorage.clear(); location.reload(); }

// ===== ORTU =====
async function tambahAnak(){
  const nama=document.getElementById('anakNama').value.trim();
  if(!nama) return alert('Isi nama anak dulu');
  if(!currentId) return alert('Sesi habis, login lagi');
  await db.collection('santri').add({ nama, kelas:document.getElementById('anakKelas').value, tglLahir:document.getElementById('anakTgl').value, pengajar:'', ortuId:currentId, perkembangan:'', catatanNgaji:'', updateOleh:'', createdAt:new Date() });
  alert('Data anak tersimpan! Pengajar akan diatur Admin.'); document.getElementById('anakNama').value=''; loadAnakSaya();
}
async function loadAnakSaya(){
  const snap=await db.collection('santri').where('ortuId','==',currentId).get();
  let h='';
  for(const doc of snap.docs){
    const s=doc.data();
    const bSnap=await db.collection('pembayaran').where('santriId','==',doc.id).orderBy('createdAt','desc').limit(3).get();
    let bHtml=''; bSnap.forEach(b=>{ const bb=b.data(); bHtml+=`<p style="font-size:13px">${bb.bulan} - Rp ${bb.nominal} - <span class="badge ${bb.status=='Lunas'?'lunas':'belum'}">${bb.status}</span></p>`; });
    h+=`<div class="item"><div><b>${s.nama}</b> - ${s.kelas}<br><small>Ngaji sama: <b>${s.pengajar||'⏳ Menunggu diatur Admin'}</b></small><br><br><b>Perkembangan:</b><br>${s.perkembangan||'Belum ada update'}<br><small>${s.catatanNgaji? 'Catatan: '+s.catatanNgaji:''}</small><br><small>Oleh: ${s.updateOleh||'-'}</small><br><br><b>Pembayaran:</b><br>${bHtml||'Belum ada'}<br><button class="red small" onclick="hapusAnak('${doc.id}')">Hapus Anak</button></div></div>`;
  }
  document.getElementById('listAnakSaya').innerHTML=h||'Belum ada anak. Tambah di bawah.';
}
async function hapusAnak(id){ if(confirm('Hapus anak ini?')){ await db.collection('santri').doc(id).delete(); loadAnakSaya(); } }
async function loadPengumumanOrtu(){
  const snap=await db.collection('pengumuman').orderBy('createdAt','desc').limit(5).get();
  let h=''; snap.forEach(d=>{ h+=`<p>• ${d.data().isi}</p>`; });
  document.getElementById('pengumumanOrtu').innerHTML=h||'Belum ada pengumuman';
}

// ===== GURU =====
async function loadSantriGuru(){
  const q=document.getElementById('cariGuru')?.value?.toLowerCase()||'';
  const snap=await db.collection('santri').where('pengajar','==',currentData.nama).get();
  let h=''; snap.forEach(d=>{ const s=d.data(); if(q && !s.nama.toLowerCase().includes(q)) return;
    h+=`<div class="item"><div><b>${s.nama}</b> - ${s.kelas}<br><small>Terakhir: ${s.perkembangan||'Belum ada'}</small><br><br>
    <label>Perkembangan Hari Ini</label><input id="prog-${d.id}" placeholder="Iqro 3 Hal 12 - Lancar" value="${s.perkembangan||''}">
    <label>Catatan Untuk Ortu</label><textarea id="cat-${d.id}" rows="2">${s.catatanNgaji||''}</textarea>
    <button class="brown" onclick="simpanPerkembangan('${d.id}')">💾 Simpan Perkembangan</button></div></div>`; });
  document.getElementById('listSantriGuru').innerHTML=h||'Belum ada santri yang ngaji sama kamu.';
}
async function simpanPerkembangan(id){
  await db.collection('santri').doc(id).update({ perkembangan:document.getElementById('prog-'+id).value, catatanNgaji:document.getElementById('cat-'+id).value, updateOleh:currentData.nama, terakhirUpdate:new Date() });
  alert('Tersimpan! Ortu langsung bisa lihat.'); loadSantriGuru();
}
async function simpanPengaturanGuru(){
  const namaBaru=document.getElementById('setNama').value.trim();
  const userBaru=document.getElementById('setUsername').value.trim();
  const hpBaru=document.getElementById('setHp').value.trim();
  const passBaru=document.getElementById('setPassword').value.trim();
  let upd={ nama:namaBaru, username:userBaru, hp:hpBaru };
  if(passBaru) upd.password=passBaru;
  await db.collection('guru').doc(currentId).update(upd);
  currentData={...currentData,...upd}; alert('Pengaturan tersimpan!'); document.getElementById('setPassword').value='';
}
function showGuruTab(t){ document.getElementById('guru-tab-santri').style.display=t==='santri'?'block':'none'; document.getElementById('guru-tab-pengaturan').style.display=t==='pengaturan'?'block':'none'; }

// ===== ADMIN =====
function showAdminTab(t){ ['ortu','pengajar','guru','santri','bayar','pengumuman'].forEach(x=>{ document.getElementById('admin-tab-'+x).style.display=x===t?'block':'none'; }); }
function loadAdminAll(){ loadOrtu(); loadPengajar(); loadGuru(); loadSantriAdmin(); loadBayar(); loadPengumumanAdmin(); }
async function buatAkunOrtu(){
  await db.collection('orangtua').add({ namaOrtu:val('oNama'), username:val('oUsername'), password:val('oPassword'), hp:val('oHp'), createdAt:new Date() });
  alert('Akun ortu dibuat!'); loadOrtu();
}
async function loadOrtu(){
  const snap=await db.collection('orangtua').orderBy('namaOrtu').get();
  let h=''; snap.forEach(d=>{ const o=d.data(); h+=`<div class="item"><div><b>${o.namaOrtu}</b><br><small>User: ${o.username} | Pass: ${o.password} | HP: ${o.hp}</small></div><button class="red small" onclick="hapusDoc('orangtua','${d.id}')">Hapus</button></div>`; });
  document.getElementById('listOrtu').innerHTML=h||'Belum ada akun ortu';
}
async function tambahPengajar(){
  await db.collection('pengajar').add({ nama:val('pNama'), hp:val('pHp'), kelas:val('pKelas'), createdAt:new Date() });
  alert('Pengajar ditambahkan'); loadPengajar();
}
async function loadPengajar(){
  const snapP=await db.collection('pengajar').orderBy('nama').get();
  const snapS=await db.collection('santri').orderBy('nama').get();
  let html='', optP='<option value="">-- Pilih Pengajar --</option>', optS='<option value="">-- Pilih Santri --</option>';
  snapP.forEach(docP=>{ const p=docP.data(); optP+=`<option value="${p.nama}">${p.nama} - ${p.kelas}</option>`;
    let sHtml='', cnt=0; snapS.forEach(docS=>{ const s=docS.data(); if(s.pengajar===p.nama){ cnt++; sHtml+=`<p>• ${s.nama} (${s.kelas}) <button class="red small" onclick="lepasSantri('${docS.id}')">Lepas</button></p>`; } });
    html+=`<div class="item"><div><b>${p.nama}</b> - ${p.kelas}<br><small>HP: ${p.hp}</small><br><b>Santrinya (${cnt}):</b><br>${sHtml||'<small>Belum ada santri</small>'}</div><button class="red small" onclick="hapusDoc('pengajar','${docP.id}')">Hapus Pengajar</button></div>`; });
  snapS.forEach(d=>{ const s=d.data(); optS+=`<option value="${d.id}">${s.nama} - Sekarang: ${s.pengajar||'Belum diatur'}</option>`; });
  document.getElementById('listPengajar').innerHTML=html||'Belum ada pengajar';
  document.getElementById('aturPengajar').innerHTML=optP;
  document.getElementById('aturSantri').innerHTML=optS;
}
async function aturPengajarSantri(){
  const sid=document.getElementById('aturSantri').value, peng=document.getElementById('aturPengajar').value;
  if(!sid||!peng) return alert('Pilih santri & pengajar dulu');
  await db.collection('santri').doc(sid).update({ pengajar:peng });
  alert('Berhasil! Santri sekarang ngaji sama '+peng); loadPengajar(); loadSantriAdmin();
}
async function lepasSantri(id){ if(confirm('Lepas santri ini?')){ await db.collection('santri').doc(id).update({ pengajar:'' }); loadPengajar(); loadSantriAdmin(); } }
async function buatGuru(){
  await db.collection('guru').add({ nama:val('gNama'), username:val('gUsername'), password:val('gPassword'), hp:val('gHp'), createdAt:new Date() });
  alert('Akun guru dibuat!'); loadGuru();
}
async function loadGuru(){
  const snap=await db.collection('guru').orderBy('nama').get();
  let h=''; snap.forEach(d=>{ const g=d.data(); h+=`<div class="item"><div><b>${g.nama}</b><br><small>User: ${g.username} | Pass: ${g.password}</small></div><button class="red small" onclick="hapusDoc('guru','${d.id}')">Hapus</button></div>`; });
  document.getElementById('listGuru').innerHTML=h||'Belum ada akun guru';
}
async function loadSantriAdmin(){
  const q=document.getElementById('cariSantri')?.value?.toLowerCase()||'';
  const snap=await db.collection('santri').orderBy('nama').get();
  let h='', opt='<option value="">-- Pilih Santri --</option>';
  snap.forEach(d=>{ const s=d.data(); if(q && !s.nama.toLowerCase().includes(q)) return;
    h+=`<div class="item"><div><b>${s.nama}</b><br><small>${s.kelas} | Ngaji: ${s.pengajar||'Belum diatur'} | Perk: ${s.perkembangan||'-'}</small></div><button class="red small" onclick="hapusDoc('santri','${d.id}')">Hapus</button></div>`;
    opt+=`<option value="${d.id}">${s.nama}</option>`; });
  document.getElementById('listSantriAdmin').innerHTML=h||'Belum ada santri';
  document.getElementById('bSantri').innerHTML=opt;
}
async function tambahBayar(){
  const sid=val('bSantri'); if(!sid) return alert('Pilih santri');
  await db.collection('pembayaran').add({ santriId:sid, bulan:val('bBulan'), nominal:val('bNominal'), status:val('bStatus'), createdAt:new Date() });
  alert('Pembayaran disimpan'); loadBayar();
}
async function loadBayar(){
  const snap=await db.collection('pembayaran').orderBy('createdAt','desc').limit(20).get();
  let h=''; snap.forEach(d=>{ const b=d.data(); h+=`<div class="item"><div>${b.bulan} - Rp ${b.nominal} - ${b.status}</div><button class="red small" onclick="hapusDoc('pembayaran','${d.id}')">Hapus</button></div>`; });
  document.getElementById('listBayar').innerHTML=h||'Belum ada pembayaran';
}
async function tambahPengumuman(){ await db.collection('pengumuman').add({ isi:val('pengIsi'), createdAt:new Date() }); alert('Terkirim'); loadPengumumanAdmin(); }
async function loadPengumumanAdmin(){
  const snap=await db.collection('pengumuman').orderBy('createdAt','desc').limit(10).get();
  let h=''; snap.forEach(d=>{ h+=`<div class="item"><div>${d.data().isi}</div><button class="red small" onclick="hapusDoc('pengumuman','${d.id}')">Hapus</button></div>`; });
  document.getElementById('listPengumumanAdmin').innerHTML=h||'Belum ada pengumuman';
}
async function hapusDoc(col,id){ if(confirm('Hapus?')){ await db.collection(col).doc(id).delete(); loadAdminAll(); if(currentRole==='ortu') loadAnakSaya(); } }
function val(id){ return document.getElementById(id).value.trim(); }
window.onload=async()=>{
  const role=localStorage.getItem('role'), uid=localStorage.getItem('uid');
  if(role==='admin'){ currentRole='admin'; currentData={nama:'Admin'}; tampilHalaman(); return; }
  if(role && uid){
    const col = role==='ortu' ? 'orangtua' : 'guru';
    const d=await db.collection(col).doc(uid).get();
    if(d.exists){ currentRole=role; currentId=uid; currentData=d.data(); tampilHalaman(); }
  }
}
