const bengali = document.documentElement.lang === "bn";
const languageLink = document.querySelector(".language");
if (languageLink) {
  const target = new URL(languageLink.href);
  const selection = new URLSearchParams(location.search).get("issue");
  if (selection) target.searchParams.set("issue", selection);
  if (["#request", "#services", "#repairs"].includes(location.hash)) target.hash = location.hash;
  languageLink.href = target.href;
}
const serviceForm = document.querySelector("#service-form");

if (serviceForm) {
  const message = document.querySelector("#form-message");

  const issues = new Map([
    ["picture", "Screen & picture"],
    ["power", "Power issues"],
    ["sound", "Sound issues"],
    ["other", "Buttons and sockets"]
  ]);
  const selectedIssue = issues.get(new URLSearchParams(location.search).get("issue"));
  if (selectedIssue) serviceForm.elements.issue.value = selectedIssue;

  serviceForm.elements.contact.addEventListener("input", event => {
    const input = event.target;
    if (/[০-৯]/.test(input.value)) input.value = input.value.replace(/[০-৯]/g, digit => "০১২৩৪৫৬৭৮৯".indexOf(digit));
  });
  const clearPreview = () => document.querySelector("#form-message").hidden = true;
  serviceForm.addEventListener("input", clearPreview);
  document.querySelectorAll(".issues a").forEach(link => {
    link.addEventListener("click", () => {
      serviceForm.elements.issue.value = issues.get(link.dataset.issue);
      clearPreview();
    });
  });
  const endpoint = serviceForm.dataset.bookingUrl;
  const submit = serviceForm.querySelector(".submit-button");
  let lastDetails, requestNumber;
  if (endpoint) {
    document.querySelector("#booking-notice").textContent =
      (bengali ? "হোয়াটসঅ্যাপ বার্তা না পাঠালেও ফর্ম জমা দিলে আপনার তথ্য আমাদের গুগল শিটে নথিভুক্ত হয়।" : "Submitting records your request in CK Technology’s Google Sheet even if you don’t send the WhatsApp message.");
  }

  async function saveBooking(booking) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch(endpoint, {
        method: "POST", body: JSON.stringify(booking), credentials: "omit",
        keepalive: true, signal: controller.signal, referrerPolicy: "no-referrer"
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error();
      return (bengali ? "অনুরোধ নথিভুক্ত হয়েছে। হোয়াটসঅ্যাপে বার্তা পাঠান।" : "Request recorded. Tap Send in WhatsApp to message our team.");
    } catch {
      return (bengali ? "অনুরোধ নথিভুক্ত হয়েছে কি না নিশ্চিত করা যায়নি। হোয়াটসঅ্যাপে বার্তা পাঠান বা 74399 18406 নম্বরে ফোন করুন।" : "We couldn’t confirm that your request was saved. Please tap Send in WhatsApp or call 74399 18406.");
    } finally {
      clearTimeout(timeout);
    }
  }

  serviceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!serviceForm.reportValidity()) return;

    if (submit.disabled) return;
    const formData = new FormData(serviceForm);
    for (const key of ["name", "address"]) {
      if (!formData.get(key).trim()) {
        serviceForm.elements[key].value = "";
        serviceForm.reportValidity();
        return;
      }
    }
    const details = Object.fromEntries(formData);
    const snapshot = JSON.stringify(details);
    if (snapshot !== lastDetails) {
      const bytes = crypto.getRandomValues(new Uint8Array(8));
      requestNumber = "CK-" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
      lastDetails = snapshot;
    }
    const selectedLabel = field => serviceForm.elements[field].selectedOptions[0].textContent;
    const whatsappText = (bengali ? [
      `টিভি পরিষেবার অনুরোধ ${requestNumber}`,
      `নাম: ${details.name}`,
      `ফোন: ${details.contact}`,
      `ঠিকানা: ${details.address}`,
      `সমস্যা: ${selectedLabel("issue")}`,
      `স্ক্রিনের মাপ: ${selectedLabel("size")}`,
      `ব্র্যান্ড: ${selectedLabel("brand")}`,
    ] : [
      `TV service request ${requestNumber}`,
      `Name: ${formData.get("name")}`,
      `Contact: ${formData.get("contact")}`,
      `Address: ${formData.get("address")}`,
      `Problem: ${formData.get("issue")}`,
      `TV size: ${formData.get("size")}`,
      `Brand: ${formData.get("brand")}`,
    ]).join("\n");
    const id = requestNumber;
    submit.disabled = true;
    message.hidden = false;
    message.textContent = id + (endpoint ? (bengali ? " · অনুরোধ নথিভুক্ত হচ্ছে…" : " · Recording request…") : (bengali ? " · হোয়াটসঅ্যাপে বার্তা পাঠান।" : " · Tap Send in WhatsApp to complete your request."));
    const result = endpoint ? saveBooking({id, ...details}) : new Promise(resolve => setTimeout(resolve, 1200));
    result.then(status => {
      submit.disabled = false;
      if (status && !message.hidden) message.textContent = id + " · " + status;
    });

    // Open WhatsApp during the tap, without waiting for the spreadsheet network request.
    const url = "https://wa.me/917439918406?text=" + encodeURIComponent(whatsappText);
    const tab = window.open("about:blank", "_blank");
    if (tab) {
      tab.opener = null;
      tab.location.replace(url);
    } else {
      window.location.assign(url);
    }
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
    const label = bengali ? (paused ? "ছবি চালু করুন" : "ছবি থামান") : paused ? "Play TV slideshow" : "Pause TV slideshow";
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







const feeBand = document.querySelector(".fee-band");
if (feeBand) {
  const track = feeBand.querySelector(".fee-track");
  const toggle = feeBand.querySelector(".fee-toggle");
  const original = track.firstElementChild;
  // Two identical sets keep the loop seamless on wide screens.
  for (let i = 1; i < 4; i++) {
    const copy = original.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.append(copy);
  }
  toggle.addEventListener("click", () => {
    const paused = feeBand.classList.toggle("paused");
    toggle.setAttribute("aria-label", bengali ? (paused ? "ব্যানার চালান" : "ব্যানার থামান") : paused ? "Play service banner" : "Pause service banner");
  });
  toggle.hidden = false;
  feeBand.classList.add("ready");
}

document.addEventListener("DOMContentLoaded", () => {
  const list = document.querySelector("#case-list");
  if (!list) return;
  for (const story of window.repairStories || []) {
    const copy = (bengali && story.bn) || story.en;
    if (!copy) continue;
    const article = document.createElement("article");
    article.lang = copy === story.bn ? "bn" : "en";
    article.className = "repair-story";
    const add = (parent, tag, text) => {
      const item = document.createElement(tag);
      if (text) item.textContent = text;
      parent.append(item);
      return item;
    };
    add(article, "h3", copy.title);
    add(article, "p", copy.description);
    const photos = add(article, "div");
    photos.className = "repair-photos";
    for (const [index, filename] of story.photos.entries()) {
      const figure = add(photos, "figure");
      const image = add(figure, "img");
      image.alt = copy.captions[index];
      image.loading = "lazy";
      image.onerror = () => figure.remove();
      image.src = "repairs/" + encodeURIComponent(filename);
      add(figure, "figcaption", image.alt);
    }
    list.append(article);
    document.querySelector("#empty-cases").hidden = true;
  }
});
