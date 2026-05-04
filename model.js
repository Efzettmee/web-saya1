console.log("✦ WebApp Studio siap 🚀");

// ===========================
// CUSTOM CURSOR
// ===========================
const cursor = document.getElementById('cursor');

document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top  = e.clientY + 'px';
});

document.querySelectorAll('button, input, a, li, .bento-deco').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});

// ===========================
// BENTO ENTRANCE ANIMATION
// ===========================
const animateCards = () => {
  const cards = document.querySelectorAll('.bento-card, .bento-deco');
  cards.forEach((el, i) => {
    const delay = parseInt(el.dataset.delay || 0) * 100 + 300;
    setTimeout(() => el.classList.add('card-in'), delay);
  });
};
animateCards();

// ===========================
// TOAST
// ===========================
let toastTimer;

const showToast = (msg, type = 'ok') => {
  clearTimeout(toastTimer);
  const toast    = document.getElementById('toast');
  const icon     = document.getElementById('toastIcon');
  const textEl   = document.getElementById('toastText');

  icon.textContent  = type === 'ok' ? '✓' : '✕';
  textEl.textContent = msg;
  toast.style.background = type === 'ok' ? '#141210' : '#dc2626';

  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
};

// ===========================
// NAMA
// ===========================
function tampilkanNama() {
  const val  = document.getElementById('namaInput').value.trim();
  const hasil = document.getElementById('hasilNama');

  if (!val) { showToast('Nama tidak boleh kosong!', 'err'); return; }

  hasil.textContent = `Halo, ${val}! 👋`;
  hasil.classList.remove('show');
  void hasil.offsetWidth; // reflow
  hasil.classList.add('show');

  showToast(`Selamat datang, ${val}!`);
}

document.getElementById('namaInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') tampilkanNama();
});

// ===========================
// HOBI + LOCAL STORAGE
// ===========================
let daftarHobi = JSON.parse(localStorage.getItem('hobi_studio')) || [];

function simpanHobi() {
  localStorage.setItem('hobi_studio', JSON.stringify(daftarHobi));
  updateFooter();
}

function tambahHobi() {
  const input = document.getElementById('hobiInput');
  const hobi  = input.value.trim();

  if (!hobi) { showToast('Hobi tidak boleh kosong!', 'err'); return; }
  if (daftarHobi.includes(hobi)) { showToast('Hobi sudah ada!', 'err'); return; }

  daftarHobi.push(hobi);
  simpanHobi();
  renderHobi();
  input.value = '';
  showToast(`"${hobi}" ditambahkan!`);
}

function hapusHobiIndex(index) {
  const nama = daftarHobi[index];
  const list = document.getElementById('listHobi');
  const item = list.children[index];

  if (item) {
    item.style.transition = 'all 0.3s ease';
    item.style.opacity    = '0';
    item.style.transform  = 'translateX(30px)';
    setTimeout(() => {
      daftarHobi.splice(index, 1);
      simpanHobi();
      renderHobi();
    }, 280);
  }

  showToast(`"${nama}" dihapus`, 'err');
}

function hapusSemua() {
  if (!daftarHobi.length) return;
  daftarHobi = [];
  simpanHobi();
  renderHobi();
  showToast('Semua hobi dihapus', 'err');
}

function renderHobi() {
  const list = document.getElementById('listHobi');
  list.innerHTML = '';

  daftarHobi.forEach((item, i) => {
    const li  = document.createElement('li');
    li.className = 'hobi-item';
    li.style.animationDelay = (i * 0.05) + 's';

    li.innerHTML = `
      <span class="hobi-text">${item}</span>
      <button class="hobi-del" onclick="hapusHobiIndex(${i})" title="Hapus">✕</button>
    `;

    list.appendChild(li);
  });
}

document.getElementById('hobiInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') tambahHobi();
});

// ===========================
// FOOTER COUNTER
// ===========================
function updateFooter() {
  const n = daftarHobi.length;
  document.getElementById('footerCount').textContent =
    n === 0 ? 'Belum ada hobi' : `${n} hobi tercatat`;
}

// ===========================
// API USER
// ===========================
let semuaUser = [];

async function ambilData() {
  const loading  = document.getElementById('loading');
  const errorEl  = document.getElementById('error');
  const list     = document.getElementById('dataUser');

  loading.style.display = 'flex';
  errorEl.innerHTML     = '';
  list.innerHTML        = '';

  try {
    const res  = await fetch('https://dummyjson.com/users?limit=30');
    if (!res.ok) throw new Error('Gagal mengambil data!');
    const data = await res.json();

    loading.style.display = 'none';
    semuaUser = data.users;
    renderUser(semuaUser);

  } catch (err) {
    loading.style.display = 'none';
    errorEl.innerHTML = '❌ ' + err.message;
  }
}

function renderUser(users) {
  const list     = document.getElementById('dataUser');
  const notFound = document.getElementById('notFound');

  list.innerHTML     = '';
  notFound.innerHTML = '';

  if (!users.length) {
    notFound.innerHTML = 'Tidak ada user ditemukan.';
    return;
  }

  users.slice(0, 20).forEach((u, i) => {
    const li       = document.createElement('li');
    li.className   = 'user-item';
    li.style.animationDelay = (i * 0.03) + 's';

    const initials = (u.firstName[0] + u.lastName[0]).toUpperCase();
    const dept     = u.company?.department || u.role || '';

    li.innerHTML = `
      <div class="user-avatar">${initials}</div>
      <span class="user-name">${u.firstName} ${u.lastName}</span>
      ${dept ? `<span class="user-dept">${dept}</span>` : ''}
      <span class="arr">›</span>
    `;

    li.onclick = () => showToast(`${u.firstName} — ${u.email}`);
    list.appendChild(li);
  });
}

function cariUser() {
  const kw = document.getElementById('searchInput').value.toLowerCase();
  const hasil = semuaUser.filter(u =>
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(kw)
  );
  renderUser(hasil);
}

document.getElementById('searchInput').addEventListener('keyup', cariUser);

// ===========================
// INIT
// ===========================
renderHobi();
updateFooter();
ambilData();
