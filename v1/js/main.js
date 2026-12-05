"use strict";

const menu = document.querySelector("#menu-movil");
const menuToggle = document.querySelector(".menu-toggle");
const mobileViewport = matchMedia("(max-width: 760px)");

if (typeof menu.showModal === "function") {
  document.body.classList.add("has-menu");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.addEventListener("click", () => {
    menu.showModal();
    menuToggle.setAttribute("aria-expanded", "true");
  });
  menu.querySelector(".menu-close").addEventListener("click", () => menu.close());
  menu.addEventListener("click", (event) => {
    if (event.target === menu && event.clientX < menu.getBoundingClientRect().left) menu.close();
  });
  menu.addEventListener("close", () => menuToggle.setAttribute("aria-expanded", "false"));
  mobileViewport.addEventListener("change", () => {
    if (!mobileViewport.matches && menu.open) menu.close();
  });
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.close();
      if (!link.hash) return;
      const destination = document.querySelector(link.hash);
      destination.setAttribute("tabindex", "-1");
      destination.focus({ preventScroll: true });
    });
  });
}

const progress = document.querySelector(".scroll-progress");
let progressFrame = 0;
function updateProgress() {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    const scrollRange = document.documentElement.scrollHeight - innerHeight;
    const ratio = scrollRange > 0 ? Math.min(1, Math.max(0, scrollY / scrollRange)) : 0;
    progress.style.setProperty("--progress", ratio);
    progressFrame = 0;
  });
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);
updateProgress();

const scene = document.querySelector("[data-scene]");
const zoneButtons = Array.from(scene.querySelectorAll("[data-zone-btn]"));
const zoneDetail = scene.querySelector(".zone-detail");
const zones = {
  camaras: ["01", "Cámara de seguridad", "Vigila el acceso y permite revisar el video cuando lo necesites."],
  alarma: ["02", "Alarma y monitoreo", "Los sensores detectan una intrusión y el sistema emite una alerta."],
  intercom: ["03", "Intercomunicador", "Identifica a quien llama antes de abrir la puerta o el portón."],
  cerco: ["04", "Cerco eléctrico", "Añade una barrera de protección en el perímetro de la propiedad."]
};

function setZone(zone) {
  const [number, title, detail] = zones[zone];
  scene.dataset.zone = zone;
  zoneDetail.querySelector(".zone-index").textContent = number;
  zoneDetail.querySelector("strong").textContent = title;
  zoneDetail.querySelector("p").textContent = detail;
  zoneButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.zoneBtn === zone));
  });
}
zoneButtons.forEach((button) => {
  button.addEventListener("click", () => setZone(button.dataset.zoneBtn));
});
setZone("camaras");

const places = {
  casa: ["Casa", "mi casa"],
  apartamento: ["Apartamento", "mi apartamento"],
  negocio: ["Negocio", "mi negocio"],
  oficina: ["Oficina", "mi oficina"]
};
const services = {
  camaras: "cámaras de seguridad",
  alarmas: "alarmas y monitoreo",
  intercom: "intercomunicadores",
  cerco: "cerco eléctrico",
  domotica: "domótica",
  redes: "redes y electricidad"
};
const quoteSection = document.getElementById("cotizador");
const quoteLink = document.getElementById("quote-wa");
const summary = document.getElementById("quote-summary");
const options = Array.from(quoteSection.querySelectorAll("input"));
const list = new Intl.ListFormat("es-DO", { type: "conjunction" });

function updateQuote() {
  const place = places[quoteSection.querySelector('[name="lugar"]:checked')?.value];
  const selected = options.filter((input) => input.name === "solucion" && input.checked);
  const names = selected.map((input) => input.labels[0].textContent.trim());
  const description = list.format(selected.map((input) => services[input.value]));
  const subject = description || "un sistema de seguridad";
  const message = place || selected.length
    ? `Hola, vi su página web y quiero cotizar ${subject}${place ? ` para ${place[1]}` : ""}. ¿Me pueden ayudar?`
    : "Hola, vi su página web y quiero información sobre sus soluciones de seguridad. ¿Me pueden ayudar?";
  quoteLink.href = `https://wa.me/18494073292?text=${encodeURIComponent(message)}`;

  const details = [place?.[0], names.join(" + ")].filter(Boolean).join(" · ");
  summary.textContent = details || "Elige el lugar y las soluciones que te interesan.";
}
options.forEach((input) => input.addEventListener("change", updateQuote));
updateQuote();

const videoCards = Array.from(document.querySelectorAll("[data-video-card]"));
const videos = videoCards.map((card) => card.querySelector("video"));

videoCards.forEach((card, index) => {
  const video = videos[index];
  const toggle = card.querySelector(".video-toggle");
  const playLabel = toggle.getAttribute("aria-label");
  video.controls = false;
  toggle.hidden = false;
  const setPlaying = (playing) => {
    card.classList.toggle("is-playing", playing);
    toggle.setAttribute("aria-label", playing ? playLabel.replace("Reproducir", "Pausar") : playLabel);
  };
  toggle.addEventListener("click", () => {
    if (!video.paused) {
      video.pause();
      return;
    }
    video.play().catch(() => {
      setPlaying(false);
      video.controls = true;
      toggle.hidden = true;
      video.focus();
    });
  });
  video.addEventListener("play", () => {
    videos.forEach((other) => { if (other !== video) other.pause(); });
    setPlaying(true);
  });
  video.addEventListener("pause", () => setPlaying(false));
});

if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (!entry.isIntersecting) entry.target.pause(); });
  });
  videos.forEach((video) => videoObserver.observe(video));

}

document.querySelector(".tour-skip").addEventListener("click", () => {
  document.querySelector("#contacto").focus({ preventScroll: true });
});
