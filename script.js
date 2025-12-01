
let wavesurfer = WaveSurfer.create({
  container: "#waveform",
  waveColor: "#4f8ef7",
  progressColor: "#1d4ed8",
  responsive: true,
  height: 140,
  autoCenter: true,
  autoScroll: false,
});

let player = null;
let decodedBuffer = null;
let speed = 1;
let pitch = 0;

const fileInput = document.getElementById("fileInput");
const fileButton = document.getElementById("fileButton");
const fileName = document.getElementById("fileName");

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");

const speedSlider = document.getElementById("speedSlider");
const pitchSlider = document.getElementById("pitchSlider");
const speedLabel = document.getElementById("speedLabel");
const pitchLabel = document.getElementById("pitchLabel");

fileButton.onclick = () => fileInput.click();
fileInput.onchange = e => loadAndDecodeAudio(e.target.files[0]);

async function loadAndDecodeAudio(file){
  fileName.textContent = file.name;

  const arrayBuffer = await file.arrayBuffer();
  const ctx = Tone.getContext().rawContext;
  const decoded = await ctx.decodeAudioData(arrayBuffer);

  decodedBuffer = copyBuffer(decoded, ctx);

  wavesurfer.empty();
  wavesurfer.loadDecodedBuffer(decodedBuffer);

  setTimeout(() => {
    document.getElementById("waveform").offsetHeight;
    wavesurfer.drawer.updateSize();
    wavesurfer.drawBuffer();
  }, 80);

  if (player) player.dispose();
  player = new Tone.GrainPlayer({
    url: decodedBuffer,
    grainSize: 0.08,
    overlap: 0.04,
    playbackRate: speed,
    detune: pitch * 100
  }).toDestination();

  playBtn.disabled = pauseBtn.disabled = stopBtn.disabled = false;
}

function copyBuffer(buffer, ctx){
  const newBuffer = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
  for(let i=0; i<buffer.numberOfChannels; i++){
    newBuffer.getChannelData(i).set(buffer.getChannelData(i));
  }
  return newBuffer;
}

playBtn.onclick = async()=>{
  await Tone.start();
  if(!decodedBuffer) return;
  player.playbackRate = speed;
  player.detune = pitch * 100;
  player.start();
};

pauseBtn.onclick = () => player?.stop();
stopBtn.onclick = () => player?.stop();

speedSlider.oninput = ()=>{
  speed = parseFloat(speedSlider.value);
  speedLabel.textContent = speed.toFixed(2)+"×";
  if(player) player.playbackRate = speed;
};

pitchSlider.oninput = ()=>{
  pitch = parseInt(pitchSlider.value);
  pitchLabel.textContent = pitch;
  if(player) player.detune = pitch*100;
};

window.addEventListener("resize", ()=>{
  wavesurfer.drawer.updateSize();
  wavesurfer.drawBuffer();
});
