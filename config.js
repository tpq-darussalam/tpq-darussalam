const firebaseConfig = {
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
function getUser(){
  return { role: localStorage.getItem('role'), uid: localStorage.getItem('uid'), data: JSON.parse(localStorage.getItem('userData') || '{}') };
}
function cekLogin(boleh){
  const u = getUser();
  if(!u.role || !boleh.includes(u.role)){ window.location.href='index.html'; return null; }
  return u;
}
function logout(){ localStorage.clear(); window.location.href='index.html'; }
function kembaliHome(){
  const u=getUser();
  if(u.role==='ortu') window.location.href='ortu-home.html';
  if(u.role==='guru') window.location.href='guru-home.html';
  if(u.role==='admin') window.location.href='admin-home.html';
  else window.location.href='index.html';
}
