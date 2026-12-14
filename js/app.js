/* =========================================================
   Servis Ulang – Logika aplikasi
   ========================================================= */

// ---------- Helper ----------
const $ = (sel) => document.querySelector(sel);
const rupiah = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
const STORAGE_ORDERS = "servisulang_orders";
const STORAGE_MITRA = "servisulang_mitra";

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage penuh / diblokir */ }
}

// Jarak dua titik (km) dengan rumus Haversine
function jarakKm(a, b) {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Ubah 08xxx / +62xxx menjadi format wa.me (62xxx)
function nomorWA(n) {
  const d = String(n).replace(/\D/g, "");
  return d.startsWith("0") ? "62" + d.slice(1) : d;
}

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.hidden = true), 3000);
}

// ---------- State ----------
let userLoc = { ...DEFAULT_LOCATION };
let allTukang = [...TUKANG, ...load(STORAGE_MITRA)];
let lastSearch = null; // { kategori, kerusakan }
let map, markerLayer, userMarker;

// ---------- Navbar mobile ----------
$("#navToggle").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
document.querySelectorAll("#navLinks a").forEach((a) =>
  a.addEventListener("click", () => $("#navLinks").classList.remove("open"))
);

// ---------- Isi dropdown kategori ----------
function fillCategorySelect(sel) {
  sel.innerHTML = Object.entries(CATEGORIES)
    .map(([k, c]) => `<option value="${k}">${c.ikon} ${c.nama}</option>`)
    .join("");
}
fillCategorySelect($("#categorySelect"));
fillCategorySelect($("#calcCategory"));
fillCategorySelect($("#bItem"));

function fillDamage() {
  const c = CATEGORIES[$("#categorySelect").value];
  $("#damageSelect").innerHTML = Object.keys(c.kerusakan)
    .map((d) => `<option>${d}</option>`).join("");
}
$("#categorySelect").addEventListener("change", fillDamage);
fillDamage();

// ---------- Statistik hero ----------
function updateStats() {
  $("#statTukang").textContent = allTukang.length;
  $("#statKategori").textContent = Object.keys(CATEGORIES).length;
  const kg = load(STORAGE_ORDERS).reduce((s, o) => s + (CATEGORIES[o.kategori]?.berat || 0), 0);
  $("#statSampah").textContent = kg.toFixed(1).replace(".", ",") + " kg";
  $("#orderBadge").textContent = load(STORAGE_ORDERS).length;
}

// ---------- Upload foto ----------
$("#photoInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    $("#photoPreview").src = reader.result;
    $("#photoPreview").hidden = false;
    $("#uploadEmpty").hidden = true;
    guessCategoryFromName(file.name);
  };
  reader.readAsDataURL(file);
});

// Saran kategori sederhana dari nama file (mis. "kipas-rusak.jpg")
function guessCategoryFromName(name) {
  const n = name.toLowerCase();
  const kata = { sepatu: ["sepatu", "shoe", "sneaker", "sandal"], tas: ["tas", "bag", "ransel", "koper"],
    kipas: ["kipas", "fan"], jam: ["jam", "watch", "clock"], radio: ["radio", "tape"],
    elektronik: ["setrika", "rice", "cooker", "blender", "magic"] };
  for (const [k, list] of Object.entries(kata)) {
    if (list.some((w) => n.includes(w))) {
      $("#categorySelect").value = k;
      fillDamage();
      toast(`Foto terdeteksi sebagai ${CATEGORIES[k].nama}. Ubah jika kurang tepat.`);
      return;
    }
  }
  toast("Foto diunggah. Pilih jenis barang dan kerusakannya.");
}

// ---------- Lokasi pengguna ----------
$("#locBtn").addEventListener("click", () => {
  if (!navigator.geolocation) return toast("Browser tidak mendukung lokasi.");
  $("#locText").textContent = "📍 Mencari lokasi...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: "Lokasi kamu saat ini" };
      $("#locText").textContent = "📍 " + userLoc.label;
      updateUserMarker();
      if (lastSearch) renderResults();
    },
    () => {
      $("#locText").textContent = "📍 " + DEFAULT_LOCATION.label;
      toast("Izin lokasi ditolak, memakai lokasi default.");
    },
    { timeout: 8000 }
  );
});

