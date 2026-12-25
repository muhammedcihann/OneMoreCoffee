const aksilikMesajlari = [
  "Eyvah! Kahve makinesi bozuldu. Ama başka bir yerde içebiliriz, değil mi?",
  "Garson yanlışlıkla iki kişilik masa ayırmış. Şimdi iptal mi edelim?",
  "Bugün hava kahve içmek için mükemmelmiş. Meteoroloji bile şaşırdı.",
  "Kahveler hazırlandı bile... Şimdi onları yalnız mı bırakacağız?",
  "Tatlıları da ben ısmarlayacağım. Bu teklif biraz daha cazip olmadı mı?",
  "Bir arkadaşım iki kişilik masa ayırmıştı. Tesadüfe bak!",
  "Kahve çekirdekleri bile bu buluşmayı bekliyor.",
  "Son dakika! Bugün kahve içmeyenlere ekstra güzel sohbet hakkı verilmiyormuş.",
  "Bu kadar tesadüf biraz fazla olmadı mı?",
  "Tamam, kahve benden. Mekânı sen seç. Anlaştık mı?"
];

const mekanSecenekleri = [
  "Güzel bir kahveci.",
  "Manzaralı bir yer.",
  "Sakin, sohbet edebileceğimiz bir mekân.",
  "Mekânı sen seç.",
  "Sürpriz yap, sana bırakıyorum."
];

const ekranlar = [...document.querySelectorAll(".screen")];
const plan = { tarih: "", saat: "", mekan: "", mekanIndeksi: -1, ozelMekan: "" };
const bildirimUcu = "dd88a48a1f715bd62fbdb1c68f8daec0";
let aksilikSirasi = 0;
let hayirSayisi = 0;
let planAdimi = 0;
let sonDokunma = 0;

const tarihFormat = new Intl.DateTimeFormat("tr-TR", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
});
const saatFormat = new Intl.DateTimeFormat("tr-TR", {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Istanbul"
});

