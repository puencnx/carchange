// MotoRent — core script
const bikes = [
  { id:1, name:'Honda Super Cub 110', brand:'Honda', cc:110, trans:'auto', pricePerDay:180, img:'images/honda_cub.svg',
    tags:['ประหยัดน้ำมัน','เหมาะในเมือง'], loc:'สนามบินดอนเมือง' },
  { id:2, name:'Yamaha NMAX 155', brand:'Yamaha', cc:150, trans:'auto', pricePerDay:350, img:'images/yamaha_nmax.svg',
    tags:['นั่งสบาย','กล่องเก็บของ'], loc:'BTS อโศก' },
  { id:3, name:'Kawasaki Z400', brand:'Kawasaki', cc:400, trans:'manual', pricePerDay:900, img:'images/kawasaki_z400.svg',
    tags:['สปอร์ต','ทัวร์ริ่ง'], loc:'เชียงใหม่ นิมมาน' },
  { id:4, name:'Honda PCX 160', brand:'Honda', cc:150, trans:'auto', pricePerDay:420, img:'images/honda_pcx.svg',
    tags:['กว้างขวาง','ประหยัด'], loc:'สนามบินสุวรรณภูมิ' }
];

const listEl = document.getElementById('list');
const startEl = document.getElementById('start');
const endEl   = document.getElementById('end');

// Init default date values
(function initDates(){
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const start = new Date(now.getTime() + 24*60*60*1000);
  const end   = new Date(start.getTime() + 24*60*60*1000);
  startEl.min = now.toISOString().slice(0,16);
  endEl.min   = start.toISOString().slice(0,16);
  startEl.value = start.toISOString().slice(0,16);
  endEl.value   = end.toISOString().slice(0,16);
})();

startEl.addEventListener('change', ()=>{
  const s = new Date(startEl.value);
  const minEnd = new Date(+s + 24*60*60*1000);
  minEnd.setMinutes(minEnd.getMinutes() - minEnd.getTimezoneOffset());
  endEl.min = minEnd.toISOString().slice(0,16);
  if (new Date(endEl.value) <= s) endEl.value = endEl.min;
});

function rentalDays(){
  const s = new Date(startEl.value), e = new Date(endEl.value);
  const diff = Math.ceil((e - s) / (24*60*60*1000));
  return Math.max(diff, 1);
}

function renderList(){
  const budget = +document.getElementById('budget').value;
  const engine = document.getElementById('engine').value;
  const wantAuto = document.getElementById('auto').checked;
  const wantManual = document.getElementById('manual').checked;
  const includeInsurance = document.getElementById('insurance').checked;

  listEl.innerHTML = '';
  const days = rentalDays();
  const matches = bikes.filter(b=>{
    if (engine!=='any' && +engine !== b.cc) return false;
    if (!wantManual && b.trans==='manual') return false;
    if (!wantAuto && b.trans==='auto') return false;
    let total = b.pricePerDay * days + (includeInsurance? 50*days : 0);
    return b.pricePerDay <= budget;
  });

  matches.forEach(b=>{
    const total = b.pricePerDay * days + (includeInsurance? 50*days : 0);
    const el = document.createElement('article');
    el.className = 'item';
    el.innerHTML = `
      <img src="${b.img}" alt="${b.name}">
      <div class="info">
        <div class="spread">
          <div>
            <div style="font-weight:700">${b.name}</div>
            <div class="muted">${b.brand} • ${b.cc}cc • เกียร์${b.trans==='auto'?'ออโต้':'ธรรมดา'} • ${b.loc}</div>
          </div>
          <div class="price"><b>฿${b.pricePerDay.toLocaleString()}</b><span>/วัน</span></div>
        </div>
        <div class="row">
          ${b.tags.map(t=>`<span class="pill">${t}</span>`).join('')}
        </div>
        <div class="total">ราคารวมโดยประมาณ ฿${total.toLocaleString()} / ${days} วัน</div>
      </div>
      <div class="cta">
        <button onclick="openDetail(${b.id})">ดูรายละเอียด & จอง</button>
        <button class="primary" onclick="openChatPrefill('${b.name}')">แชทผู้ขาย</button>
      </div>
    `;
    listEl.appendChild(el);
  });

  if (!matches.length){
     listEl.innerHTML = '<div class="muted">ไม่พบรถตามเงื่อนไข ลองขยายงบหรือเปลี่ยนวันที่</div>';
  }
}
renderList();

