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

  /* Product advisor: rule-based suggestions (no AI, no server) */
  const advForm = document.getElementById("advForm");
  const advOut = document.getElementById("advOut");
  if (advForm && advOut) {
    const S = {
      design: "التصميم الإبداعي", gifts: "الهدايا الدعائية", paper: "المطبوعات الورقية",
      apparel: "الملابس والزي الموحد", subl: "طباعة السبليميشن", badge: "حامل البطاقة والكرت الشخصي",
      sign: "البراندينج واللوحات", events: "تجهيز المعارض والفعاليات",
    };
    // tier: 1 economical · 2 mid · 3 premium
    const P = {
      identity:    { n: "تصميم هوية بصرية", s: S.design, t: 2, d: [1080, 1080, "بكسل"], r: "شعار وألوان موحّدة تجعل كل ما تطبعه يبدو جزءاً من علامة واحدة." },
      cards:       { n: "كروت شخصية", s: S.paper, t: 1, img: "business-cards.jpg", r: "أبسط طريقة ليبقى رقمك واسمك مع العميل بعد اللقاء." },
      stationery:  { n: "أوراق رسمية وظروف", s: S.paper, t: 1, d: [21, 29.7, "سم"], r: "مظهر رسمي موحّد لمراسلاتك وعروض الأسعار." },
      brochure:    { n: "بروشورات ومطويات", s: S.paper, t: 1, d: [29.7, 21, "سم"], r: "تشرح خدماتك في يد العميل حتى بعد أن يغادر." },
      packaging:   { n: "علب وأكياس تغليف مطبوعة", s: S.paper, t: 2, d: [25, 30, "سم"], r: "كل طلب يخرج من عندك يصبح إعلاناً متنقلاً." },
      tumbler:     { n: "مغ حراري", s: S.gifts, t: 1, img: "tumbler.jpg", r: "يُستخدم كل يوم، فيبقى شعارك أمام العميل طويلاً." },
      mug:         { n: "مغ سيراميك", s: S.gifts, t: 1, img: "mug.jpg", r: "هدية مكتبية عملية بتكلفة منخفضة." },
      tote:        { n: "توت باغ", s: S.gifts, t: 1, img: "tote-bag.jpg", r: "يحمله الناس في الشارع والمعارض، فيصل شعارك أبعد." },
      pouch:       { n: "أكياس قماشية برباط", s: S.gifts, t: 1, img: "pouches.jpg", r: "تغليف أنيق للهدايا الصغيرة والتوزيعات." },
      giftbox:     { n: "بوكس هدايا VIP", s: S.gifts, t: 3, img: "gift-set.jpg", r: "انطباع فاخر لكبار العملاء والشركاء والضيوف." },
      tshirt:      { n: "تيشيرتات وهوديات", s: S.apparel, t: 1, img: "apparel.jpg", r: "فريق بزي موحّد يبدو منظّماً ويسهل التعرّف عليه." },
      cap:         { n: "كابات", s: S.apparel, t: 1, img: "cap.jpg", r: "إضافة اقتصادية للزي، مناسبة للعمل والفعاليات الخارجية." },
      uniform:     { n: "زي عمل بتطريز (بولو وأفرولات)", s: S.apparel, t: 2, d: [9, 9, "سم"], r: "لباس يتحمّل الاستخدام اليومي ويحمل هويتك بثبات." },
      lanyard:     { n: "حامل بطاقة وبطاقات تعريفية", s: S.badge, t: 1, img: "lanyards.jpg", r: "يعرّف الحضور بفريقك وينظّم الدخول." },
      rollup:      { n: "رول أب", s: S.sign, t: 1, img: "rollup.jpg", r: "سهل الحمل والتركيب، ينقل رسالتك في أي مكان." },
      stickers:    { n: "ستكرات زجاج وجدران", s: S.sign, t: 1, d: [60, 60, "سم"], r: "تحوّل الزجاج والجدران الفارغة إلى مساحة تعرّف بك." },
      storefront:  { n: "لوحة واجهة", s: S.sign, t: 3, d: [300, 100, "سم"], r: "أول ما يراه المارّ، وتعمل لصالحك على مدار الساعة." },
      backdrop:    { n: "باك دروب", s: S.subl, t: 2, img: "backdrop.jpg", r: "خلفية للمنصّة والتصوير تظهر في كل صورة تُلتقط." },
      featherflag: { n: "أعلام ريشية", s: S.subl, t: 1, img: "feather-flag.jpg", r: "تلفت الانتباه من بعيد عند المدخل أو على الطريق." },
      deskflag:    { n: "أعلام مكتبية", s: S.subl, t: 1, img: "desk-flag-gold.jpg", r: "لمسة رسمية لطاولات الاستقبال والاجتماعات." },
      sash:        { n: "وشاحات مطبوعة", s: S.subl, t: 1, img: "sash.jpg", r: "تذكار شخصي للخرّيجين أو علامة مميزة للمنظّمين." },
    };
    // Logo mockup with size marks, for products without a photo
    const mock = ([w, h, u]) => {
      const ar = Math.min(Math.max(w / h, 0.62), 3.2);
      return `<span class="adv-ph"><span class="ph-post" style="--ar:${ar}">`
        + `<img src="assets/img/logo-mark-dark.png" alt="">`
        + `<i class="ph-dim ph-w"><b>${w} ${u}</b></i><i class="ph-dim ph-h"><b>${h} ${u}</b></i>`
        + `</span></span>`;
    };
    // Goal -> products in order of relevance
    const GOAL = {
      opening:  ["storefront", "featherflag", "rollup", "stickers", "cards", "packaging", "tote", "tumbler", "tshirt", "brochure"],
      expo:     ["backdrop", "rollup", "lanyard", "tote", "featherflag", "brochure", "tshirt", "cap", "tumbler", "deskflag"],
      team:     ["tshirt", "uniform", "cap", "lanyard", "cards", "tumbler", "mug"],
      gifts:    ["giftbox", "tumbler", "mug", "tote", "pouch", "deskflag", "cards"],
      grad:     ["sash", "backdrop", "pouch", "mug", "tote", "rollup", "deskflag", "cap"],
      identity: ["identity", "cards", "stationery", "packaging", "storefront", "stickers", "tshirt", "brochure"],
    };
    // Business type -> extra weight
    const BIZ = {
      cafe:    { packaging: 4, tumbler: 3, mug: 3, tshirt: 2, cap: 2, stickers: 2, storefront: 2 },
      company: { cards: 3, stationery: 3, deskflag: 3, giftbox: 2, lanyard: 2, mug: 1, brochure: 1 },
      shop:    { packaging: 4, tote: 3, pouch: 3, stickers: 2, storefront: 2, cards: 1 },
      school:  { sash: 4, lanyard: 3, tshirt: 2, cap: 1, backdrop: 1, mug: 1 },
      gov:     { deskflag: 4, lanyard: 3, backdrop: 2, giftbox: 2, rollup: 1, stationery: 1 },
      sport:   { tshirt: 4, cap: 3, featherflag: 2, tumbler: 2, backdrop: 1, sash: 1 },
    };

    const label = (name) => advForm.querySelector(`input[name="${name}"]:checked`)?.nextElementSibling.textContent.trim();
    const pick = (name) => advForm.querySelector(`input[name="${name}"]:checked`)?.value;
    let current = [];
    let shown = false;

    const suggest = (biz, goal, budget) => {
      const score = {};
      GOAL[goal].forEach((k, i) => { score[k] = (score[k] || 0) + (12 - i); });
      Object.entries(BIZ[biz]).forEach(([k, w]) => { score[k] = (score[k] || 0) + w * 2; });
      Object.keys(score).forEach((k) => {
        const t = P[k].t;
        if (budget === "low") { if (t === 3) delete score[k]; else if (t === 2) score[k] -= 4; }
        if (budget === "high" && t === 3) score[k] += 5;
      });
      return Object.entries(score).filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => k);
    };

    const render = () => {
      const biz = pick("biz"), goal = pick("goal"), budget = pick("budget");
      if (!biz || !goal) return;
      current = suggest(biz, goal, budget);
      const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
      advOut.innerHTML = `
        <div class="adv-head">
          <div><h3>اقتراحاتنا لك</h3><p>${esc(label("biz"))} · ${esc(label("goal"))} · ميزانية ${esc(label("budget"))}</p></div>
        </div>
        <ol class="adv-list">${current.map((k, i) => {
          const p = P[k];
          const media = p.img
            ? `<img src="assets/img/products/${p.img}" alt="" loading="lazy">`
            : mock(p.d || [1080, 1080, "بكسل"]);
          return `<li class="adv-item" style="animation-delay:${i * 60}ms">
            <figure>${media}</figure>
            <div><small>${esc(p.s)}</small><h4>${esc(p.n)}</h4><p>${esc(p.r)}</p></div>
          </li>`;
        }).join("")}</ol>
        <div class="adv-cta">
          <a class="btn btn-yellow" href="#contact" id="advSend">
            <svg class="i" aria-hidden="true"><use href="#i-wa"/></svg> اطلب عرض سعر لهذه المنتجات
          </a>
          <p>نراجع اقتراحاتك ونرسل لك عرضاً مناسباً لكمياتك وموعدك.</p>
        </div>`;
      document.getElementById("advSend").addEventListener("click", () => {
        select.value = P[current[0]].s;
        select.classList.remove("invalid");
        form.elements.details.value =
          `من مستشار المنتجات (${label("biz")} · ${label("goal")} · ميزانية ${label("budget")}):\n` +
          current.map((k) => `- ${P[k].n}`).join("\n") + "\n";
        setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700);
      });
    };
    advForm.addEventListener("change", () => {
      render();
      if (!shown && current.length) {
        shown = true;
        if (window.innerWidth <= 1080) advOut.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    advForm.addEventListener("submit", (e) => e.preventDefault());
  }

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