function ekraniGoster(hedef) {
  if (document.body.classList.contains("evet-ekrani-kapladi") && hedef !== "screen-invite") {
    const yesButton = document.getElementById("yes-button");
    document.querySelector(".choice-row").prepend(yesButton);
    document.body.classList.remove("evet-ekrani-kapladi");
    yesButton.classList.remove("evet-tam-ekran");
    yesButton.style.removeProperty("--evet-buyume");
  }
  ekranlar.forEach((ekran) => {
    const etkin = ekran.id === hedef;
    ekran.classList.toggle("active", etkin);
    ekran.setAttribute("aria-hidden", String(!etkin));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bugununTarihi() {
  const simdi = new Date();
  const yerel = new Date(simdi.getTime() - simdi.getTimezoneOffset() * 60000);
  return yerel.toISOString().slice(0, 10);
}

function evetButonunuBuyut() {
  const button = document.getElementById("yes-button");
  hayirSayisi += 1;
  if (hayirSayisi >= 6) {
    document.body.append(button);
    button.classList.add("evet-tam-ekran");
    document.body.classList.add("evet-ekrani-kapladi");
    return;
  }
  button.style.setProperty("--evet-buyume", String(1 + hayirSayisi * 0.38));
}

function aksilikGoster() {
  const kutu = document.getElementById("nudge");
  const metin = document.getElementById("nudge-message");
  const sahne = document.getElementById("art-panel");
  const hayirDugmesi = document.getElementById("no-button");
  metin.textContent = aksilikMesajlari[aksilikSirasi];
  aksilikSirasi = (aksilikSirasi + 1) % aksilikMesajlari.length;
  kutu.hidden = false;
  kutu.classList.remove("shake");
  hayirDugmesi.classList.remove("shake");
  sahne.classList.remove("scene-shift");
  void kutu.offsetWidth;
  kutu.classList.add("shake");
  hayirDugmesi.classList.add("shake");
  sahne.classList.add("scene-shift");
  window.setTimeout(() => sahne.classList.remove("scene-shift"), 850);
  evetButonunuBuyut();
}

function hayirButonunuKacir(event) {
  if (event.pointerType === "touch" || event.pointerType === "pen") event.preventDefault();
  aksilikGoster();
  const button = document.getElementById("no-button");
  const yesButton = document.getElementById("yes-button");
  const area = document.querySelector(".invite-board");
  if (button.parentElement !== area) area.append(button);
  button.classList.add("kacan-dugme");
  const areaRect = area.getBoundingClientRect();
  const yesRect = yesButton.getBoundingClientRect();
  const buttonWidth = button.offsetWidth;
  const buttonHeight = button.offsetHeight;
  const yesBounds = {
    left: yesRect.left - areaRect.left - 12,
    right: yesRect.right - areaRect.left + 12,
    top: yesRect.top - areaRect.top - 8,
    bottom: yesRect.bottom - areaRect.top + 8
  };
  const xLimit = Math.max(0, area.clientWidth - buttonWidth);
  const yLimit = Math.max(0, area.clientHeight - buttonHeight);
  let destination = null;
  let farthest = -1;

  for (let attempt = 0; attempt < 160; attempt += 1) {
    const x = Math.random() * xLimit;
    const y = Math.random() * yLimit;
    const overlapsYes = x < yesBounds.right && x + buttonWidth > yesBounds.left && y < yesBounds.bottom && y + buttonHeight > yesBounds.top;
    const distance = Math.hypot(areaRect.left + x + buttonWidth / 2 - event.clientX, areaRect.top + y + buttonHeight / 2 - event.clientY);
    if (!overlapsYes && distance > farthest) {
      farthest = distance;
      destination = { x, y };
    }
  }

  if (!destination) destination = { x: xLimit, y: yLimit };
  button.style.left = `${destination.x}px`;
  button.style.top = `${destination.y}px`;
}

const hayirButonu = document.getElementById("no-button");
hayirButonu.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
  event.preventDefault();
  sonDokunma = Date.now();
  hayirButonunuKacir(event);
}, { passive: false });
hayirButonu.addEventListener("click", (event) => {
  if (Date.now() - sonDokunma < 800) return;
  event.preventDefault();
  const bounds = hayirButonu.getBoundingClientRect();
  hayirButonunuKacir({
    pointerType: event.detail === 0 ? "keyboard" : "click",
    clientX: event.clientX || bounds.left + bounds.width / 2,
    clientY: event.clientY || bounds.top + bounds.height / 2
  });
});
hayirButonu.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse") hayirButonunuKacir(event);
});
document.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse") return;
  const rect = hayirButonu.getBoundingClientRect();
  const yakin = event.clientX >= rect.left - 12 && event.clientX <= rect.right + 12 && event.clientY >= rect.top - 12 && event.clientY <= rect.bottom + 12;
  if (yakin) hayirButonunuKacir(event);
}, { passive: true });
document.getElementById("yes-button").addEventListener("click", () => {
  ekraniGoster("screen-yes");
  konfetiGoster();
});
document.getElementById("start-planning").addEventListener("click", () => {
  planAdimi = 0;
  planlamaEkraniniGoster();
  ekraniGoster("screen-planner");
});
document.getElementById("back-home").addEventListener("click", () => ekraniGoster("screen-invite"));
function konfetiGoster() {
  const alan = document.querySelector(".confetti");
  alan.replaceChildren();
  const renkler = ["#8d785f", "#b5a38c", "#d7c7b1", "#776b5c", "#c1b3a0"];
  for (let i = 0; i < 34; i += 1) {
    const parca = document.createElement("i");
    parca.style.left = `${Math.random() * 100}%`;
    parca.style.top = `${Math.random() * 15}%`;
    parca.style.background = renkler[i % renkler.length];
    parca.style.animationDelay = `${Math.random() * 0.65}s`;
    parca.style.transform = `rotate(${Math.random() * 180}deg)`;
    alan.append(parca);
  }
}