// Chat (local, demo)
const chatBody = document.getElementById('chatBody');
const chatKey = 'motorent_chat';
function loadChat(){
  const arr = JSON.parse(localStorage.getItem(chatKey) || '[]');
  chatBody.innerHTML = '';
  arr.forEach(addMsgEl);
  chatBody.scrollTop = chatBody.scrollHeight;
}
function addMsgEl(m){
  const el = document.createElement('div');
  el.className = 'msg ' + (m.me?'me':'them');
  el.textContent = m.text + '  ·  ' + new Date(m.ts).toLocaleTimeString();
  chatBody.appendChild(el);
}
function sendMsg(){
  const inp = document.getElementById('chatText');
  const text = inp.value.trim();
  if(!text) return;
  const arr = JSON.parse(localStorage.getItem(chatKey) || '[]');
  const mine = { me:true, text, ts:Date.now() };
  arr.push(mine);
  localStorage.setItem(chatKey, JSON.stringify(arr));
  addMsgEl(mine);
  inp.value='';
  chatBody.scrollTop = chatBody.scrollHeight;
  // demo auto-reply
  setTimeout(()=>{
    const reply = { me:false, text:'รับทราบครับ รถคันนี้ว่างตามวันที่เลือก ต้องการให้ส่งรถให้ที่จุดรับไหม?', ts:Date.now() };
    const arr2 = JSON.parse(localStorage.getItem(chatKey) || '[]');
    arr2.push(reply); localStorage.setItem(chatKey, JSON.stringify(arr2));
    addMsgEl(reply); chatBody.scrollTop = chatBody.scrollHeight;
  }, 700);
}
function toggleChat(){
  const body = document.querySelector('.chat__body');
  const input = document.querySelector('.chat__input');
  const ext = document.querySelector('.chat__ext');
  const hidden = body.style.display==='none';
  body.style.display = hidden? 'flex':'none';
  input.style.display = hidden? 'flex':'none';
  ext.style.display = hidden? 'flex':'none';
}
function openExternal(type){
  if(type==='line'){
    alert('ในโปรดักชัน: เปิดลิงก์ LINE OA ของผู้ขาย');
  } else if(type==='messenger'){
    alert('ในโปรดักชัน: เปิด Facebook Messenger ของผู้ขาย');
  }
}
function openChatPrefill(model){
  document.getElementById('chatText').value = `สนใจ ${model} ยังว่างในช่วงที่เลือกไหมครับ/คะ`;
  document.getElementById('chatText').focus();
}
loadChat();

// Detail + pricing + notifications
let currentBike = null;
function openDetail(id){
  currentBike = bikes.find(x=>x.id===id);
  const includeInsurance = document.getElementById('insurance').checked;
  const wantDelivery = document.getElementById('delivery').checked;
  const days = rentalDays();
  const base = currentBike.pricePerDay * days;
  const ins = includeInsurance ? 50*days : 0;
  const delivery = wantDelivery ? 100 : 0;
  const fee = Math.round(base * 0.05);
  const total = base + ins + delivery + fee;

  document.getElementById('dImg').src = currentBike.img;
  document.getElementById('dTitle').textContent = currentBike.name;
  document.getElementById('dBrand').textContent = currentBike.brand + ' • ' + currentBike.cc + 'cc';
  document.getElementById('dLoc').textContent = currentBike.loc;
  document.getElementById('dBadges').innerHTML = currentBike.tags.map(t=>`<span class="pill">${t}</span>`).join('');
  document.getElementById('dPrice').innerHTML = `
    <div>ค่าเช่า (${days} วัน): ฿${base.toLocaleString()}</div>
    ${includeInsurance? `<div>ประกัน: ฿${ins.toLocaleString()}</div>`: ''}
    ${wantDelivery? `<div>ค่าส่งรถ: ฿${delivery.toLocaleString()}</div>`: ''}
    <div>ค่าธรรมเนียม (5%): ฿${fee.toLocaleString()}</div>
    <hr>
    <div class="spread" style="font-weight:700;">
      <span>ราคารวม</span><span>฿${total.toLocaleString()}</span>
    </div>
  `;
  document.getElementById('detail').style.display = 'flex';
}
function closeDetail(){ document.getElementById('detail').style.display='none'; }

// .ics generator
function makeICS(type){
  if(!currentBike){ alert('โปรดเลือกคันก่อน'); return; }
  const s = new Date(startEl.value);
  const e = new Date(endEl.value);
  const leadMin = +document.getElementById('alertLead').value;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Bangkok';
  let title, begin, endt;
  if(type==='pickup'){ title = `รับรถ: ${currentBike.name}`; begin = s; endt = new Date(+s + 30*60*1000); }
  else { title = `คืนรถ: ${currentBike.name}`; begin = e; endt = new Date(+e + 30*60*1000); }

  function fmtICS(d){ return d.toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z'; }
  const alarm = `BEGIN:VALARM
TRIGGER:-PT${leadMin}M
ACTION:DISPLAY
DESCRIPTION:${title}
END:VALARM`;

  const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MotoRent//Motorcycle Rental//TH
CALSCALE:GREGORIAN
BEGIN:VEVENT
UID:${Date.now()}@motorent
DTSTAMP:${fmtICS(new Date())}
DTSTART:${fmtICS(begin)}
DTEND:${fmtICS(endt)}
SUMMARY:${title}
DESCRIPTION:สถานที่: ${currentBike.loc}\nโปรดพกใบขับขี่
LOCATION:${currentBike.loc}
TZID:${tz}
${alarm}
END:VEVENT
END:VCALENDAR`.replace(/\n/g, '\n').replace(/\r?\n/g, '\r\n');

  const blob = new Blob([ics], {type:'text/calendar;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${type==='pickup'?'pickup':'return'}-${currentBike.id}.ics`;
  a.click(); URL.revokeObjectURL(url);
}

// Browser notifications demo
async function askBrowserNotif(){
  if(!('Notification' in window)) { alert('เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน'); return; }
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted'){ alert('อนุญาตไม่สำเร็จ'); return; }
  const when = new Date(startEl.value).getTime() - 15*60*1000;
  const delay = Math.max(1000, when - Date.now());
  setTimeout(()=> new Notification('เตือนรับรถ', { body:'ใกล้ถึงเวลารับรถแล้ว!', tag:'pickup' }), delay);
  alert('ตั้งแจ้งเตือนเบราว์เซอร์สำหรับการรับรถแล้ว (เดโม่)');
}
