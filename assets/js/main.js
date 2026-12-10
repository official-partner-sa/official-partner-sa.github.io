(() => {
  const WA_NUMBER = "966543528900";
  const root = document.documentElement;
  const header = document.querySelector(".site-header");

  /* Header shadow on scroll */
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu */
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
  };
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* Active nav link */
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));

    /* Reveal on scroll */
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    root.classList.add("no-js");
  }

  /* WhatsApp links get a greeting */
  const greet = "السلام عليكم، أرغب بالاستفسار عن خدمات الشريك الرسمي.";
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(greet)}`;
  });

  /* Catalog filter */
  const tabs = document.querySelectorAll(".tabs [role=tab]");
  const cards = document.querySelectorAll("#cards .card");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const f = tab.dataset.filter;
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      cards.forEach((c) => {
        const show = f === "all" || c.dataset.cat.split(" ").includes(f);
        c.classList.toggle("is-hidden", !show);
        if (show) c.classList.add("in");
      });
    });
  });

  /* Card photo sliders: autoplay, arrows, dots, swipe */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".slider").forEach((slider, sIdx) => {
    const track = slider.querySelector(".slides");
    const slides = [...slider.querySelectorAll(".slide")];
    let i = 0, timer = null, hovered = false, visible = false;
    slides[0].classList.add("is-active");
    if (slides.length < 2) return;

    const arrow = '<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>';
    const prev = Object.assign(document.createElement("button"), { className: "sl-btn sl-prev", type: "button", innerHTML: arrow });
    const next = Object.assign(document.createElement("button"), { className: "sl-btn sl-next", type: "button", innerHTML: arrow });
    prev.setAttribute("aria-label", "الصورة السابقة");
    next.setAttribute("aria-label", "الصورة التالية");
    const dots = document.createElement("div");
    dots.className = "sl-dots";
    slides.forEach((s, k) => {
      const d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", s.querySelector("figcaption").textContent);
      d.addEventListener("click", () => { go(k); restart(); });
      dots.appendChild(d);
    });
    slider.append(prev, next, dots);

    const go = (k) => {
      i = (k + slides.length) % slides.length;
      track.style.transform = `translateX(${i * 100}%)`; // RTL track: positive moves to the next slide
      slides.forEach((s, n) => s.classList.toggle("is-active", n === i));
      [...dots.children].forEach((d, n) => d.setAttribute("aria-current", String(n === i)));
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const restart = () => {
      stop();
      if (!reduceMotion && visible && !hovered) timer = setInterval(() => go(i + 1), 3800 + sIdx * 350);
    };
    prev.addEventListener("click", () => { go(i - 1); restart(); });
    next.addEventListener("click", () => { go(i + 1); restart(); });
    slider.addEventListener("mouseenter", () => { hovered = true; stop(); });
    slider.addEventListener("mouseleave", () => { hovered = false; restart(); });

    let x0 = null;
    slider.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    slider.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { go(dx > 0 ? i + 1 : i - 1); restart(); }
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; restart(); }, { threshold: 0.4 }).observe(slider);
    }
    go(0);
  });

  /* "Request this service" pre-selects the form */
  const form = document.getElementById("quoteForm");
  const select = form.elements.service;
  document.querySelectorAll("[data-service]").forEach((a) => {
    a.addEventListener("click", () => {
      select.value = a.dataset.service;
      select.classList.remove("invalid");
      const active = a.closest(".card")?.querySelector(".slide.is-active figcaption");
      const product = a.dataset.product || (active && active.textContent);
      if (product) form.elements.details.value = `المنتج: ${product}\n`;
      setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700);
    });
  });

  /* Quote form -> WhatsApp message */
  const err = document.getElementById("formError");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim();
    const service = f.service.value;
    f.name.classList.toggle("invalid", !name);
    f.service.classList.toggle("invalid", !service);
    if (!name || !service) { err.hidden = false; (name ? f.service : f.name).focus(); return; }
    err.hidden = true;

    const lines = [
      "السلام عليكم، أرغب بطلب عرض سعر:",
      `• الاسم/الجهة: ${name}`,
      `• الخدمة: ${service}`,
      f.qty.value.trim() && `• الكمية: ${f.qty.value.trim()}`,
      f.date.value.trim() && `• الموعد المطلوب: ${f.date.value.trim()}`,
      f.details.value.trim() && `• التفاصيل: ${f.details.value.trim()}`,
    ].filter(Boolean);
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });

  /* Year */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
