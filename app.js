(function () {
  "use strict";

  const cfg = window.SITE_CONFIG || {};

  /* ------------------------------------------------------------------------
     0. Fast Cinematic Scroll-Reveal, Subtle Statue Parallax & Count-Up
  ------------------------------------------------------------------------ */
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReduced) {
    document.documentElement.classList.add("js-motion");

    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    if (revealEls.length && "IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );

      revealEls.forEach((el) => revealObserver.observe(el));

      // Safety fallback: reveal anything already above viewport on fast flick scrolls
      const checkAboveFold = () => {
        const vh = window.innerHeight || 800;
        revealEls.forEach((el) => {
          if (!el.classList.contains("is-revealed")) {
            const rect = el.getBoundingClientRect();
            if (rect.top < vh * 0.96) {
              el.classList.add("is-revealed");
              revealObserver.unobserve(el);
            }
          }
        });
      };
      window.addEventListener("scroll", checkAboveFold, { passive: true });
      setTimeout(checkAboveFold, 120);
    } else {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    }

    // Crisp fast count-up for real audience metrics (238 mil, 169 mil, 75 mil)
    const countEls = Array.from(document.querySelectorAll("[data-count-to]"));
    if (countEls.length && "IntersectionObserver" in window) {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            countObserver.unobserve(el);
            const target = parseInt(el.getAttribute("data-count-to") || "0", 10);
            const suffix = el.getAttribute("data-count-suffix") || "";
            const duration = 680;
            const start = performance.now();
            const tick = (now) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              el.textContent = Math.max(1, Math.round(target * eased)) + suffix;
              if (t < 1) requestAnimationFrame(tick);
              else el.textContent = target + suffix;
            };
            requestAnimationFrame(tick);
          });
        },
        { threshold: 0.25 }
      );
      countEls.forEach((el) => countObserver.observe(el));
    }

    // Ambient floating Roman-temple golden dust motes / subtle embers (60fps lightweight canvas)
    const emberCanvas = document.getElementById("ember-canvas");
    if (emberCanvas && emberCanvas.getContext) {
      const ctx = emberCanvas.getContext("2d");
      let width = 0;
      let height = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let particles = [];
      let rafId = null;

      const palette = [
        [255, 244, 204], // champagne highlight
        [238, 216, 141], // forged gold
        [201, 154, 67]   // antique bronze
      ];

      function makeParticle(randomY) {
        const color = palette[Math.floor(Math.random() * palette.length)];
        const radius = 0.8 + Math.random() * 2.1;
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : height + 12 + Math.random() * 60,
          r: radius,
          vy: -(0.18 + Math.random() * 0.42),
          vx: (Math.random() - 0.5) * 0.2,
          swayAmp: 0.2 + Math.random() * 0.55,
          swaySpeed: 0.004 + Math.random() * 0.008,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: 0.22 + Math.random() * 0.46,
          pulseSpeed: 0.012 + Math.random() * 0.02,
          color: color
        };
      }

      function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        emberCanvas.width = Math.floor(width * dpr);
        emberCanvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = width < 640 ? 28 : 44;
        if (particles.length !== targetCount) {
          particles = Array.from({ length: targetCount }, () => makeParticle(true));
        }
      }

      let frame = 0;
      function drawEmbers() {
        frame += 1;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.y += p.vy;
          p.x += p.vx + Math.sin(frame * p.swaySpeed + p.phase) * p.swayAmp;

          if (p.y < -16) {
            particles[i] = makeParticle(false);
            continue;
          }
          if (p.x < -12) p.x = width + 10;
          if (p.x > width + 12) p.x = -10;

          const twinkle = 0.65 + 0.35 * Math.sin(frame * p.pulseSpeed + p.phase);
          const alpha = p.baseAlpha * twinkle;
          const [r, g, b] = p.color;

          // Soft warm halo
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
          grad.addColorStop(0, "rgba(" + r + "," + g + "," + b + "," + alpha.toFixed(3) + ")");
          grad.addColorStop(0.45, "rgba(" + r + "," + g + "," + b + "," + (alpha * 0.38).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = requestAnimationFrame(drawEmbers);
      }

      resizeCanvas();
      drawEmbers();
      window.addEventListener("resize", resizeCanvas, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && !rafId) {
          drawEmbers();
        }
      });
    }

    // Subtle GPU-accelerated scroll depth on Hero statue wrapper (composes cleanly with img breathe)
    const heroArtwork = document.querySelector(".hero-artwork-wrap");
    if (heroArtwork) {
      let ticking = false;
      const onScrollParallax = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY || 0;
          if (y > 4 && y < 780) {
            heroArtwork.style.transform = "translate3d(0, " + (y * 0.08).toFixed(1) + "px, 0)";
          } else if (y <= 4) {
            heroArtwork.style.transform = "";
          }
          ticking = false;
        });
      };
      window.addEventListener("scroll", onScrollParallax, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     1. Reading Progress Bar (Top 2px Forged Gold Line)
  ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("reading-progress");
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     2. Checkout URL + Automatic UTM / Source Passthrough to Hotmart
  ------------------------------------------------------------------------ */
  function buildCheckoutUrl() {
    const base = cfg.checkoutUrl || "https://pay.hotmart.com/T105556149G";
    try {
      const current = new URLSearchParams(window.location.search);
      const target = new URL(base);
      ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach((key) => {
        const val = current.get(key);
        if (val) target.searchParams.set(key, val);
      });
      if (!target.searchParams.get("src") && current.get("utm_source")) {
        target.searchParams.set("src", current.get("utm_source"));
      }
      return target.toString();
    } catch {
      return base;
    }
  }

  const checkoutUrl = buildCheckoutUrl();
  document.querySelectorAll("[data-checkout-link]").forEach((el) => {
    el.setAttribute("href", checkoutUrl);
  });

  if (cfg.priceCash) {
    document.querySelectorAll("[data-price-cash]").forEach((el) => {
      el.textContent = cfg.priceCash;
    });
  }
  if (cfg.priceInstallments) {
    document.querySelectorAll("[data-price-installments]").forEach((el) => {
      el.textContent = cfg.priceInstallments;
    });
  }

  // Optional VSL Player (only renders if cfg.vslEmbedUrl is provided)
  if (cfg.vslEmbedUrl) {
    const vslSlot = document.getElementById("hero-vsl-slot");
    const vslMount = document.getElementById("hero-vsl-mount");
    if (vslSlot && vslMount) {
      const iframe = document.createElement("iframe");
      iframe.src = cfg.vslEmbedUrl;
      iframe.title = "Apresentação — Manual Estoicismo Para Uma Vida Moderna";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      vslMount.appendChild(iframe);
      vslSlot.classList.add("is-active");
    }
  }

  if (cfg.supportEmail) {
    const supportLine = document.getElementById("support-line");
    const privacyContact = document.getElementById("privacy-contact");
    if (supportLine) {
      supportLine.innerHTML =
        'Suporte ao comprador: <a href="mailto:' +
        cfg.supportEmail +
        '" style="color:#fae8ab;text-decoration:underline;">' +
        cfg.supportEmail +
        "</a> · Reembolsos garantidos pela Hotmart.";
    }
    if (privacyContact) {
      privacyContact.textContent =
        "Para dúvidas ou pedidos relacionados à LGPD, entre em contato pelo e-mail " +
        cfg.supportEmail +
        " ou pela Central de Compradores da Hotmart.";
    }
  }

  /* ------------------------------------------------------------------------
     3. Interactive "Veja o Manual por Dentro" (5 Real Pages)
  ------------------------------------------------------------------------ */
  const previewPages = [
    {
      metaLeft: "Capítulo 2 · A Dicotomia do Controle",
      metaRight: "Pág. 17–18 de 48",
      html: `
        <h3 class="manuscript-title">O que depende de você (e o que não)</h3>
        <blockquote class="manuscript-quote">
          “Algumas coisas dependem de nós, outras não. Dependem de nós nossas opiniões, impulsos, desejos e aversões. Não dependem o corpo, os bens, a reputação e os cargos.” — Epicteto
        </blockquote>
        <div class="ms-grid-2">
          <div class="ms-box-gold">
            <h4>Depende de você</h4>
            <ul class="ms-list">
              <li>Suas opiniões e julgamentos</li>
              <li>Suas escolhas e seus valores</li>
              <li>Suas atitudes e seu esforço</li>
            </ul>
          </div>
          <div class="ms-box-dark">
            <h4>NÃO depende de você</h4>
            <ul class="ms-list">
              <li>O que os outros pensam ou fazem</li>
              <li>O passado, o futuro e o resultado final</li>
              <li>Trânsito, economia, clima e a morte</li>
            </ul>
          </div>
        </div>
        <div class="ms-callout">
          Olhe de novo a segunda lista. <strong>Quase tudo o que tira o seu sono está nela.</strong> A dicotomia devolve seu poder para onde ele realmente está: dentro de você.
        </div>
      `
    },
    {
      metaLeft: "Capítulo 2 · Ferramenta Prática",
      metaRight: "Pág. 22 de 48",
      html: `
        <h3 class="manuscript-title">O exercício dos 60 segundos</h3>
        <p style="margin:0 0 12px; color:#c8c4bc; font-size:0.92rem;">Quando algo der errado, faça estas três perguntas, nessa ordem. Leva menos de um minuto:</p>
        <div class="ms-grid-3">
          <div class="ms-step">
            <span class="ms-num">1</span>
            <h4>Isso depende de mim?</h4>
            <p>Se a resposta for não — solta. Não vale sua energia nem sua manhã arruinada. Se for sim, vá para a próxima.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">2</span>
            <h4>O que posso fazer?</h4>
            <p>Não filosofa, não rumina. Liste uma, duas ou três ações concretas que você pode executar hoje, com o que tem.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">3</span>
            <h4>Vou fazer ou não vou?</h4>
            <p>Se vai, faz. Se não vai, para de pensar nisso. Ruminar sobre o que decidiu não fazer é desgaste sem solução.</p>
          </div>
        </div>
        <div class="ms-callout">
          Parece simples demais. É. E é exatamente por isso que funciona — separa o problema real do turbilhão mental.
        </div>
      `
    },
    {
      metaLeft: "Capítulo 3 · Domando a Mente",
      metaRight: "Pág. 25 de 48",
      html: `
        <h3 class="manuscript-title">Emoção bruta vs. julgamento</h3>
        <blockquote class="manuscript-quote">
          “Tira o julgamento, e some o ‘fui ferido’. Tira o ‘fui ferido’, e some a ferida.” — Marco Aurélio
        </blockquote>
        <div class="ms-grid-2">
          <div class="ms-box-dark">
            <h4>1. Acontece o evento</h4>
            <p style="margin:0; font-size:0.88rem; color:#c8c4bc;">Alguém te critica ou provoca. Na prática, são apenas sons e palavras.</p>
          </div>
          <div class="ms-box-dark">
            <h4>2. Reação automática</h4>
            <p style="margin:0; font-size:0.88rem; color:#c8c4bc;">Coração acelera, corpo tensiona. É biológico — não dá para impedir.</p>
          </div>
          <div class="ms-box-gold">
            <h4>3. O Julgamento (aqui mora o treino)</h4>
            <p style="margin:0; font-size:0.88rem; color:#f3e8ce;">“Esse cara me desrespeitou.” É nesse intervalo curto que o estoico assume o comando.</p>
          </div>
          <div class="ms-box-dark">
            <h4>4. Resposta escolhida</h4>
            <p style="margin:0; font-size:0.88rem; color:#c8c4bc;">Em vez de explodir no piloto automático, você decide com firmeza e lucidez.</p>
          </div>
        </div>
      `
    },
    {
      metaLeft: "Capítulo 3 · Base Histórica e Científica",
      metaRight: "Pág. 28 de 48",
      html: `
        <h3 class="manuscript-title">Quando o estoicismo encontra a psicologia</h3>
        <p style="margin:0 0 12px; color:#c8c4bc; font-size:0.92rem;">A psicologia cognitiva moderna nasceu diretamente da leitura dos estoicos:</p>
        <div class="ms-grid-3">
          <div class="ms-step">
            <span class="ms-num">I</span>
            <h4>Epicteto (50 d.C.)</h4>
            <p>Mapeou que o sofrimento nasce da opinião sobre os eventos, não dos eventos em si.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">II</span>
            <h4>Albert Ellis (1950s)</h4>
            <p>Lendo Epicteto, fundou a Terapia Racional Emotiva para resultados práticos no presente.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">III</span>
            <h4>Aaron Beck (TCC)</h4>
            <p>Desenvolveu a Terapia Cognitivo-Comportamental — hoje padrão mundial com milhares de estudos.</p>
          </div>
        </div>
        <div class="ms-callout">
          Dois mil anos antes da neurociência moderna, os estoicos observaram a própria mente com rigor cirúrgico. E acertaram.
        </div>
      `
    },
    {
      metaLeft: "Capítulo 6 · A Prática Diária",
      metaRight: "Pág. 43 de 48",
      html: `
        <h3 class="manuscript-title">A manhã estoica (5 minutos)</h3>
        <p style="margin:0 0 12px; color:#c8c4bc; font-size:0.92rem;">Antes de pegar o celular e deixar o mundo invadir sua mente, Marco Aurélio se posicionava pensando em três coisas:</p>
        <div class="ms-grid-3">
          <div class="ms-step">
            <span class="ms-num">1</span>
            <h4>O dia que começa</h4>
            <p>“Hoje vou encontrar gente difícil e imprevistos. Tudo bem. Estou preparado.” Você antecipa o caos.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">2</span>
            <h4>As tarefas reais</h4>
            <p>“O que faz parte de uma vida bem vivida hoje e o que é só distração?” Você define o rumo antes do dia.</p>
          </div>
          <div class="ms-step">
            <span class="ms-num">3</span>
            <h4>O fato de estar vivo</h4>
            <p>“Acordei. Outros não acordaram. Não vou desperdiçar este dia com reclamações.”</p>
          </div>
        </div>
        <div class="ms-callout">
          Cinco minutos antes das notícias. Cinco minutos para você se posicionar antes que o dia te posicione.
        </div>
      `
    }
  ];

  let activeIdx = 0;
  const stage = document.getElementById("preview-stage");
  const tabs = document.querySelectorAll(".preview-tab");
  const counter = document.getElementById("preview-counter");
  const prevBtn = document.getElementById("prev-page-btn");
  const nextBtn = document.getElementById("next-page-btn");

  function showPreview(index) {
    activeIdx = (index + previewPages.length) % previewPages.length;
    const item = previewPages[activeIdx];
    if (stage) {
      stage.innerHTML =
        '<div class="manuscript-meta"><span>' +
        item.metaLeft +
        "</span><span>" +
        item.metaRight +
        "</span></div>" +
        item.html;
    }
    tabs.forEach((tab, i) => {
      const active = i === activeIdx;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (counter) {
      counter.textContent = "Prévia " + (activeIdx + 1) + " de " + previewPages.length;
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      showPreview(parseInt(tab.getAttribute("data-page") || "0", 10));
    });
  });
  if (prevBtn) prevBtn.addEventListener("click", () => showPreview(activeIdx - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => showPreview(activeIdx + 1));

  /* ------------------------------------------------------------------------
     4. Accordions (Chapters & Warm Parchment FAQ)
  ------------------------------------------------------------------------ */
  document.querySelectorAll(".chapter-trigger, .faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const parent = trigger.parentElement;
      if (!parent) return;
      const open = parent.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ------------------------------------------------------------------------
     5. Legal Modals
  ------------------------------------------------------------------------ */
  function closeModals() {
    document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => m.classList.remove("is-open"));
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById("modal-" + btn.getAttribute("data-open-modal"));
      if (modal) {
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
      }
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => btn.addEventListener("click", closeModals));
  document.querySelectorAll(".modal-backdrop").forEach((b) => {
    b.addEventListener("click", (e) => {
      if (e.target === b) closeModals();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModals();
  });

  /* ------------------------------------------------------------------------
     6. Smart Sticky Bottom Dock (Hidden over Hero, Offer, and Footer)
  ------------------------------------------------------------------------ */
  const dock = document.getElementById("sticky-dock");
  const hero = document.getElementById("hero");
  const offer = document.getElementById("oferta");
  const footer = document.getElementById("footer");

  if (dock && hero && "IntersectionObserver" in window) {
    let heroOn = true;
    let offerOn = false;
    let footerOn = false;

    const syncDock = () => {
      const show = !heroOn && !offerOn && !footerOn;
      dock.classList.toggle("is-visible", show);
      dock.setAttribute("aria-hidden", show ? "false" : "true");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === hero) heroOn = entry.isIntersecting;
          if (entry.target === offer) offerOn = entry.isIntersecting;
          if (entry.target === footer) footerOn = entry.isIntersecting;
        });
        syncDock();
      },
      { threshold: 0.1 }
    );

    observer.observe(hero);
    if (offer) observer.observe(offer);
    if (footer) observer.observe(footer);
  }

  /* ------------------------------------------------------------------------
     7. Optional Free Analytics (Microsoft Clarity & Meta Pixel)
  ------------------------------------------------------------------------ */
  if (cfg.clarityProjectId) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", cfg.clarityProjectId);
  }

  if (cfg.metaPixelId) {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", cfg.metaPixelId);
    window.fbq("track", "PageView");
    document.querySelectorAll("[data-checkout-link]").forEach((el) => {
      el.addEventListener("click", () => {
        if (window.fbq) window.fbq("track", "InitiateCheckout", { value: 29.9, currency: "BRL" });
      });
    });
  }
})();
