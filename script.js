'use strict';

// ── STATE ─────────────────────────────────────────
let currentPage   = 'loginPage';
let currentUser   = null;
let lbIndex       = 0;
let lbItems       = [];
let chatMessages  = JSON.parse(localStorage.getItem('savedMessages')) || []; // تحميل الرسائل من الذاكرة
let settingsOpen  = false;
let emojiOpen     = false;
let typingTimeout = null;

// ── NAVIGATION ────────────────────────────────────
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const next = document.getElementById(id);
  if (next) { next.classList.add('active'); currentPage = id; }
}

function goToHome() {
  const u = document.getElementById('usernameInput').value.trim();
  const p = document.getElementById('passwordInput').value.trim();
  if (!u || !p) {
    shakeCard();
    return;
  }
  sessionStorage.setItem('mlUser', u);
  showPage('homePage');
  initPetals();
}

function shakeCard() {
  const card = document.querySelector('.login-card');
  card.style.animation = 'none';
  card.offsetHeight; // trigger reflow
  card.style.animation = 'shake 0.4s ease';
}

function goToGallery() {
  showPage('galleryPage');
  buildLightboxList();
}

function goToMessage() {
  showPage('messagePage');
  setTimeout(startTypingAnimation, 300);
}

function goToChat() {

  showPage('chatPage');

  const picker = document.getElementById('userPicker');

  picker.classList.add('open');

  renderMessages(chatMessages);
} 

function goBack(pageId) {
  showPage(pageId);
}