// ---------- Pencarian tukang ----------
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  lastSearch = { kategori: $("#categorySelect").value, kerusakan: $("#damageSelect").value };
  renderResults();
  $("#resultArea").hidden = false;
  $("#resultArea").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#sortSelect").addEventListener("change", () => lastSearch && renderResults());

function biayaTukang(t, kategori, kerusakan) {
  const [min, max] = CATEGORIES[kategori].kerusakan[kerusakan];
  return [min * t.harga, max * t.harga].map((v) => Math.round(v / 1000) * 1000);
}

function renderResults() {
  const { kategori, kerusakan } = lastSearch;
  const cat = CATEGORIES[kategori];
  const [min, max] = cat.kerusakan[kerusakan];
  const avg = (min + max) / 2;

  $("#estimateBox").innerHTML = `
    <div class="est-main">
      <div class="est-icon">${cat.ikon}</div>
      <div>
        <small class="muted">Perkiraan biaya untuk</small>
        <h3>${cat.nama} – ${kerusakan}</h3>
        <p class="est-price">${rupiah(min)} – ${rupiah(max)}</p>
      </div>
    </div>
    <div class="est-side">
      <p>Beli baru ± <b>${rupiah(cat.hargaBaru)}</b></p>
      <p class="good">Hemat sekitar <b>${rupiah(cat.hargaBaru - avg)}</b> jika diperbaiki</p>
      <button class="btn btn-ghost btn-sm" id="toCalc">Hitung detail →</button>
    </div>`;
  $("#toCalc").onclick = () => {
    setCalcCategory(kategori, avg);
    $("#hitung").scrollIntoView({ behavior: "smooth" });
  };

  let list = allTukang
    .filter((t) => t.keahlian.includes(kategori))
    .map((t) => ({ ...t, jarak: jarakKm(userLoc, t), biaya: biayaTukang(t, kategori, kerusakan) }));

  const sort = $("#sortSelect").value;
  list.sort((a, b) =>
    sort === "rating" ? b.rating - a.rating : sort === "harga" ? a.biaya[0] - b.biaya[0] : a.jarak - b.jarak
  );

  $("#resultTitle").textContent = `${list.length} tukang bisa memperbaiki ${cat.nama.toLowerCase()}`;
  $("#tukangList").innerHTML = list.length
    ? list.map((t, i) => tukangCard(t, i === 0 && sort === "jarak")).join("")
    : `<p class="muted">Belum ada tukang untuk kategori ini.</p>`;
}

