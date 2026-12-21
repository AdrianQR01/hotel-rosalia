/* =========================================================
   Hotel Rosalía de Castro — interacciones y animaciones
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmtEuro = (n) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------------------------------------------------------
     Toast
     --------------------------------------------------------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 3800);
  }

  /* ---------------------------------------------------------
     Cabecera, barra de progreso, menú móvil y parallax
     --------------------------------------------------------- */
  function initChrome() {
    const header = $("#siteHeader");
    const bar = $("#progressBar");
    const heroBg = $(".hero-bg");
    const hero = $(".hero");
    let ticking = false;

    function onScroll() {
      const y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("scrolled", y > 30);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (docH > 0 ? Math.min(100, (y / docH) * 100) : 0) + "%";
      if (heroBg && hero && !reduceMotion) {
        const h = hero.offsetHeight;
        if (y < h + 100) heroBg.style.setProperty("--py", (y * 0.22).toFixed(1) + "px");
      }
      ticking = false;
    }
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true }
    );
    onScroll();

    const toggle = $("#menuToggle");
    const nav = $("#nav");
    if (toggle && nav) {
      const close = () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menú");
      };
      toggle.addEventListener("click", () => {
        const open = !nav.classList.contains("is-open");
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      });
      $$("a", nav).forEach((a) => a.addEventListener("click", close));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") close();
      });
      document.addEventListener("click", (e) => {
        if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) close();
      });
    }
  }

  /* ---------------------------------------------------------
     Reveal al hacer scroll
     --------------------------------------------------------- */
  function initReveal() {
    const els = $$("[data-reveal]");
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------
     Contadores de cifras
     --------------------------------------------------------- */
  function initCounters() {
    const nums = $$("[data-count]");
    if (!nums.length) return;
    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const suffix = el.dataset.suffix || "";
      const dur = 1600;
      const t0 = performance.now();
      const text = (v) =>
        v.toLocaleString("es-ES", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
      if (reduceMotion) {
        el.textContent = text(target);
        return;
      }
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = text(target * eased);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = text(target);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            run(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    nums.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------
     Carta — filtros de categorías
     --------------------------------------------------------- */
  function initMenu() {
    const chips = $$(".menu-chips .chip");
    const cats = $$(".menu-cat");
    if (!chips.length || !cats.length) return;
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (chip.classList.contains("is-active")) return;
        chips.forEach((c) => {
          c.classList.remove("is-active");
          c.setAttribute("aria-pressed", "false");
        });
        chip.classList.add("is-active");
        chip.setAttribute("aria-pressed", "true");
        const filter = chip.dataset.filter;
        cats.forEach((cat) => {
          const name = cat.dataset.cat;
          const show =
            filter === "all" ||
            name === filter ||
            (filter === "bebidas" && name.indexOf("bebidas") === 0);
          cat.classList.remove("is-entering");
          if (show) {
            cat.classList.remove("is-hidden");
            void cat.offsetWidth; // reinicia la animación
            cat.classList.add("is-entering");
          } else {
            cat.classList.add("is-hidden");
          }
        });
      });
    });
  }

  /* ---------------------------------------------------------
     Actividades — itinerario semanal
     --------------------------------------------------------- */
  const ACTIVITIES = {
    lunes: [
      { time: "09:00", title: "Desayuno de la casa", place: "Comedor", desc: "Buffet con producto gallego, café de especialidad y repostería casera." },
      { time: "11:00", title: "Paseo entre viñedos", place: "Jardines", desc: "Ruta guiada por los jardines y los olivos centenarios del pazo." },
      { time: "17:30", title: "Taller de galletas", place: "Cocina", desc: "Para los más pequeños de la casa. Después nos las comemos todos." },
      { time: "20:30", title: "Cena de bienvenida", place: "Comedor", desc: "Menú de temporada con la carta del hotel y una copa de la casa." },
    ],
    martes: [
      { time: "09:00", title: "Desayuno de la casa", place: "Comedor", desc: "Empieza el día sin prisa, con vistas al jardín." },
      { time: "10:30", title: "Yoga en la terraza", place: "Terraza", desc: "Sesión suave al aire libre para todos los niveles." },
      { time: "13:00", title: "Vermú y conservas", place: "Jardín", desc: "Maridaje gallego para abrir el apetito antes de comer." },
      { time: "19:00", title: "Cata de vinos de la comarca", place: "Bodega", desc: "Cinco referencias de las Rías Baixas guiadas por nuestro sumiller." },
      { time: "21:30", title: "Cine de verano", place: "Patio", desc: "Un clásico en pantalla grande bajo las estrellas." },
    ],
    miercoles: [
      { time: "09:00", title: "Desayuno de la casa", place: "Comedor", desc: "Zumos naturales, fruta de temporada y café recién hecho." },
      { time: "11:00", title: "Ruta a pie a la cascada", place: "Punto de encuentro", desc: "Seis kilómetros con guía por los senderos cercanos al hotel." },
      { time: "16:30", title: "Merienda gallega", place: "Salón", desc: "Café, tarta casera y una buena conversación junto a la chimenea." },
      { time: "20:30", title: "Noche de tapas", place: "Terraza", desc: "Tapeo libre con una selección de las especialidades de la carta." },
    ],
    jueves: [
      { time: "09:00", title: "Desayuno de la casa", place: "Comedor", desc: "Bufé completo para coger fuerzas." },
      { time: "12:00", title: "Paseo en bicicleta", place: "Recepción", desc: "Bicicletas gratuitas para recorrer los alrededores del valle." },
      { time: "17:30", title: "Taller de cocina gallega", place: "Cocina", desc: "Aprende a preparar la empanada y el postre del día con nuestro chef." },
      { time: "20:00", title: "Música en directo", place: "Terraza", desc: "Un dúo acústico acompaña la puesta de sol." },
      { time: "21:00", title: "Cena maridada", place: "Comedor", desc: "Cinco platos de la carta con vinos de la tierra." },
    ],
    viernes: [
      { time: "09:00", title: "Desayuno de la casa", place: "Comedor", desc: "El mejor plan para abrir el fin de semana." },
      { time: "12:30", title: "Cata de quesos gallegos", place: "Bodega", desc: "Quesos de pastoreo con miel y nueces de la zona." },
      { time: "17:00", title: "Té y lectura", place: "Biblioteca", desc: "Tés e infusiones con pastas caseras en el salón de la chimenea." },
      { time: "20:30", title: "Cena de temporada", place: "Comedor", desc: "La carta completa, con sugerencia del chef y servicio a la mesa." },
      { time: "22:30", title: "Observación de estrellas", place: "Pradera", desc: "Con telescopio y guía para descubrir el cielo de Galicia." },
    ],
    sabado: [
      { time: "09:30", title: "Desayuno sin prisa", place: "Comedor", desc: "Buffet largo hasta las 11:30 con café, bizcocho y fruta fresca." },
      { time: "12:00", title: "Picnic en la pradera", place: "Jardines", desc: "Cesta con productos locales para disfrutar a tu aire." },
      { time: "17:30", title: "Sesión de spa y sauna", place: "Spa", desc: "Circuito de agua, sauna de madera y sala de descanso." },
      { time: "20:00", title: "Música en directo", place: "Terraza", desc: "Concierto acústico con vistas al atardecer." },
      { time: "21:00", title: "Cena de gala", place: "Comedor", desc: "Menú especial de sábado con entrante, principal y postre." },
      { time: "23:00", title: "Copas bajo las estrellas", place: "Patio", desc: "Cócteles de autor y brasas suaves para cerrar la jornada." },
    ],
    domingo: [
      { time: "10:00", title: "Desayuno tardío", place: "Comedor", desc: "Brunch con tortitas, fruta, embutidos y café de especialidad." },
      { time: "11:30", title: "Ruta de los faros", place: "Punto de encuentro", desc: "Excursión guiada por la costa, con parada para tomar un café." },
      { time: "17:00", title: "Té y lectura", place: "Biblioteca", desc: "Últimas horas de calma antes de volver a casa." },
      { time: "20:30", title: "Cena tranquila", place: "Comedor", desc: "Cena ligera de domingo con lo mejor de la carta." },
    ],
  };
  const DAY_LABELS = {
    lunes: "Lunes",
    martes: "Martes",
    miercoles: "Miércoles",
    jueves: "Jueves",
    viernes: "Viernes",
    sabado: "Sábado",
    domingo: "Domingo",
  };
  const DAY_KEYS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

  function initActivities() {
    const list = $("#timeline");
    const title = $("#dayTitle");
    const sub = $("#daySub");
    const chips = $$(".day-chips .chip");
    if (!list || !title || !sub || !chips.length) return;

    function render(day, isToday) {
      const items = ACTIVITIES[day] || [];
      title.textContent = DAY_LABELS[day] || day;
      sub.textContent = (isToday ? "Hoy · " : "") + items.length + " actividades";
      list.innerHTML = "";
      items.forEach((it, i) => {
        const li = document.createElement("li");
        li.className = "tl-item";
        li.style.setProperty("--i", i);
        const time = document.createElement("span");
        time.className = "tl-time";
        time.textContent = it.time;
        const dot = document.createElement("span");
        dot.className = "tl-dot";
        dot.setAttribute("aria-hidden", "true");
        const card = document.createElement("div");
        card.className = "tl-card";
        const top = document.createElement("div");
        top.className = "tl-top";
        const h4 = document.createElement("h4");
        h4.textContent = it.title;
        const place = document.createElement("span");
        place.className = "tl-place";
        place.textContent = it.place;
        top.append(h4, place);
        const p = document.createElement("p");
        p.textContent = it.desc;
        card.append(top, p);
        li.append(time, dot, card);
        list.appendChild(li);
      });
    }

    const today = DAY_KEYS[new Date().getDay()];
    let current = today;
    chips.forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.day === current);
      chip.setAttribute("aria-pressed", String(chip.dataset.day === current));
      chip.addEventListener("click", () => {
        if (chip.dataset.day === current) return;
        current = chip.dataset.day;
        chips.forEach((c) => {
          const on = c === chip;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", String(on));
        });
        render(current, false);
      });
    });
    render(current, true);
  }

  /* ---------------------------------------------------------
     Reservar estancia
     --------------------------------------------------------- */
  function initBooking() {
    const form = $("#bookingForm");
    if (!form) return;
    const entrada = $("#entrada");
    const salida = $("#salida");
    const adultos = $("#adultos");
    const ninos = $("#ninos");
    const hab = $("#habitacion");
    const extras = $$('input[name="extra"]', form);
    const sumRoom = $("#sumRoom");
    const sumDates = $("#sumDates");
    const sumLines = $("#sumLines");
    const sumTotal = $("#sumTotal");
    const success = $("#bookingSuccess");
    const summary = $("#bookingSummary");
    const submitBtn = $(".booking-submit", form);

    // salida mínima = entrada + 1 día
    function syncMinSalida() {
      if (entrada.value) {
        const d = new Date(entrada.value + "T00:00:00");
        d.setDate(d.getDate() + 1);
        salida.min = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
        if (salida.value && salida.value <= entrada.value) salida.value = "";
      } else {
        salida.removeAttribute("min");
      }
    }

    const todayStr = (() => {
      const t = new Date();
      return t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate());
    })();
    entrada.min = todayStr;
    salida.min = todayStr;

    function dateObj(v) {
      return v ? new Date(v + "T00:00:00") : null;
    }
    function nightsCount() {
      const a = dateObj(entrada.value);
      const b = dateObj(salida.value);
      if (!a || !b || b <= a) return 0;
      return Math.round((b - a) / 86400000);
    }
    function fmtDate(v, short) {
      const d = dateObj(v);
      if (!d) return "";
      return d.toLocaleDateString("es-ES", { day: "numeric", month: short ? "short" : "long" });
    }

    let shownTotal = 0;
    let tweenRaf;
    function tweenTotal(to) {
      const el = sumTotal;
      if (reduceMotion) {
        el.textContent = fmtEuro(to);
        shownTotal = to;
        return;
      }
      const from = shownTotal;
      const t0 = performance.now();
      const dur = 450;
      cancelAnimationFrame(tweenRaf);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const v = from + (to - from) * eased;
        el.textContent = fmtEuro(Math.round(v));
        if (p < 1) tweenRaf = requestAnimationFrame(step);
        else {
          el.textContent = fmtEuro(to);
          shownTotal = to;
        }
      };
      tweenRaf = requestAnimationFrame(step);
    }

    function compute() {
      const nights = nightsCount();
      const roomOpt = hab.options[hab.selectedIndex];
      const rate = parseInt(roomOpt.dataset.price || "0", 10);
      const roomName = roomOpt.dataset.name || roomOpt.textContent;
      const adults = parseInt(adultos.value, 10) || 0;
      const kids = parseInt(ninos.value, 10) || 0;
      const guests = adults + kids;

      sumRoom.textContent = roomName;
      if (!nights) {
        sumDates.textContent = "Elige tus fechas para ver el precio";
        sumLines.innerHTML = '<li class="sum-empty">Sin fechas seleccionadas todavía.</li>';
        tweenTotal(0);
        return null;
      }
      sumDates.textContent =
        fmtDate(entrada.value, false) + " → " + fmtDate(salida.value, false) + " · " + nights +
        (nights === 1 ? " noche" : " noches") + " · " + guests + (guests === 1 ? " huésped" : " huéspedes");

      const lines = [{ label: roomName + " × " + nights + (nights === 1 ? " noche" : " noches"), value: rate * nights }];
      extras.forEach((cb) => {
        if (!cb.checked) return;
        const price = parseInt(cb.dataset.price, 10) || 0;
        const unit = cb.dataset.unit;
        let qty = 1;
        let unitText = "";
        if (unit === "persona-noche") {
          qty = adults * nights;
          unitText = " · " + adults + " pers. × " + nights + " noches";
        } else if (unit === "noche") {
          qty = nights;
          unitText = " · " + nights + " noches";
        } else if (unit === "persona") {
          qty = guests;
          unitText = " · " + guests + (guests === 1 ? " pers." : " pers.");
        }
        lines.push({ label: cb.dataset.label + unitText, value: price * qty });
      });
      const total = lines.reduce((s, l) => s + l.value, 0);
      sumLines.innerHTML = "";
      lines.forEach((l) => {
        const li = document.createElement("li");
        const sp = document.createElement("span");
        sp.textContent = l.label;
        const st = document.createElement("strong");
        st.textContent = fmtEuro(l.value);
        li.append(sp, st);
        sumLines.appendChild(li);
      });
      tweenTotal(total);
      return { nights, roomName, rate, adults, kids, guests, lines, total };
    }

    function setError(fieldId, msg) {
      const input = document.getElementById(fieldId);
      if (!input) return;
      const wrap = input.closest(".field");
      if (!wrap) return;
      const err = $(".field-error", wrap);
      if (msg) {
        wrap.classList.add("has-error");
        input.setAttribute("aria-invalid", "true");
        if (err) err.textContent = msg;
      } else {
        wrap.classList.remove("has-error");
        input.removeAttribute("aria-invalid");
        if (err) err.textContent = "";
      }
    }

    form.addEventListener("input", (e) => {
      if (e.target === entrada) {
        syncMinSalida();
        setError("entrada", "");
      }
      if (e.target === salida) setError("salida", "");
      if (e.target.id === "nombre") setError("nombre", "");
      if (e.target.id === "email") setError("email", "");
      if (e.target.id === "telefono") setError("telefono", "");
      compute();
    });
    form.addEventListener("change", compute);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      let firstBad = null;

      const a = dateObj(entrada.value);
      const b = dateObj(salida.value);
      const today = dateObj(todayStr);
      if (!a) {
        setError("entrada", "Elige la fecha de entrada.");
        ok = false; firstBad = firstBad || entrada;
      } else if (a < today) {
        setError("entrada", "La entrada no puede ser en el pasado.");
        ok = false; firstBad = firstBad || entrada;
      } else setError("entrada", "");

      if (!b) {
        setError("salida", "Elige la fecha de salida.");
        ok = false; firstBad = firstBad || salida;
      } else if (a && b <= a) {
        setError("salida", "La salida debe ser posterior a la entrada.");
        ok = false; firstBad = firstBad || salida;
      } else setError("salida", "");

      const nombre = $("#nombre");
      if (!nombre.value.trim() || nombre.value.trim().length < 2) {
        setError("nombre", "Escribe tu nombre.");
        ok = false; firstBad = firstBad || nombre;
      } else setError("nombre", "");

      const email = $("#email");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
        setError("email", "Escribe un correo válido, por ejemplo nombre@correo.com.");
        ok = false; firstBad = firstBad || email;
      } else setError("email", "");

      const tel = $("#telefono");
      if (tel.value.trim() && !/^[+\d][\d\s().-]{6,}$/.test(tel.value.trim())) {
        setError("telefono", "El teléfono no parece válido.");
        ok = false; firstBad = firstBad || tel;
      } else setError("telefono", "");

      const data = compute();
      if (!ok || !data) {
        if (firstBad) firstBad.focus();
        toast("Revisa los campos marcados en el formulario.");
        return;
      }

      // Construir resumen
      const code = "HR-" + Date.now().toString(36).slice(-5).toUpperCase();
      const msg = $("#mensaje") ? $("#mensaje").value.trim() : "";
      const summaryList = $("#successList");
      summaryList.innerHTML = "";
      const rows = [
        ["Habitación", data.roomName],
        ["Entrada", fmtDate(entrada.value, false) + " · desde las 15:00"],
        ["Salida", fmtDate(salida.value, false) + " · hasta las 12:00"],
        ["Huéspedes", data.adults + " " + (data.adults === 1 ? "adulto" : "adultos") + (data.kids ? " + " + data.kids + (data.kids === 1 ? " niño" : " niños") : "")],
        ["A nombre de", nombre.value.trim()],
        ["Correo", email.value.trim()],
      ];
      if (tel.value.trim()) rows.push(["Teléfono", tel.value.trim()]);
      data.lines.forEach((l) => rows.push([l.label, fmtEuro(l.value)]));
      rows.push(["Total estimado", fmtEuro(data.total)]);
      if (msg) rows.push(["Comentarios", msg]);
      rows.forEach(([k, v]) => {
        const li = document.createElement("li");
        const s = document.createElement("span");
        s.textContent = k;
        const st = document.createElement("strong");
        st.textContent = v;
        li.append(s, st);
        summaryList.appendChild(li);
      });
      const ref = $("#successRef");
      if (ref) ref.textContent = "Referencia de solicitud · " + code;

      // Guardar en el navegador
      try {
        const saved = JSON.parse(localStorage.getItem("hr_reservas") || "[]");
        saved.unshift({
          code,
          room: data.roomName,
          entrada: entrada.value,
          salida: salida.value,
          adults: data.adults,
          kids: data.kids,
          name: nombre.value.trim(),
          email: email.value.trim(),
          phone: tel.value.trim(),
          total: data.total,
          created: new Date().toISOString(),
        });
        localStorage.setItem("hr_reservas", JSON.stringify(saved.slice(0, 20)));
      } catch (err) {
        /* almacenamiento no disponible: seguimos sin guardar */
      }

      form.hidden = true;
      if (summary) summary.hidden = true;
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
      toast("Solicitud de reserva enviada. ¡Gracias, " + nombre.value.trim().split(" ")[0] + "!");
    });

    const again = $("#bookingAgain");
    if (again) {
      again.addEventListener("click", () => {
        form.reset();
        if (success) success.hidden = true;
        form.hidden = false;
        if (summary) summary.hidden = false;
        syncMinSalida();
        compute();
        form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        entrada.focus({ preventScroll: true });
      });
    }

    compute();
  }

  /* ---------------------------------------------------------
     Reseñas — carrusel + formulario
     --------------------------------------------------------- */
  const DEFAULT_REVIEWS = [
    {
      name: "Marta y Luis",
      place: "Vigo",
      rating: 5,
      text: "El desayuno en el jardín y la luz del atardecer desde la terraza son para no olvidar. Volvemos seguro.",
    },
    {
      name: "Carmen R.",
      place: "Santiago de Compostela",
      rating: 5,
      text: "Cuidan cada detalle: la habitación, el trato, la chimenea encendida al llegar. Es como estar en casa, pero mejor.",
    },
    {
      name: "Iago M.",
      place: "A Coruña",
      rating: 5,
      text: "La cena fue espectacular. El risotto de champiñones y la tarta de queso casera merecen el viaje.",
    },
    {
      name: "Sophie L.",
      place: "Burdeos",
      rating: 4,
      text: "Un lugar precioso para desconectar. Los jardines al atardecer y la piscina son pura calma.",
    },
    {
      name: "Andrés y Bea",
      place: "Pontevedra",
      rating: 5,
      text: "Habitación amplia, cama comodísima y un equipo que te hace sentir en familia. Nos quedamos con las ganas de más.",
    },
  ];

  function initReviews() {
    const stage = $("#reviewStage");
    const dotsWrap = $("#reviewDots");
    if (!stage || !dotsWrap) return;

    let stored = [];
    try {
      stored = JSON.parse(localStorage.getItem("hr_resenas") || "[]");
      if (!Array.isArray(stored)) stored = [];
    } catch (err) {
      stored = [];
    }
    let reviews = stored.concat(DEFAULT_REVIEWS);
    let index = 0;
    let timer = null;
    let paused = false;

    function initials(name) {
      return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("");
    }
    function starsHTML(rating) {
      let out = "";
      for (let i = 1; i <= 5; i++) out += '<span class="' + (i <= rating ? "" : "star-off") + '">★</span>';
      return out;
    }
    function renderDots() {
      dotsWrap.innerHTML = "";
      reviews.forEach((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "review-dot" + (i === index ? " is-active" : "");
        b.setAttribute("aria-label", "Ver reseña " + (i + 1) + " de " + reviews.length);
        b.addEventListener("click", () => go(i));
        dotsWrap.appendChild(b);
      });
    }
    function render() {
      const r = reviews[index];
      if (!r) return;
      stage.innerHTML = "";
      const card = document.createElement("article");
      card.className = "review-card";
      const stars = document.createElement("div");
      stars.className = "stars";
      stars.setAttribute("aria-label", "Valoración: " + r.rating + " de 5");
      stars.innerHTML = starsHTML(r.rating);
      const text = document.createElement("p");
      text.className = "review-text";
      text.textContent = "“" + r.text + "”";
      const author = document.createElement("div");
      author.className = "review-author";
      const av = document.createElement("span");
      av.className = "review-avatar";
      av.setAttribute("aria-hidden", "true");
      av.textContent = initials(r.name);
      const info = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = r.name;
      const place = document.createElement("span");
      place.textContent = r.place || "Huésped del hotel";
      info.append(strong, place);
      author.append(av, info);
      card.append(stars, text, author);
      stage.appendChild(card);
      renderDots();
    }
    function go(i) {
      index = (i + reviews.length) % reviews.length;
      render();
      restart();
    }
    function restart() {
      clearInterval(timer);
      if (reduceMotion) return;
      timer = setInterval(() => {
        if (!paused) {
          index = (index + 1) % reviews.length;
          render();
        }
      }, 6500);
    }
    const prev = $("#reviewPrev");
    const next = $("#reviewNext");
    if (prev) prev.addEventListener("click", () => go(index - 1));
    if (next) next.addEventListener("click", () => go(index + 1));
    const area = $(".reviews");
    if (area) {
      area.addEventListener("mouseenter", () => (paused = true));
      area.addEventListener("mouseleave", () => (paused = false));
      area.addEventListener("focusin", () => (paused = true));
      area.addEventListener("focusout", () => (paused = false));
      let sx = 0;
      area.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
      area.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - sx;
          if (Math.abs(dx) > 45) go(dx < 0 ? index + 1 : index - 1);
        },
        { passive: true }
      );
    }

    // Formulario de nueva reseña
    const form = $("#reviewForm");
    if (form) {
      const setErr = (id, msg) => {
        const input = document.getElementById(id);
        if (!input) return;
        const wrap = input.closest(".field");
        const err = wrap ? $(".field-error", wrap) : null;
        if (wrap) wrap.classList.toggle("has-error", !!msg);
        if (msg) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
        if (err) err.textContent = msg || "";
      };
      form.addEventListener("input", (e) => {
        if (e.target.id === "rvNombre") setErr("rvNombre", "");
        if (e.target.id === "rvTexto") setErr("rvTexto", "");
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameEl = $("#rvNombre");
        const placeEl = $("#rvLugar");
        const textEl = $("#rvTexto");
        const ratingEl = $('input[name="rating"]:checked', form);
        let ok = true;
        let firstBad = null;
        if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
          setErr("rvNombre", "Escribe tu nombre.");
          ok = false; firstBad = firstBad || nameEl;
        }
        if (!textEl.value.trim() || textEl.value.trim().length < 12) {
          setErr("rvTexto", "Cuéntanos un poco más (mínimo 12 caracteres).");
          ok = false; firstBad = firstBad || textEl;
        }
        if (!ok) {
          if (firstBad) firstBad.focus();
          return;
        }
        const review = {
          name: nameEl.value.trim(),
          place: placeEl.value.trim() || "Huésped del hotel",
          rating: ratingEl ? parseInt(ratingEl.value, 10) : 5,
          text: textEl.value.trim(),
          date: new Date().toISOString(),
        };
        try {
          const saved = JSON.parse(localStorage.getItem("hr_resenas") || "[]");
          saved.unshift(review);
          localStorage.setItem("hr_resenas", JSON.stringify(saved.slice(0, 20)));
        } catch (err) {
          /* seguimos sin guardar */
        }
        reviews.unshift(review);
        index = 0;
        render();
        restart();
        form.reset();
        toast("¡Gracias por compartir tu experiencia!");
        stage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      });
    }

    render();
    restart();
  }

  /* ---------------------------------------------------------
     Galería de fotos — filtros y visor
     --------------------------------------------------------- */
  function initGallery() {
    const grid = $("#galleryGrid");
    if (!grid) return;
    const cards = $$(".g-card", grid);
    const chips = $$(".gallery-filters .chip");

    // Filtros
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (chip.classList.contains("is-active")) return;
        chips.forEach((c) => {
          const on = c === chip;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", String(on));
        });
        const f = chip.dataset.filter;
        cards.forEach((card) => {
          const show = f === "all" || card.dataset.cat === f;
          if (show) {
            card.style.display = "";
            requestAnimationFrame(() => {
              card.classList.remove("is-hiding");
              card.classList.add("is-visible");
            });
          } else {
            card.classList.add("is-hiding");
            setTimeout(() => {
              if (card.classList.contains("is-hiding")) card.style.display = "none";
            }, 320);
          }
        });
      });
    });

    // Visor
    const lb = $("#lightbox");
    if (!lb) return;
    const lbImg = $("#lbImg");
    const lbCap = $("#lbCaption");
    const lbCount = $("#lbCount");
    let current = 0;
    let visible = [];

    function collect() {
      visible = cards.filter((c) => c.style.display !== "none");
    }
    function show(i) {
      collect();
      if (!visible.length) return;
      current = (i + visible.length) % visible.length;
      const card = visible[current];
      const img = $("img", card);
      lbImg.src = card.dataset.src || (img ? img.src : "");
      lbImg.alt = img ? img.alt : "";
      lbCap.textContent = card.dataset.caption || "";
      lbCount.textContent = current + 1 + " / " + visible.length;
      lbImg.style.animation = "none";
      void lbImg.offsetWidth;
      lbImg.style.animation = "";
    }
    function open(card, i) {
      collect();
      lb.hidden = false;
      document.body.classList.add("no-scroll");
      show(i);
      requestAnimationFrame(() => lb.classList.add("is-open"));
      const closeBtn = $(".lb-close", lb);
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }
    function close() {
      lb.classList.remove("is-open");
      document.body.classList.remove("no-scroll");
      setTimeout(() => {
        lb.hidden = true;
      }, reduceMotion ? 0 : 380);
    }

    cards.forEach((card) => {
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      const img = $("img", card);
      card.setAttribute("aria-label", "Ampliar foto: " + (card.dataset.caption || (img ? img.alt : "")));
      const openThis = () => {
        collect();
        open(card, visible.indexOf(card));
      };
      card.addEventListener("click", openThis);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openThis();
        }
      });
    });

    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", () => show(current - 1));
    $(".lb-next", lb).addEventListener("click", () => show(current + 1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.classList.contains("lb-figure")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
    });
    let touchX = 0;
    lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
    lb.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 45) show(dx < 0 ? current + 1 : current - 1);
      },
      { passive: true }
    );
  }

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initChrome();
    initReveal();
    initCounters();
    initMenu();
    initActivities();
    initBooking();
    initReviews();
    initGallery();
  });
})();
