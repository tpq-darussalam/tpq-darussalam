const firebaseConfig = {
  apiKey: "API_KEY_KAMU",
  authDomain: "PROJECT_KAMU.firebaseapp.com",
  projectId: "PROJECT_KAMU",
  storageBucket: "PROJECT_KAMU.appspot.com",
  messagingSenderId: "XXX",
  appId: "XXX"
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
