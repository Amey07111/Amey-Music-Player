const songs = [
  {name:"Song 1",artist:"Amey Music",file:"assets/music/song1.mp3",cover:"assets/images/song1.png"},
  {name:"Song 2",artist:"Amey Music",file:"assets/music/song2.mp3",cover:"assets/images/song2.png"},
  {name:"Song 3",artist:"Amey Music",file:"assets/music/song3.mp3",cover:"assets/images/song3.png"},
  {name:"Song 4",artist:"Amey Music",file:"assets/music/song4.mp3",cover:"assets/images/song4.png"},
  {name:"Song 5",artist:"Amey Music",file:"assets/music/song5.mp3",cover:"assets/images/song5.png"},
  {name:"Song 6",artist:"Amey Music",file:"assets/music/song6.mp3",cover:"assets/images/song6.png"},
  {name:"Song 7",artist:"Amey Music",file:"assets/music/song7.mp3",cover:"assets/images/song7.png"},
  {name:"Song 8",artist:"Amey Music",file:"assets/music/song8.mp3",cover:"assets/images/song8.png"},
  {name:"Song 9",artist:"Amey Music",file:"assets/music/song9.mp3",cover:"assets/images/song9.png"},
  {name:"Song 10",artist:"Amey Music",file:"assets/music/song10.mp3",cover:"assets/images/song10.png"}
];

const audio=document.getElementById("audio");
const cover=document.getElementById("cover");
const title=document.getElementById("title");
const artist=document.getElementById("artist");
const playlist=document.getElementById("playlist");

const play=document.getElementById("play");
const next=document.getElementById("next");
const prev=document.getElementById("prev");
const progress=document.getElementById("progress");
const volume=document.getElementById("volume");
const current=document.getElementById("current");
const duration=document.getElementById("duration");
const search=document.getElementById("search");

const menuHome=document.getElementById("menu-home");
const menuFav=document.getElementById("menu-fav");
const menuRecent=document.getElementById("menu-recent");

let index=0;
let view="home";
let shuffle=false;
let repeat=false;

// Visitor Counter
let visits=Number(localStorage.getItem("visits")||0);
visits++;
localStorage.setItem("visits",visits);
document.getElementById("visitor-count").innerText=`👀 ${visits} Visits`;

loadSong(0);

function loadSong(i){
 index=i;
 audio.src=songs[i].file;
 cover.src=songs[i].cover;
 title.innerText=songs[i].name;
 artist.innerText=songs[i].artist;
 saveRecent(songs[i].name);
 render(search.value);
}

function render(filter=""){
 playlist.innerHTML="";

 const fav=JSON.parse(localStorage.getItem("fav"))||[];
 const recent=JSON.parse(localStorage.getItem("recent"))||[];

 let list=songs;

 if(view==="fav")
   list=songs.filter(s=>fav.includes(s.name));

 if(view==="recent")
   list=recent.map(n=>songs.find(s=>s.name===n)).filter(Boolean);

 list=list.filter(s=>s.name.toLowerCase().includes(filter.toLowerCase()));

 list.forEach(song=>{
   const i=songs.indexOf(song);

   const card=document.createElement("div");
   card.className="song";

   card.innerHTML=`
     <img src="${song.cover}">
     <div class="song-info">
       <h4>${song.name}</h4>
       <p>${song.artist}</p>
     </div>
     <button class="heart">${fav.includes(song.name)?"❤️":"🤍"}</button>
   `;

   card.onclick=()=>{
      loadSong(i);
      audio.play();
      play.innerText="⏸";
   };

   card.querySelector(".heart").onclick=(e)=>{
      e.stopPropagation();
      toggleFav(song.name);
   };

   playlist.appendChild(card);
 });
}

// Controls
play.onclick=()=>{
 if(audio.paused){
   audio.play();
   play.innerText="⏸";
 }else{
   audio.pause();
   play.innerText="▶";
 }
};

next.onclick=nextSong;
prev.onclick=prevSong;

function nextSong(){
 if(shuffle)
   index=Math.floor(Math.random()*songs.length);
 else
   index=(index+1)%songs.length;

 loadSong(index);
 audio.play();
 play.innerText="⏸";
}

function prevSong(){
 index=(index-1+songs.length)%songs.length;
 loadSong(index);
 audio.play();
 play.innerText="⏸";
}

// Progress
audio.onloadedmetadata=()=>{
 progress.max=Math.floor(audio.duration);
 duration.innerText=format(audio.duration);
};

audio.ontimeupdate=()=>{
 progress.value=Math.floor(audio.currentTime);
 current.innerText=format(audio.currentTime);
};

progress.oninput=()=>audio.currentTime=progress.value;
volume.oninput=()=>audio.volume=volume.value/100;

// Song End
audio.onended=()=>{
 if(repeat){
   audio.currentTime=0;
   audio.play();
 }else{
   nextSong();
 }
};

// Search
search.oninput=e=>render(e.target.value);

// Menus
menuHome.onclick=()=>{view="home";render(search.value);}
menuFav.onclick=()=>{view="fav";render(search.value);}
menuRecent.onclick=()=>{view="recent";render(search.value);}

// Shuffle & Repeat
document.getElementById("shuffle").onclick=()=>{
 shuffle=!shuffle;
};

document.getElementById("repeat").onclick=()=>{
 repeat=!repeat;
};

// Favorites
function toggleFav(name){
 let fav=JSON.parse(localStorage.getItem("fav"))||[];

 if(fav.includes(name))
   fav=fav.filter(x=>x!==name);
 else
   fav.push(name);

 localStorage.setItem("fav",JSON.stringify(fav));
 render(search.value);
}

// Recently Played
function saveRecent(name){
 let r=JSON.parse(localStorage.getItem("recent"))||[];
 r=r.filter(x=>x!==name);
 r.unshift(name);
 if(r.length>10) r.pop();
 localStorage.setItem("recent",JSON.stringify(r));
}

// Voice Search
if("webkitSpeechRecognition" in window){
 const recognition=new webkitSpeechRecognition();
 recognition.lang="en-IN";

 document.getElementById("voice").onclick=()=>recognition.start();

 recognition.onresult=(e)=>{
   const text=e.results[0][0].transcript;
   search.value=text;
   render(text);
 };
}else{
 document.getElementById("voice").style.display="none";
}

function format(sec){
 const m=Math.floor(sec/60);
 const s=Math.floor(sec%60);
 return `${m}:${s<10?"0":""}${s}`;
}

render();