// ── PETALS (القلوب المتساقطة) ──────────────────────
function initPetals() {
  const container = document.getElementById('petalsContainer');
  if(container.children.length > 0) return; 
  const symbols   = ['💗','🌸','✨','🌹','💕','🌺','💖'];
  for (let i = 0; i < 22; i++) {
    const el = document.createElement('div');
    el.className = 'petal';
    el.textContent = symbols[i % symbols.length];
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      animation-duration: ${6 + Math.random() * 8}s;
      animation-delay: ${Math.random() * 8}s;
      font-size: ${10 + Math.random() * 12}px;
    `;
    container.appendChild(el);
  }
}

// ── GALLERY LOGIC ─────────────────────────────────
// ── GALLERY LOGIC ─────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {

  const galleryGrid = document.getElementById('galleryGrid');

  if (!galleryGrid) return;

  galleryGrid.innerHTML = '';

  for (let i = 1; i <= 165; i++) {

    const item = document.createElement('div');
    item.className = 'gitem';

item.innerHTML = `
  <img src="images/${i}.jpg"
       alt="صورة ${i}"
       loading="lazy"
       onerror="this.parentElement.remove()">

  <div class="gitem-overlay">
    <i class="fa-solid fa-expand"></i>
  </div>
`;

    item.dataset.caption = `لحظة حلوة رقم ${i} 💗`;

item.addEventListener('click', () => {
  const currentIndex =
    Array.from(document.querySelectorAll('#galleryGrid .gitem'))
      .indexOf(item);

  openLightbox(currentIndex);
});

    galleryGrid.appendChild(item);
  }

  buildLightboxList();
});

function buildLightboxList() {

  lbItems = Array.from(
    document.querySelectorAll('#galleryGrid .gitem img')
  ).map((img, index) => ({
    src: img.src,
    caption: img.parentElement.dataset.caption || '',
    index: index
  }));
}

window.openLightbox = function(idx) {

  buildLightboxList();

  lbIndex = idx;

  renderLightbox();

  document
    .getElementById('lightboxOverlay')
    .classList.add('open');

  document.body.style.overflow = 'hidden';
}

window.renderLightbox = function() {

  if (!lbItems.length) return;

  const item = lbItems[lbIndex];

  document.getElementById('lbImg').src = item.src;

  document.getElementById('lbCaption').textContent =
    item.caption;
}

window.lbNext = function() {

  lbIndex++;

  if (lbIndex >= lbItems.length) {
    lbIndex = 0;
  }

  renderLightbox();
}

window.lbPrev = function() {

  lbIndex--;

  if (lbIndex < 0) {
    lbIndex = lbItems.length - 1;
  }

  renderLightbox();
}

window.closeLightbox = function(e) {

  if (e) {
    e.stopPropagation();
  }

  document
    .getElementById('lightboxOverlay')
    .classList.remove('open');

  document.body.style.overflow = '';
}

window.goToGallery = goToGallery;
window.goToMessage = goToMessage;
window.goToChat = goToChat;
window.goToHome = goToHome;
window.goBack = goBack;
window.sendMsg = sendMsg;
window.pickUser = pickUser;
window.clearAllMsgs = clearAllMsgs;
window.handleChatKey = handleChatKey;
window.autoResize = autoResize;

function renderLightbox() {

  if (!lbItems.length) return;

  const item = lbItems[lbIndex];

  document.getElementById('lbImg').src = item.src;

  document.getElementById('lbCaption').textContent =
    item.caption;
}

function lbNext() {

  lbIndex++;

  if (lbIndex >= lbItems.length) {
    lbIndex = 0;
  }

  renderLightbox();
}

function lbPrev() {

  lbIndex--;

  if (lbIndex < 0) {
    lbIndex = lbItems.length - 1;
  }

  renderLightbox();
}
// ── CHAT LOGIC (المعدل للحفظ الدائم) ───────────────
function pickUser(name) {

  currentUser = name;

  document
    .getElementById('userPicker')
    .classList.remove('open');

  renderMessages(chatMessages);
}

function sendMsg() {
  const input = document.getElementById('chatInput');
  const text  = input.value.trim();
  if (!text || !currentUser) return;

  const newMsg = {
    id: Date.now().toString(),
    text: text,
    sender: currentUser,
    createdAt: new Date().toISOString()
  };

  chatMessages.push(newMsg);
  // حفظ في ذاكرة المتصفح
  localStorage.setItem('savedMessages', JSON.stringify(chatMessages));
  
  renderMessages(chatMessages);
  input.value = '';
  autoResize(input);
}

function renderMessages(msgs) {
  const container = document.getElementById('chatMessages');
  const empty = document.getElementById('emptyChat');
  if (!container) return;

  if (msgs.length === 0) {
    container.innerHTML = '';
    if (empty) {
        container.appendChild(empty);
        empty.style.display = 'flex';
    }
    return;
  }
  if (empty) empty.style.display = 'none';

  container.innerHTML = '';
  msgs.forEach(msg => {
    const isMe = msg.sender === currentUser;
    const time = new Date(msg.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

    const wrap = document.createElement('div');
    wrap.className = `bubble-wrap ${isMe ? 'me' : 'them'}`;

    wrap.innerHTML = `
      <div class="bubble">${msg.text}</div>
      <div class="bubble-time">${msg.sender} · ${time}</div>
    `;
    container.appendChild(wrap);
  });
  container.scrollTop = container.scrollHeight;
}

function clearAllMsgs() {
  if(confirm("هل تريد حذف كل الرسائل؟")) {
    chatMessages = [];
    localStorage.removeItem('savedMessages');
    renderMessages([]);
    toggleSettings();
  }
}

// ── HELPERS ───────────────────────────────────────
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function handleChatKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMsg();
  }
}

window.toggleEmoji = function() {
    const p = document.getElementById('emojiPanel');
    emojiOpen = !emojiOpen;
    p.classList.toggle('open', emojiOpen);
};

window.toggleSettings = function() {
    const p = document.getElementById('chatSettings');
    settingsOpen = !settingsOpen;
    p.classList.toggle('open', settingsOpen);
};

// تشغيل الأنيميشن في صفحة الرسالة
function startTypingAnimation() {
    const el = document.getElementById('typedPara');
    if (!el || el.dataset.done) return;

    const text = el.textContent.trim();

    el.textContent = '';
    el.style.whiteSpace = 'pre-wrap';

    let i = 0;

    function type() {
        if (i < text.length) {
            el.textContent += text.charAt(i);
            i++;
            setTimeout(type, 35);
        } else {
            el.dataset.done = "true";
        }
    }

    type();
}
function closeLightbox(e) {

  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }

  const overlay = document.getElementById('lightboxOverlay');

  overlay.classList.remove('open');

  document.body.style.overflow = 'auto';
}