const WebSocket = require('ws');
const express = require('express');
const http = require('http');

const PORT = 8080;

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.json());

/* ================= AIR STATE ================= */
const air = {
  jam: false,
  jamMin: 26.9,
  jamMax: 27.5,
  dropRate: 0.0,
  delayMs: 0,
  noise: false,
  attenuation: 1.0,
  capture: false,
  clockSkewMs: 0,
  weather: 'clear', // clear, rain, thunderstorm
};

let stats = { rx:0, tx:0, dropped:0, jammed:0 };

// All frames seen for debug/monitoring
let trafficLog = [];

/* ================= GUI ================= */
const guiHTML = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>AIR – Military RF Simulator</title>
<style>
body { font-family: monospace; background:#0b0c0e; color:#9f9; padding:12px;}
h1 { font-size:22px; margin:0 }
.panel { background:#111; border:2px solid #040; border-radius:6px; padding:10px; margin-top:10px; }
label { display:block; margin-top:6px; }
input[type=range], input[type=number] { width:100% }
button { padding:6px; margin-top:6px; border:none; border-radius:4px; background:#070; color:#fff; cursor:pointer }
button.danger { background:#900 }
.grid { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
textarea { width:100%; height:100px; background:#000; color:#0f0; border:1px solid #040; font-family:monospace; margin-top:6px; }
.stat { font-size:12px; }
</style>
</head>
<body>
<h1>AIR – Military RF Simulator</h1>
<div class="panel">
<b>Jamming</b>
<label><input type="checkbox" id="jam"> Enable Jamming</label>
<div class="grid">
  <label>Min MHz<input type="number" step="0.001" id="jamMin" value="26.9"></label>
  <label>Max MHz<input type="number" step="0.001" id="jamMax" value="27.5"></label>
</div>
</div>

<div class="panel">
<b>Impairments & Weather</b>
<label>Drop Rate <span id="dval"></span>
<input type="range" min="0" max="1" step="0.01" id="drop"></label>
<label>Delay (ms)<input type="number" id="delay" value="0"></label>
<label><input type="checkbox" id="noise"> Noise Injection</label>
<label>Attenuation<input type="range" min="0" max="1" step="0.05" id="att"></label>
<label><input type="checkbox" id="capture"> Capture Effect</label>
<label>Clock Skew (ms)<input type="number" id="skew" value="0"></label>
<label>Weather
<select id="weather">
<option value="clear">Clear</option>
<option value="rain">Rain</option>
<option value="thunderstorm">Thunderstorm</option>
</select></label>
</div>

<div class="panel">
<b>Presets</b>
<button onclick="preset('clean')">Clean Air</button>
<button onclick="preset('narrow')">Narrow Jam</button>
<button onclick="preset('wide')" class="danger">Wide Jam</button>
<button onclick="preset('storm')" class="danger">Thunderstorm</button>
</div>

<div class="panel">
<b>Stats & Traffic</b>
<div class="stat">TX: <span id="tx">0</span></div>
<div class="stat">RX: <span id="rx">0</span></div>
<div class="stat">Dropped: <span id="dr">0</span></div>
<div class="stat">Jammed: <span id="jm">0</span></div>
<textarea id="trafficLog" readonly></textarea>
</div>

<script>
async function push() {
  await fetch('/config',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      jam: jam.checked,
      jamMin: +jamMin.value,
      jamMax: +jamMax.value,
      dropRate: +drop.value,
      delayMs: +delay.value,
      noise: noise.checked,
      attenuation: +att.value,
      capture: capture.checked,
      clockSkewMs: +skew.value,
      weather: weather.value
    })
  });
}

function preset(p){
  if(p==='clean'){ jam.checked=false; drop.value=0; delay.value=0; noise.checked=false; att.value=1; capture.checked=false; weather.value='clear'; }
  if(p==='narrow'){ jam.checked=true; jamMin.value=27.18; jamMax.value=27.20; }
  if(p==='wide'){ jam.checked=true; jamMin.value=26.9; jamMax.value=27.5; }
  if(p==='storm'){ jam.checked=true; jamMin.value=26.9; jamMax.value=27.5; drop.value=0.2; noise.checked=true; weather.value='thunderstorm'; }
  push();
}

setInterval(async()=>{
  const r = await fetch('/stats').then(r=>r.json());
  tx.textContent=r.tx; rx.textContent=r.rx; dr.textContent=r.dropped; jm.textContent=r.jammed;
  const log = await fetch('/traffic').then(r=>r.json());
  trafficLog.value=log.join('\\n');
},500);

document.querySelectorAll('input, select').forEach(i=>{ i.oninput=()=>{ dval.textContent=drop.value; push(); } });
</script>
</body>
</html>
`;

/* ================= API ================= */
app.get('/', (req,res)=>res.send(guiHTML));
app.get('/stats',(req,res)=>res.json(stats));
app.get('/traffic',(req,res)=>res.json(trafficLog));
app.post('/config',(req,res)=>{ Object.assign(air,req.body); res.json({ok:true,air}); });

/* ================= RADIO WS ================= */
wss.on('connection', ws => {
  console.log('Radio connected');

  ws.on('message', raw => {
    try {
      stats.tx++;
      let msg = JSON.parse(raw.toString());

      // Clock skew
      if (air.clockSkewMs) msg.timestamp = (msg.timestamp || Date.now()) + air.clockSkewMs;

      // Weather effects
      let dropRate = air.dropRate;
      let attenuation = air.attenuation;
      if(air.weather==='rain'){ dropRate += 0.05; attenuation *= 0.9; }
      if(air.weather==='thunderstorm'){ dropRate += 0.2; attenuation *= 0.7; }

      // Jamming
      if (air.jam && msg.freq >= air.jamMin && msg.freq <= air.jamMax) {
        stats.jammed++;
        trafficLog.push(`[JAMMED] ${JSON.stringify(msg)}`);
        return;
      }

      // Drop
      if (Math.random() < dropRate) {
        stats.dropped++;
        trafficLog.push(`[DROPPED] ${JSON.stringify(msg)}`);
        return;
      }

      // Attenuation
      if (msg.audioData && attenuation<1) {
        const len = Math.floor(msg.audioData.length*attenuation);
        msg.audioData = msg.audioData.slice(0,len);
      }

      // Noise Injection
      if(air.noise && msg.audioData){
        const view = new Uint8Array(msg.audioData);
        for(let i=0;i<view.length;i+=Math.floor(Math.random()*100)+1){
          view[i] ^= Math.floor(Math.random()*256);
        }
      }

      // Broadcast to all clients
      const send = () => {
        wss.clients.forEach(c=>{
          if(c.readyState===WebSocket.OPEN){
            c.send(JSON.stringify(msg));
            stats.rx++;
          }
        });
      };
      air.delayMs ? setTimeout(send, air.delayMs) : send();

      trafficLog.push(`[RX] ${JSON.stringify(msg)}`);

      if(trafficLog.length>500) trafficLog.shift(); // limit log size

    } catch(e){
      console.error('Bad frame', e);
    }
  });
});

/* ================= START ================= */
server.listen(PORT, ()=>console.log(
`AIR running
WS  : ws://localhost:${PORT}
GUI : http://localhost:${PORT}`
));