function tukangCard(t, terdekat) {
  return `
    <article class="card tukang">
      ${terdekat ? '<span class="tag tag-green">Terdekat</span>' : ""}
      ${t.keliling ? '<span class="tag tag-orange">Keliling</span>' : ""}
      <h4>${escapeHtml(t.nama)}</h4>
      <p class="muted small">📍 ${escapeHtml(t.area)} · ${t.jarak.toFixed(1).replace(".", ",")} km</p>
      <p class="small">⭐ ${t.rating} <span class="muted">(${t.ulasan} ulasan)</span> · 🕒 ${t.buka}</p>
      <div class="skills">${t.keahlian.map((k) => `<span>${CATEGORIES[k].ikon} ${CATEGORIES[k].nama.split(" (")[0]}</span>`).join("")}</div>
      <div class="tukang-foot">
        <div><small class="muted">Perkiraan</small><b>${rupiah(t.biaya[0])} – ${rupiah(t.biaya[1])}</b></div>
        <button class="btn btn-primary btn-sm" onclick="openBooking(${t.id})">Pesan</button>
      </div>
    </article>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------- Peta (Leaflet + OpenStreetMap) ----------
let mapFilter = "semua";

function initMap() {
  if (typeof L === "undefined") {
    $("#map").innerHTML = '<p class="muted pad">Peta gagal dimuat. Periksa koneksi internet.</p>';
    return;
  }
  map = L.map("map", { scrollWheelZoom: false }).setView([userLoc.lat, userLoc.lng], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  updateUserMarker();
  renderMarkers();

  const chips = [["semua", "🗺️ Semua"], ...Object.entries(CATEGORIES).map(([k, c]) => [k, `${c.ikon} ${c.nama.split(" (")[0]}`])];
  $("#mapFilter").innerHTML = chips
    .map(([k, label]) => `<button class="chip ${k === "semua" ? "active" : ""}" data-k="${k}">${label}</button>`)
    .join("");
  $("#mapFilter").addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    mapFilter = btn.dataset.k;
    renderMarkers();
  });
}

function pinIcon(keliling) {
  return L.divIcon({
    className: "",
    html: `<div class="pin ${keliling ? "pin-orange" : ""}">🔧</div>`,
    iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -30],
  });
}

function renderMarkers() {
  if (!markerLayer) return;
  markerLayer.clearLayers();
  allTukang
    .filter((t) => mapFilter === "semua" || t.keahlian.includes(mapFilter))
    .forEach((t) => {
      const j = jarakKm(userLoc, t).toFixed(1).replace(".", ",");
      L.marker([t.lat, t.lng], { icon: pinIcon(t.keliling) })
        .bindPopup(`<b>${escapeHtml(t.nama)}</b><br>${escapeHtml(t.area)}<br>⭐ ${t.rating} · ${j} km
          <br>${t.keahlian.map((k) => CATEGORIES[k].ikon).join(" ")}
          <br><button class="btn btn-primary btn-sm popup-btn" onclick="openBooking(${t.id})">Pesan</button>`)
        .addTo(markerLayer);
    });
}

function updateUserMarker() {
  if (!map) return;
  if (userMarker) userMarker.remove();
  userMarker = L.circleMarker([userLoc.lat, userLoc.lng], {
    radius: 9, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1,
  }).bindTooltip("Kamu di sini").addTo(map);
  map.setView([userLoc.lat, userLoc.lng], 12);
  renderMarkers();
}

// ---------- Hitung Perbandingan ----------
function setCalcCategory(k, repairCost) {
  const c = CATEGORIES[k];
  const ranges = Object.values(c.kerusakan);
  const avg = repairCost ?? ranges.reduce((s, [a, b]) => s + (a + b) / 2, 0) / ranges.length;
  $("#calcCategory").value = k;
  $("#calcRepair").value = Math.round(avg / 1000) * 1000;
  $("#calcNew").value = c.hargaBaru;
  $("#calcWeight").value = c.berat;
  $("#calcLife").value = c.umur;
  hitung();
}
$("#calcCategory").addEventListener("change", (e) => setCalcCategory(e.target.value));

$("#calcForm").addEventListener("submit", (e) => { e.preventDefault(); hitung(); });

function hitung() {
  const c = CATEGORIES[$("#calcCategory").value];
  const repair = +$("#calcRepair").value || 0;
  const baru = +$("#calcNew").value || 0;
  const berat = +$("#calcWeight").value || 0;
  const umur = +$("#calcLife").value || 0;

  const hemat = baru - repair;
  const persen = baru > 0 ? Math.round((hemat / baru) * 100) : 0;
  const co2 = berat * c.co2PerKg;
  const biayaPerTahun = umur > 0 ? repair / umur : 0;
  const pctRepair = baru > 0 ? Math.min(100, (repair / baru) * 100) : 0;
  const layak = hemat > 0;

  $("#calcResult").innerHTML = `
    <div class="verdict ${layak ? "good-bg" : "warn-bg"}">
      ${layak ? "✅ Lebih untung diperbaiki!" : "⚠️ Biaya perbaikan lebih mahal dari beli baru"}
    </div>
    <div class="bars">
      <div class="bar-row"><span>Perbaiki</span><div class="bar"><i style="width:${pctRepair}%"></i></div><b>${rupiah(repair)}</b></div>
      <div class="bar-row"><span>Beli baru</span><div class="bar"><i class="new" style="width:${baru > 0 ? 100 : 0}%"></i></div><b>${rupiah(baru)}</b></div>
    </div>
    <div class="metrics">
      <div class="metric"><small>Uang dihemat</small><b class="${layak ? "good" : "bad"}">${rupiah(hemat)}</b><span>${persen}% dari harga baru</span></div>
      <div class="metric"><small>${c.elektronik ? "Sampah elektronik" : "Sampah"} dicegah</small><b>${berat.toLocaleString("id-ID")} kg</b><span>${c.elektronik ? "tidak masuk TPA sebagai e-waste" : "tidak berakhir di TPA"}</span></div>
      <div class="metric"><small>Emisi CO₂ dihindari</small><b>± ${co2.toLocaleString("id-ID", { maximumFractionDigits: 1 })} kg</b><span>dari produksi barang baru</span></div>
      <div class="metric"><small>Biaya per tahun pakai</small><b>${rupiah(biayaPerTahun)}</b><span>untuk ${umur.toLocaleString("id-ID")} tahun tambahan</span></div>
    </div>
    <p class="muted small">Setara dengan ± ${Math.max(0, Math.round(co2 / 0.12)).toLocaleString("id-ID")} km perjalanan naik motor.</p>`;
}

// ---------- Pemesanan ----------
const modal = $("#bookingModal");
let bookingTukang = null;

window.openBooking = function (id) {
  bookingTukang = allTukang.find((t) => t.id === id);
  if (!bookingTukang) return;
  const t = bookingTukang;
  $("#bookingTitle").textContent = "Pesan Jasa – " + t.nama;
  $("#bookingInfo").innerHTML = `📍 ${escapeHtml(t.area)} · ⭐ ${t.rating} · 🕒 ${t.buka}`;
  // hanya tampilkan barang yang bisa ditangani tukang ini
  $("#bItem").innerHTML = t.keahlian.map((k) => `<option value="${k}">${CATEGORIES[k].ikon} ${CATEGORIES[k].nama}</option>`).join("");
  if (lastSearch && t.keahlian.includes(lastSearch.kategori)) {
    $("#bItem").value = lastSearch.kategori;
    $("#bNote").value = lastSearch.kerusakan;
  } else {
    $("#bNote").value = "";
  }
  $("#pickupOpt").style.display = t.keliling ? "" : "none";
  document.querySelector('input[name="bMethod"][value="Antar sendiri"]').checked = true;
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $("#bDate").min = today.toISOString().slice(0, 10);
  $("#bDate").value = $("#bDate").min;
  modal.hidden = false;
  if (map) map.closePopup();
};

function closeModal() { modal.hidden = true; }
$("#modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

$("#bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = bookingTukang;
  const kategori = $("#bItem").value;
  const kerusakan = lastSearch && lastSearch.kategori === kategori ? lastSearch.kerusakan : Object.keys(CATEGORIES[kategori].kerusakan)[0];
  const metode = document.querySelector('input[name="bMethod"]:checked').value;
  const [min, max] = biayaTukang(t, kategori, kerusakan);
  const ongkir = metode === "Dijemput tukang" ? 10000 : 0;

  const orders = load(STORAGE_ORDERS);
  orders.unshift({
    id: "SU" + Date.now().toString().slice(-6),
    tukangId: t.id, tukang: t.nama, wa: t.wa,
    kategori, kerusakan,
    nama: $("#bName").value.trim(), hp: $("#bPhone").value.trim(),
    tanggal: $("#bDate").value, metode, catatan: $("#bNote").value.trim(),
    estimasi: [min + ongkir, max + ongkir], status: "Menunggu konfirmasi",
  });
  save(STORAGE_ORDERS, orders);
  closeModal();
  $("#bookingForm").reset();
  renderOrders();
  updateStats();
  toast("Pesanan berhasil dibuat! 🎉");
  $("#pesanan").scrollIntoView({ behavior: "smooth" });
});

function renderOrders() {
  const orders = load(STORAGE_ORDERS);
  if (!orders.length) {
    $("#orderList").innerHTML = `<div class="card empty"><p>Belum ada pesanan.</p><a href="#cari" class="btn btn-primary btn-sm">Cari tukang sekarang</a></div>`;
    return;
  }
  $("#orderList").innerHTML = orders.map((o) => {
    const c = CATEGORIES[o.kategori];
    const tgl = new Date(o.tanggal + "T00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const pesanWA = encodeURIComponent(`Halo ${o.tukang}, saya ${o.nama} dari Servis Ulang (pesanan ${o.id}). Mau servis ${c.nama} – ${o.kerusakan} pada ${tgl}.`);
    return `
      <article class="card order">
        <div class="order-icon">${c.ikon}</div>
        <div class="order-body">
          <div class="order-head"><b>${escapeHtml(o.tukang)}</b><span class="tag ${o.status === "Selesai" ? "tag-green" : "tag-orange"}">${o.status}</span></div>
          <p class="small">${c.nama} – ${escapeHtml(o.kerusakan)} · ${o.metode}</p>
          <p class="small muted">📅 ${tgl} · #${o.id}${o.catatan ? " · " + escapeHtml(o.catatan) : ""}</p>
          <p class="small">Perkiraan: <b>${rupiah(o.estimasi[0])} – ${rupiah(o.estimasi[1])}</b></p>
        </div>
        <div class="order-actions">
          <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://wa.me/${nomorWA(o.wa)}?text=${pesanWA}">💬 Chat</a>
          ${o.status !== "Selesai" ? `<button class="btn btn-ghost btn-sm" onclick="setOrder('${o.id}','Selesai')">✔ Selesai</button>` : ""}
          <button class="btn btn-danger btn-sm" onclick="setOrder('${o.id}',null,this)">Hapus</button>
        </div>
      </article>`;
  }).join("");
}

window.setOrder = function (id, status, btn) {
  let orders = load(STORAGE_ORDERS);
  if (status === null) {
    // klik pertama: minta konfirmasi, klik kedua: hapus
    if (btn && btn.dataset.yakin !== "1") {
      btn.dataset.yakin = "1";
      btn.textContent = "Yakin hapus?";
      setTimeout(() => { btn.dataset.yakin = ""; btn.textContent = "Hapus"; }, 3000);
      return;
    }
    orders = orders.filter((o) => o.id !== id);
  } else {
    orders = orders.map((o) => (o.id === id ? { ...o, status } : o));
  }
  save(STORAGE_ORDERS, orders);
  renderOrders();
  updateStats();
};

// ---------- Daftar mitra (tukang) ----------
$("#mSkills").innerHTML = Object.entries(CATEGORIES)
  .map(([k, c]) => `<label class="inline"><input type="checkbox" value="${k}" /> ${c.ikon} ${c.nama.split(" (")[0]}</label>`)
  .join("");

$("#mitraForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const skills = [...document.querySelectorAll("#mSkills input:checked")].map((i) => i.value);
  if (!skills.length) return toast("Pilih minimal satu keahlian.");
  // geser sedikit dari lokasi pengguna agar tidak menumpuk
  const jitter = () => (Math.random() - 0.5) * 0.01;
  const baru = {
    id: Date.now(), nama: $("#mName").value.trim(), area: $("#mArea").value.trim(), wa: $("#mPhone").value.replace(/\D/g, ""),
    keahlian: skills, keliling: $("#mKeliling").checked, lat: userLoc.lat + jitter(), lng: userLoc.lng + jitter(),
    rating: 5.0, ulasan: 0, harga: 1, buka: "08.00–17.00",
  };
  const mitra = load(STORAGE_MITRA);
  mitra.push(baru);
  save(STORAGE_MITRA, mitra);
  allTukang.push(baru);
  e.target.reset();
  renderMarkers();
  updateStats();
  if (lastSearch) renderResults();
  toast("Pendaftaran berhasil! Kamu sudah muncul di peta.");
  $("#peta").scrollIntoView({ behavior: "smooth" });
});

// ---------- Mulai ----------
initMap();
setCalcCategory("kipas");
renderOrders();
updateStats();
