// ---------- 1. IPv4 Validator ----------
function setIP(ip) {
  document.getElementById('ipInput').value = ip;
  checkIP();
}

function checkIP() {
  const raw = document.getElementById('ipInput').value.trim();
  const box = document.getElementById('ipResult');
  const parts = raw.split('.');

  const isValid =
    parts.length === 4 &&
    parts.every(p => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255 && String(Number(p)) === p);

  if (!isValid) {
    box.innerHTML = `<span class="status-err">✕ รูปแบบ IPv4 ไม่ถูกต้อง</span><br><small style="color:var(--muted)">ต้องประกอบด้วยตัวเลข 0–255 จำนวน 4 ชุด คั่นด้วยจุด</small>`;
    return;
  }

  const [a, b, c, d] = parts.map(Number);

  // Determine Class
  let ipClass = 'Class E (Research)';
  if (raw === '0.0.0.0') ipClass = 'Unspecified / Default Route';
  else if (raw === '255.255.255.255') ipClass = 'Limited Broadcast';
  else if (a >= 1 && a <= 126) ipClass = 'Class A';
  else if (a === 127) ipClass = 'Loopback (Reserved)';
  else if (a >= 128 && a <= 191) ipClass = 'Class B';
  else if (a >= 192 && a <= 223) ipClass = 'Class C';
  else if (a >= 224 && a <= 239) ipClass = 'Class D (Multicast)';
  else if (a === 0) ipClass = 'Reserved (Current Network)';

  // Determine Type
  let ipType = 'Public IP';
  if (raw === '0.0.0.0') {
    ipType = 'Unspecified Address';
  } else if (raw === '255.255.255.255') {
    ipType = 'Broadcast Address';
  } else if (
    a === 10 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  ) {
    ipType = 'Private IP';
  } else if (a === 127) {
    ipType = 'Loopback Address';
  } else if (a === 169 && b === 254) {
    ipType = 'Link-Local (APIPA)';
  } else if (a >= 224 && a <= 239) {
    ipType = 'Multicast Address';
  } else if (a >= 240 || a === 0) {
    ipType = 'Reserved Address';
  }

  const binary = [a, b, c, d].map(p => Number(p).toString(2).padStart(8, '0')).join('.');

  box.innerHTML = `
    <div class="status-ok">✓ IPv4 ถูกต้อง: <span class="mono">${raw}</span></div>
    <div style="margin-top:8px;">
      <strong>Class:</strong> ${ipClass}<br>
      <strong>ประเภท:</strong> ${ipType}<br>
      <strong>ฐานสอง (Binary):</strong> <code class="mono" style="color:var(--accent); font-size:0.85rem;">${binary}</code>
    </div>
  `;
}

// ---------- 2. CIDR Calculator ----------
function setCIDR(val) {
  document.getElementById('cidrSlider').value = val;
  calcCIDR();
}

function intToIP(num) {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255
  ].join('.');
}

function calcCIDR() {
  const prefix = Number(document.getElementById('cidrSlider').value);
  document.getElementById('cidrDisplay').textContent = '/' + prefix;

  const maskInt = prefix === 0 ? 0 : prefix === 32 ? 0xffffffff : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const totalIPs = Math.pow(2, 32 - prefix);
  const usableHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalIPs - 2);

  document.getElementById('cidrResult').innerHTML = `
    <strong>Subnet Mask:</strong> <code class="mono" style="color:var(--accent)">${intToIP(maskInt)}</code><br>
    <strong>Wildcard Mask:</strong> <code class="mono">${intToIP(wildcardInt)}</code><br>
    <strong>จำนวน IP ทั้งหมด:</strong> <span class="mono">${totalIPs.toLocaleString()}</span><br>
    <strong>จำนวน Host ที่ใช้งานได้จริง:</strong> <span class="mono" style="color:var(--success)">${usableHosts.toLocaleString()}</span>
  `;
}

// ---------- 3. Mini Quiz ----------
const quizData = [
  {
    q: '1. หมายเลข IPv4 มีขนาดทั้งหมดกี่บิต?',
    options: ['16 บิต', '32 บิต', '64 บิต', '128 บิต'],
    answer: 1,
    explain: 'IPv4 มีขนาด 32 บิต (4 Octets × 8 บิต) ส่วน IPv6 มีขนาด 128 บิต'
  },
  {
    q: '2. ข้อใดคือ Private IP Address?',
    options: ['8.8.8.8', '1.1.1.1', '192.168.1.50', '172.32.0.1'],
    answer: 2,
    explain: '192.168.0.0 – 192.168.255.255 เป็นช่วง Private IP ที่ใช้ในเครือข่ายภายใน'
  },
  {
    q: '3. หมายเลข 127.0.0.1 ใช้สำหรับอะไร?',
    options: ['DNS Server', 'Loopback (localhost)', 'Broadcast', 'Multicast'],
    answer: 1,
    explain: '127.0.0.1 คือ Loopback Address ที่ชี้กลับมายังเครื่องตัวเอง'
  }
];

function renderQuiz() {
  const container = document.getElementById('quizContainer');
  container.innerHTML = quizData.map((item, qi) => `
    <div class="quiz-item" id="quiz-item-${qi}">
      <strong>${item.q}</strong>
      <div class="quiz-options">
        ${item.options.map((opt, oi) => `
          <button type="button" class="quiz-btn" onclick="answerQuiz(${qi}, ${oi}, this)">${opt}</button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="feedback-${qi}"></div>
    </div>
  `).join('');
}

function answerQuiz(qi, oi, btn) {
  const item = quizData[qi];
  const buttons = document.querySelectorAll(`#quiz-item-${qi} .quiz-btn`);
  buttons.forEach(b => (b.disabled = true));

  const feedback = document.getElementById(`feedback-${qi}`);
  if (oi === item.answer) {
    btn.classList.add('correct');
    feedback.innerHTML = `<span class="status-ok">ถูกต้อง!</span> ${item.explain}`;
  } else {
    btn.classList.add('wrong');
    buttons[item.answer].classList.add('correct');
    feedback.innerHTML = `<span class="status-err">ยังไม่ถูกต้อง</span> — ${item.explain}`;
  }
}

// Keyboard support for IP input
document.getElementById('ipInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') checkIP();
});

// Initialize
checkIP();
calcCIDR();
renderQuiz();