function planlamaEkraniniGoster() {
  const basliklar = ["Ne zaman buluşalım?", "Saat kaç sana uyar?", "Nerede buluşalım?"];
  const altMetinler = [
    "Takviminde ikimize de uyan bir gün seç.",
    "Kahve molası için sana uygun saati seç.",
    "Aklındaki yeri seç ya da aklına geleni yaz."
  ];
  const adimNoktalari = [...document.querySelectorAll(".step-dot")];
  adimNoktalari.forEach((nokta, sira) => {
    nokta.classList.toggle("current", sira === planAdimi);
    nokta.classList.toggle("done", sira < planAdimi);
  });

  const icerik = document.getElementById("planner-content");
  if (planAdimi === 0) {
    icerik.innerHTML = `<h2 id="step-title">${basliklar[0]}</h2><p class="step-subtitle">${altMetinler[0]}</p>
      <label class="field-wrap"><span class="field-label">Buluşma günü</span><input class="date-field" id="date-input" type="date" min="${bugununTarihi()}" value="${plan.tarih}" required></label>
      ${adimDugmeleri("İleri", "date")}`;
  } else if (planAdimi === 1) {
    icerik.innerHTML = `<h2 id="step-title">${basliklar[1]}</h2><p class="step-subtitle">${altMetinler[1]}</p>
      <label class="field-wrap"><span class="field-label">Buluşma saati</span><input class="time-field" id="time-input" type="time" value="${plan.saat}" required></label>
      ${adimDugmeleri("İleri", "time")}`;
  } else {
    icerik.innerHTML = `<h2 id="step-title">${basliklar[2]}</h2><p class="step-subtitle">${altMetinler[2]}</p>
      <div class="option-grid" role="radiogroup" aria-label="Mekân seçenekleri">${mekanSecenekleri.map((mekan, i) => `
        <button class="option-card${plan.mekanIndeksi === i ? " selected" : ""}" type="button" role="radio" aria-checked="${plan.mekanIndeksi === i}" data-place="${i}"><span class="option-marker" aria-hidden="true">✓</span><span>${mekan}</span></button>`).join("")}</div>
      <label class="custom-place${plan.mekan === "Özel bir mekân" ? " visible" : ""}" id="custom-place-wrap"><span class="field-label">Aklındaki mekân (isteğe bağlı)</span><input class="custom-field" id="custom-place-input" type="text" maxlength="90" placeholder="Örneğin, sevdiğin küçük bir kahveci" value="${escapeAttribute(plan.ozelMekan)}"></label>
      ${adimDugmeleri("Planı tamamla", "place")}`;
    icerik.querySelectorAll(".option-card").forEach((button) => button.addEventListener("click", () => {
      const index = Number(button.dataset.place);
      plan.mekanIndeksi = index;
      plan.mekan = index === 3 ? "Özel bir mekân" : mekanSecenekleri[index];
      icerik.querySelectorAll(".option-card").forEach((kart) => {
        kart.classList.remove("selected");
        kart.setAttribute("aria-checked", "false");
      });
      button.classList.add("selected");
      button.setAttribute("aria-checked", "true");
      document.getElementById("custom-place-wrap").classList.toggle("visible", index === 3);
    }));
    document.getElementById("custom-place-input").addEventListener("input", (event) => {
      plan.ozelMekan = event.target.value;
    });
  }
  document.getElementById("previous-step")?.addEventListener("click", () => {
    planAdimi = Math.max(0, planAdimi - 1);
    planlamaEkraniniGoster();
  });
  document.getElementById("next-step").addEventListener("click", () => {
    if (planAdimi === 0) {
      const tarih = document.getElementById("date-input");
      tarih.setCustomValidity("");
      if (!tarih.value || tarih.value < bugununTarihi()) {
        tarih.setCustomValidity("Lütfen bugüne eşit ya da daha ileri bir tarih seç.");
        tarih.reportValidity();
        return;
      }
      plan.tarih = tarih.value;
      planAdimi = 1;
      planlamaEkraniniGoster();
    } else if (planAdimi === 1) {
      const saat = document.getElementById("time-input");
      saat.setCustomValidity("");
      if (!saat.value) {
        saat.setCustomValidity("Lütfen sana uygun bir saat seç.");
        saat.reportValidity();
        return;
      }
      plan.saat = saat.value;
      planAdimi = 2;
      planlamaEkraniniGoster();
    } else {
      if (!plan.mekan) {
        const ilkSecenek = icerik.querySelector(".option-card");
        ilkSecenek?.focus();
        ilkSecenek?.classList.add("shake");
        return;
      }
      plan.ozelMekan = document.getElementById("custom-place-input").value.trim();
      if (plan.mekan === "Özel bir mekân" && plan.ozelMekan) plan.mekan = plan.ozelMekan;
      ozetEkraniniGoster();
      ekraniGoster("screen-final");
      bildirimGonder();
    }
  });
}

