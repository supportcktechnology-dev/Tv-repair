const serviceForm = document.querySelector("#service-form");

if (serviceForm) {
  const message = document.querySelector("#form-message");

  serviceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!serviceForm.reportValidity()) return;

    const requestNumber = `CK-${Math.floor(100000 + Math.random() * 900000)}`;
    const formData = new FormData(serviceForm);
    const whatsappText = [
      `TV service request ${requestNumber}`,
      `Name: ${formData.get("name")}`,
      `Contact: ${formData.get("contact")}`,
      `Address: ${formData.get("address")}`,
      `Problem: ${formData.get("issue")}`,
      `TV size: ${formData.get("size")}`,
      `Brand: ${formData.get("brand")}`,
    ].join("\n");
    const title = document.createElement("strong");
    title.textContent = `Request ready — ${requestNumber}`;
    const instructions = document.createElement("p");
    instructions.textContent = "Send your request to us on WhatsApp below. Our team can then follow up with details of the technician visiting you.";
    const shareLink = document.createElement("a");
    shareLink.className = "button button-primary";
    shareLink.href = `https://wa.me/917439918406?text=${encodeURIComponent(whatsappText)}`;
    shareLink.target = "_blank";
    shareLink.rel = "noopener noreferrer";
    shareLink.textContent = "Send request on WhatsApp";
    message.replaceChildren(title, instructions, shareLink);
    message.hidden = false;
    message.scrollIntoView({block:"nearest"});
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});


const menu = document.querySelector(".menu");
const nav = document.querySelector(".main-nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => toggleMenu(false));
document.addEventListener("keydown", e => {
  if (e.key === "Escape") toggleMenu(false);
});
if (serviceForm) {
  const clearPreview = () => document.querySelector("#form-message").hidden = true;
  serviceForm.addEventListener("input", clearPreview);
  document.querySelectorAll(".issues a").forEach(link => {
    link.addEventListener("click", () => {
      serviceForm.elements.issue.value = link.querySelector("strong").textContent.trim();
      clearPreview();
    });
  });
  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle("top", entry.isIntersecting);
  }).observe(document.querySelector(".actions"));
  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle("booking", entry.isIntersecting);
  }).observe(document.querySelector("#request"));
}



const playback = document.querySelector(".playback");
if (playback) {
  const images = [...document.querySelectorAll(".screens img")];
  let reviews = [...document.querySelectorAll(".tv-review")];
  const template = reviews[0].cloneNode(true);
  let imageIndex = 0;
  let reviewIndex = 0;
  let current = images[0];

  function advanceSlide() {
    current.classList.remove("showing");
    current.setAttribute("aria-hidden", "true");
    if (current.matches("img") && reviews.length) {
      current = reviews[reviewIndex];
      reviewIndex = (reviewIndex + 1) % reviews.length;
    } else {
      imageIndex = (imageIndex + 1) % images.length;
      current = images[imageIndex];
    }
    current.classList.add("showing");
    current.removeAttribute("aria-hidden");
    scheduleSlide();
  }

  function scheduleSlide() {
    timer = setTimeout(advanceSlide, current.matches("img") ? 5000 : 7000);
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;

  let timer;
  function updatePlayback() {
    clearTimeout(timer);
    const label = paused ? "Play TV slideshow" : "Pause TV slideshow";
    playback.setAttribute("aria-label", label);
    playback.title = label;
    playback.classList.toggle("paused", paused);
    if (paused || document.hidden) return;
    scheduleSlide();
  }
  playback.addEventListener("click", () => {
    paused = !paused;
    updatePlayback();
  });
  motion.addEventListener("change", () => {
    paused = motion.matches;
    updatePlayback();
  });
  document.addEventListener("visibilitychange", updatePlayback);
  const feed = document.querySelector(".screens").dataset.reviewFeed;
  let lastSync = 0;
  let syncing = false;
  let previous = "";
  async function syncReviews() {
    if (!feed || syncing || document.hidden || Date.now() - lastSync < 600000) return;
    syncing = true;
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(feed, {
        signal: controller.signal, credentials: "omit", cache: "no-store"
      });
      if (!response.ok) throw new Error("Review feed unavailable");
      const data = await response.json();
      if (!Array.isArray(data.reviews) || !Number.isInteger(data.total) ||
          data.total < data.reviews.length || !Number.isFinite(data.average) ||
          data.average < 0 || data.average > 5) throw new Error("Invalid review feed");
      lastSync = startedAt;
      const signature = JSON.stringify(data);
      if (signature === previous) return;
      const next = data.reviews.filter(row => row.stars === 5).map(row => {
        const slide = template.cloneNode(true);
        const quote = slide.querySelector("blockquote");
        const text = (row.comment || "").trim();
        quote.textContent = text ? "“" + text + "”" : "5 out of 5";
        quote.classList.toggle("excerpt", text.length > 35);
        slide.querySelector("figcaption").textContent = (row.author || "Anonymous") + " · Google review";
        return slide;
      });
      if (!current.matches("img")) {
        current = images[imageIndex];
        current.classList.add("showing");
        current.removeAttribute("aria-hidden");
        updatePlayback();
      }
      reviews.forEach(slide => slide.remove());
      document.querySelector(".screens").append(...next);
      reviews = next;
      reviewIndex = 0;
      const rating = document.querySelector(".rating");
      rating.querySelector("strong").textContent = data.total ? data.average.toFixed(1) : "—";
      rating.querySelector("span").textContent = data.total + (data.total === 1 ? " review ↗" : " reviews ↗");
      previous = signature;
    } catch (error) {
      console.warn("Keeping existing TV reviews. " + error.message);
    } finally {
      clearTimeout(timeout);
      syncing = false;
    }
  }
  if (feed) {
    syncReviews();
    setInterval(syncReviews, 600000);
    document.addEventListener("visibilitychange", syncReviews);
  }
  playback.hidden = false;
  updatePlayback();
}




