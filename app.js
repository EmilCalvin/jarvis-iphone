const micButton = document.getElementById("mic-button");
const micLabel = document.getElementById("mic-label");
const hint = document.getElementById("hint");
const messages = document.getElementById("messages");
const textInput = document.getElementById("text-input");
const sendButton = document.getElementById("send-button");
const statusText = document.getElementById("system-status");
const clock = document.getElementById("clock");

function updateClock(){ clock.textContent = new Intl.DateTimeFormat("fr-FR",{hour:"2-digit",minute:"2-digit"}).format(new Date()); }
updateClock(); setInterval(updateClock,15000);

function addMessage(who,text,kind){
  const item=document.createElement("article"); item.className=`message ${kind}`;
  const label=document.createElement("span"); label.className="who"; label.textContent=who;
  const p=document.createElement("p"); p.textContent=text;
  item.append(label,p); messages.appendChild(item); messages.scrollTop=messages.scrollHeight;
}
function speak(text){
  if(!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text); utterance.lang="fr-FR"; utterance.rate=.94; utterance.pitch=.88;
  const voices=window.speechSynthesis.getVoices();
  const french=voices.find(v=>v.lang.toLowerCase().startsWith("fr"));
  if(french) utterance.voice=french;
  window.speechSynthesis.speak(utterance);
}
function respond(text){
  const clean=text.trim(); if(!clean)return;
  addMessage("VOUS",clean,"user");
  let answer;
  const lower=clean.toLowerCase();
  if(/\b(bonjour|salut|bonsoir)\b/.test(lower)) answer="Bonjour, monsieur. Je suis à votre écoute.";
  else if(lower.includes("heure")) answer="Il est actuellement "+new Intl.DateTimeFormat("fr-FR",{hour:"2-digit",minute:"2-digit"}).format(new Date())+", monsieur.";
  else if(lower.includes("qui es-tu")||lower.includes("ton nom")) answer="Je suis J.A.R.V.I.S., votre assistant personnel. Cette version est un prototype local.";
  else if(lower.includes("aide")) answer="Je peux répondre à quelques commandes simples dans ce prototype. Mon intelligence artificielle complète devra être connectée ultérieurement.";
  else answer="Message reçu, monsieur. Mon interface fonctionne, mais mon moteur d'intelligence artificielle n'est pas encore connecté. Nous ajouterons cette connexion dans une prochaine version.";
  addMessage("J.A.R.V.I.S.",answer,"jarvis"); speak(answer);
}
sendButton.addEventListener("click",()=>{respond(textInput.value);textInput.value="";});
textInput.addEventListener("keydown",e=>{if(e.key==="Enter"){respond(textInput.value);textInput.value="";}});

const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recognition=null, listening=false;
if(SpeechRecognition){
  recognition=new SpeechRecognition(); recognition.lang="fr-FR"; recognition.interimResults=false; recognition.maxAlternatives=1;
  recognition.onstart=()=>{listening=true;micButton.classList.add("listening");micLabel.textContent="ÉCOUTE EN COURS — APPUYEZ POUR ARRÊTER";statusText.textContent="MICRO ACTIF";hint.textContent="Je vous écoute, monsieur.";};
  recognition.onresult=e=>{const transcript=e.results[0][0].transcript;respond(transcript);};
  recognition.onerror=e=>{hint.textContent=e.error==="not-allowed"?"Autorisation du microphone refusée.":"Reconnaissance vocale indisponible. Vous pouvez écrire votre message.";};
  recognition.onend=()=>{listening=false;micButton.classList.remove("listening");micLabel.textContent="ACTIVER LE MICRO";statusText.textContent="SYSTÈME PRÊT";if(hint.textContent==="Je vous écoute, monsieur.")hint.textContent="Appuyez sur le réacteur pour parler à nouveau.";};
}else{
  micButton.disabled=true;micLabel.textContent="MICRO NON DISPONIBLE";
  hint.textContent="La dictée vocale n'est pas prise en charge par ce navigateur. Utilisez le clavier ou Safari.";
}
micButton.addEventListener("click",()=>{
  if(!recognition)return;
  if(listening){recognition.stop();return;}
  try{recognition.start();}catch(e){hint.textContent="Veuillez patienter un instant puis réessayer.";}
});

if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
