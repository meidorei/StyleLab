'use strict';
const tracks = [
  ['红色车窗','城区 · 木琴', [60,67,64,71,69,64,62,67]],
  ['花园以南','春日 · 短琴', [65,69,72,74,72,69,67,64]],
  ['金属与光','展厅 · 电子琴',[57,64,67,72,71,67,64,60]],
  ['灯塔来信','海面 · 电钢琴',[62,65,69,72,67,69,65,60]]
];
const lines = ['沿着海岸向北','穿过松林和雨雾','远方的灯塔亮了','我们在天亮以前抵达'];
const audio = new Audio();
let active = 0;
let second = 0;
let url;
const stamp = t => '00:' + String(Math.floor(t)).padStart(2,'0');

// 本地合成 24 秒的原创短曲，不访问网络或系统音量。
function music(notes) {
  const rate = 16000;
  const length = 24*rate;
  const bytes = new ArrayBuffer(44+2*length);
  const view = new DataView(bytes);
  const label = (pos,str) => [...str].forEach((c,i)=>view.setUint8(pos+i,c.charCodeAt(0)));
  const put = (pos,v) => view.setUint32(pos,v,true);
  label(0,'RIFF'); put(4,bytes.byteLength-8); label(8,'WAVEfmt '); put(16,16);
  put(20,65537); put(24,rate); put(28,rate*2); put(32,16*65536+2);
  label(36,'data'); put(40,length*2);
  for (let i=0;i<length;i++) {
    const beat = i/(rate*.75);
    const t = (beat%1)*.75;
    const frequency = 440 * 2**((notes[Math.floor(beat)%8]-69)/12);
    const phase = 2*Math.PI*t*frequency;
    const env = Math.min(1,t*60,(.75-t)*30)*Math.exp(-4*t);
    view.setInt16(44+i*2,5500*env*(Math.sin(phase)+.2*Math.sin(2*phase)),true);
  }
  return URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
}
function renderPosition(t) {
  second = Math.max(0,Math.min(24,t));
  const cue = Math.min(3,Math.floor(second/6));
  $('#caption').textContent = lines[cue];
  $('#time').textContent = stamp(second)+' / 00:24';
  $('#seek').value = second;
  selectOne($$('#cues button'),$$('#cues button')[cue]);
}
function seek(t) {
  renderPosition(t);
  if (url) audio.currentTime = second;
}
function selectTrack(i) {
  audio.pause();
  if (url) URL.revokeObjectURL(url);
  active = i;
  url = music(tracks[i][2]);
  audio.src = url;
  audio.playbackRate = +$('#speed').value;
  $('#cover').className = 'photo q'+i;
  $('#title').textContent = tracks[i][0];
  $('#tone').textContent = tracks[i][1];
  selectOne($$('#tracks button'),$$('#tracks button')[i]);
  renderPosition(0);
}
$('#tracks').innerHTML = tracks.map(([name,tone],i) => `<button><span class="photo q${i}"></span><span>${name}<small>${tone}</small></span></button>`).join('');
$('#cues').innerHTML = lines.map((text,i) => `<button><time>${stamp(i*6)}</time>${text}</button>`).join('');
$$('#tracks button').forEach((b,i) => b.onclick = () => { if (active!==i) selectTrack(i); });
$$('#cues button').forEach((b,i) => b.onclick = () => seek(6*i));
$('#seek').oninput = e => seek(+e.target.value);
$('#speed').onchange = e => { audio.playbackRate = +e.target.value; };
$('#play').onclick = async () => {
  if (!audio.paused) return audio.pause();
  if (second>=24) seek(0);
  try { await audio.play(); }
  catch (error) { if (error.name !== 'AbortError') $('#time').textContent = '播放失败，请重试'; }
};
audio.ontimeupdate = () => renderPosition(audio.currentTime);
audio.onplay = () => { $('#play').textContent = '暂停'; };
audio.onpause = () => { $('#play').textContent = '播放'; };
selectTrack(0);

const speaker = requestSlot($('#device'),$('#stop'),$('#retry'));
$('#scan').onclick = () => {
  $('#speakers').hidden = $('#disconnect').hidden = true;
  speaker.start('正在搜索附近设备…', () => {
    $('#speakers').hidden = false;
    return '发现 2 台设备，选择一台连接';
  },1500);
};
for (const b of $$('#speakers button')) b.onclick = () => {
  speaker.start('正在连接'+b.textContent+'…', () => {
    $('#disconnect').hidden = false;
    $('#speakers').hidden = true;
    return '已连接'+b.textContent;
  },1500);
};
$('#disconnect').onclick = () => {
  speaker.stop('本机播放');
  $('#disconnect').hidden = true;
};