function adimDugmeleri(ileriMetni, tur) {
  const geri = planAdimi > 0 ? '<button class="button button-back" id="previous-step" type="button">← Geri</button>' : '<span></span>';
  return `<div class="planner-actions">${geri}<button class="button button-primary button-next" id="next-step" type="button"><span>${ileriMetni}</span><span class="button-arrow" aria-hidden="true">↗</span></button></div>`;
}

function ozetEkraniniGoster() {
  const [yil, ay, gun] = plan.tarih.split("-").map(Number);
  const tarih = tarihFormat.format(new Date(yil, ay - 1, gun));
  const saat = saatFormat.format(new Date(`2020-01-01T${plan.saat}:00+03:00`));
  document.getElementById("summary").innerHTML = `
    <div class="summary-row"><span class="summary-label">Tarih</span><span class="summary-value">${escapeHtml(tarih)}</span></div>
    <div class="summary-row"><span class="summary-label">Saat</span><span class="summary-value">${escapeHtml(saat)}</span></div>
    <div class="summary-row"><span class="summary-label">Mekân</span><span class="summary-value">${escapeHtml(plan.mekan)}</span></div>`;
}

async function bildirimGonder() {
  const feedback = document.getElementById("mail-feedback");
  const status = document.getElementById("mail-status");
  const retry = document.getElementById("mail-retry");
  feedback.hidden = true;
  retry.hidden = true;
  retry.disabled = true;
  if (!bildirimUcu) {
    status.textContent = "E-posta bildirimi ayarlı değil.";
    retry.disabled = false;
    return;
  }
  const [yil, ay, gun] = plan.tarih.split("-").map(Number);
  const tarih = tarihFormat.format(new Date(yil, ay - 1, gun));
  const saat = saatFormat.format(new Date(`2020-01-01T${plan.saat}:00+03:00`));
  const icerik = `Bir kahve planımız var! ☕\n\nTarih: ${tarih}\nSaat: ${saat}\nMekân: ${plan.mekan}`;

  try {
    const yanit = await fetch(`https://formsubmit.co/ajax/${bildirimUcu}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: "OneMoreCoffee — yeni bir kahve planı ☕",
        name: "OneMoreCoffee",
        message: icerik
      })
    });
    const govde = await yanit.text();
    let sonuc;
    try {
      sonuc = JSON.parse(govde);
    } catch {
      throw new Error(`FormSubmit JSON yanıtı vermedi (HTTP ${yanit.status}).`);
    }
    if (!yanit.ok || String(sonuc.success).toLowerCase() !== "true") {
      throw new Error(sonuc.message || `HTTP ${yanit.status}`);
    }
  } catch (hata) {
    console.error("Kahve planı e-postası gönderilemedi.", hata);
    feedback.hidden = false;
    const iframeAdi = `mail-gonderim-${Date.now()}`;
    const iframe = document.createElement("iframe");
    iframe.name = iframeAdi;
    iframe.title = "E-posta bildirim durumu";
    iframe.className = "mail-sink";
    const form = document.createElement("form");
    form.method = "POST";
    form.action = `https://formsubmit.co/${bildirimUcu}`;
    form.target = iframeAdi;
    for (const [ad, deger] of Object.entries({
      _subject: "OneMoreCoffee — yeni bir kahve planı ☕",
      name: "OneMoreCoffee",
      message: icerik
    })) {
      const alan = document.createElement("input");
      alan.type = "hidden";
      alan.name = ad;
      alan.value = deger;
      form.append(alan);
    }
    document.body.append(iframe, form);
    form.submit();
    form.remove();
    window.setTimeout(() => iframe.remove(), 30000);
    status.textContent = "E-posta isteği yeniden gönderildi. Gelen kutunu kontrol et.";
    retry.hidden = true;
  }
}

document.getElementById("mail-retry").addEventListener("click", bildirimGonder);

function escapeHtml(deger) {
  return deger.replace(/[&<>"']/g, (karakter) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[karakter]);
}

function escapeAttribute(deger) {
  return escapeHtml(deger || "");
}
