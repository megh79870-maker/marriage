(() => {
  const books = {
    haldi: {
      title: "Haldi & Mehendi",
      year: "2026 / 27",
      description:
        "Sun-drenched morning rasams bursting with fresh marigolds, organic turmeric, artisan henna corners, and joyful folk music that bring both families together.",
      work: [
        {
          src: "assets/cover-utsav.jpg",
          title: "Kabir & Ananya",
          place: "Marigold Courtyard Haldi, Neemrana \u00b7 240 Guests"
        },
        {
          src: "assets/cover-destination.jpg",
          title: "Arjun & Tara",
          place: "Coastal Mehendi Sundowner, South Goa \u00b7 180 Guests"
        }
      ],
      destinations: [
        { name: "Neemrana & Alwar", note: "15th-century stepwell courtyards bathed in golden morning light" },
        { name: "Jim Corbett, Uttarakhand", note: "Lush riverside lawns ideal for Phoolon Ki Holi & Mehendi melas" },
        { name: "Pushkar, Rajasthan", note: "Rose-garden estates & colorful Kalbeliya folk-art courtyards" },
        { name: "South Goa & Alibaug", note: "Breezy coastal lawns for pastel floral Mehendi brunches" }
      ],
      rasams: [
        {
          title: "Ganesh Sthapana & Mayra (Bhaat)",
          body: "Auspicious morning pooja, traditional Rajasthani/Gujarati Mayra gifts, and sacred brass kalash arrangements."
        },
        {
          title: "Haldi & Phoolon Ki Holi",
          body: "Hammered brass urlis overflowing with marigolds, organic ubtan bowls, dhol beats, and floral-petal showers."
        },
        {
          title: "Mehendi Mela & Folk Carnival",
          body: "Master bridal henna artists, lac-bangle makers, block-print stalls, live chaat counters, and folk dancers."
        },
        {
          title: "Chooda & Kaleera Ceremony",
          body: "Intimate morning bridal ritual styled with heirloom textiles, mogra garlands, and candid documentary film."
        }
      ]
    },
    sangeet: {
      title: "Sangeet",
      year: "2026 / 27",
      description:
        "Electrifying musical nights, grand couple entries, family dance choreography, and royal Baraat processions\u2014staged with concert-grade lighting and palace acoustics.",
      work: [
        {
          src: "assets/work-sangeet.jpg",
          title: "Vikram & Rhea",
          place: "Grand Sangeet Gala, Jaipur \u00b7 500 Guests"
        },
        {
          src: "assets/cover-rajwada.jpg",
          title: "Aarav & Meera",
          place: "Twilight Palace Baraat & Varmala, Udaipur \u00b7 420 Guests"
        }
      ],
      destinations: [
        { name: "Jaipur, Rajasthan", note: "Rambagh Palace & Amer fortresses with grand mirrored dance floors" },
        { name: "Udaipur, Rajasthan", note: "Lake Pichola palace courtyards with illuminated heritage facades" },
        { name: "Jodhpur, Rajasthan", note: "Umaid Bhawan & Mehrangarh-view amphitheatres for concert nights" },
        { name: "Delhi NCR Farmhouses", note: "Glasshouse & sprawling estate stages for 500+ guest Sangeet galas" }
      ],
      rasams: [
        {
          title: "Tilak, Sagaai & Ring Ceremony",
          body: "Formal exchange of rings and shagun platters followed by champagne toasts and live acoustic strings."
        },
        {
          title: "Family Dance Choreography",
          body: "Dedicated choreographers for bride, groom, and family performances with custom audio mixes and LED backdrops."
        },
        {
          title: "Sangeet Gala & Celebrity Live Act",
          body: "Amber chandeliers, cold sparklers, concert sound engineering, and late-night Sufi or Bollywood DJ sets."
        },
        {
          title: "Sehra Bandi, Baraat & Varmala",
          body: "Vintage cars, dhol & brass band processions, safa tying for 200+ guests, and floral-arch Jaimala."
        }
      ]
    },
    reception: {
      title: "Reception",
      year: "2026 / 27",
      description:
        "From sacred golden-hour Vedic Pheras to opulent candlelit banquet receptions\u2014crafted with timeless floral canopies, Michelin-style Indian dining, and effortless hospitality.",
      work: [
        {
          src: "assets/work-reception.jpg",
          title: "Rohan & Elena",
          place: "Candlelit Courtyard Reception, Udaipur \u00b7 280 Guests"
        },
        {
          src: "assets/work-pheras.jpg",
          title: "Raghav & Devika",
          place: "Heritage Mandap & Pheras, Jaipur \u00b7 350 Guests"
        }
      ],
      destinations: [
        { name: "Udaipur & Jodhpur", note: "Royal courtyard banquets under 400 hanging taper candles" },
        { name: "Rishikesh & Mussoorie", note: "Sacred Ganga-side pheras & misty Himalayan estate receptions" },
        { name: "Kumarakom, Kerala", note: "Serene backwater resorts & candlelit lagoon dinners" },
        { name: "Lake Como & Antalya", note: "International palace & villa buyouts with full Indian catering" }
      ],
      rasams: [
        {
          title: "Vedic Pheras & Kanyadaan",
          body: "Hand-carved floral mandaps, brass havan kund setup, pandit audio clarity, and shaded seating for elders."
        },
        {
          title: "Vidaai & Griha Pravesh",
          body: "Emotional marigold-petal sendoff in decorated vintage cars and warm traditional welcome at the groom's home."
        },
        {
          title: "Grand Couple Reception Entry",
          body: "Spotlight orchestral entry, live string quartet, and champagne tower beneath crystal chandeliers."
        },
        {
          title: "Candlelit Banquet & Sufi After-Party",
          body: "Multi-course plated & royal buffet gastronomy, custom cocktail bars, and live qawwali under the stars."
        }
      ]
    }
  };

  const sheetTemplates = {
    destinations: () => `
      <p class="sheet-kicker">Where We Produce</p>
      <h2 class="sheet-title" id="sheetTitle">Signature Indian Wedding Destinations</h2>
      <p class="sheet-lead">
        Our production crew travels across India&rsquo;s most iconic royal palaces, coastal estates, and mountain retreats&mdash;handling venue buyouts, local permits, and 5-star guest logistics.
      </p>
      <div class="dest-grid">
        <div class="dest-card"><strong>Udaipur &amp; Jaipur</strong><span>City Palace, Rambagh, Taj Lake Palace &amp; heritage fort buyouts</span></div>
        <div class="dest-card"><strong>Jodhpur &amp; Jaisalmer</strong><span>Umaid Bhawan, Suryagarh &amp; golden desert fortresses</span></div>
        <div class="dest-card"><strong>South Goa &amp; Alibaug</strong><span>Cliffside coastal mandaps &amp; private sea-facing lawns</span></div>
        <div class="dest-card"><strong>Rishikesh &amp; Jim Corbett</strong><span>Sacred Ganga-side pheras &amp; Himalayan forest resorts</span></div>
        <div class="dest-card"><strong>Kerala Backwaters</strong><span>Kumarakom lagoon estates &amp; spice-garden courtyards</span></div>
        <div class="dest-card"><strong>International Buyouts</strong><span>Lake Como, Antalya, Phuket &amp; Oman with Indian chefs</span></div>
      </div>
      <div style="margin-top: 22px;">
        <button class="submit-btn" type="button" data-open-sheet="inquire">Check Venue Availability</button>
      </div>
    `,
    story: () => `
      <p class="sheet-kicker">The Event House</p>
      <h2 class="sheet-title" id="sheetTitle">Vivaha Atelier &mdash; Our Team</h2>
      <p class="sheet-lead">
        We are an end-to-end Indian marriage event production team. From sacred morning poojas to 500-guest Sangeet concerts, we handle design, hospitality, artists, and backstage cues with calm precision.
      </p>
      <div class="stats-grid">
        <div class="stat-box"><span class="stat-num">140+</span><span class="stat-label">Indian Weddings</span></div>
        <div class="stat-box"><span class="stat-num">18</span><span class="stat-label">On-Site Producers</span></div>
        <div class="stat-box"><span class="stat-num">12</span><span class="stat-label">Destination Cities</span></div>
      </div>
      <div class="quote-card">
        <p>&ldquo;From our Haldi and Mehendi Mela to the midnight Sangeet and Udaipur pheras, every single rasam ran like clockwork while our families just enjoyed.&rdquo;</p>
        <span>&mdash; Aarav &amp; Meera &middot; Udaipur Palace Wedding</span>
      </div>
      <div class="quote-card">
        <p>&ldquo;Their mandap design and guest hospitality blew all 300 guests away. Worth every single rupee.&rdquo;</p>
        <span>&mdash; Arjun &amp; Tara &middot; South Goa Destination Wedding</span>
      </div>
    `,
    packages: () => `
      <p class="sheet-kicker">2026 / 2027 Wedding Seasons</p>
      <h2 class="sheet-title" id="sheetTitle">Wedding Production Packages</h2>
      <p class="sheet-lead">
        Transparent, customizable packages built around your guest count, number of rasams, and destination.
      </p>
      <div class="tier-grid">
        <div class="tier-card">
          <h3 class="tier-name">Rasam &amp; Day-Of</h3>
          <span class="tier-price">Timeline &amp; Execution</span>
          <ul class="tier-list">
            <li>Master rasam &amp; vendor schedule</li>
            <li>Baraat &amp; Varmala cue management</li>
            <li>Guest RSVP &amp; hotel check-in desk</li>
            <li>5 on-site event coordinators</li>
          </ul>
        </div>
        <div class="tier-card featured">
          <h3 class="tier-name">Full Vivaha Design</h3>
          <span class="tier-price">Most Popular &middot; Complete Wedding</span>
          <ul class="tier-list">
            <li>3D mandap, Haldi &amp; Sangeet decor</li>
            <li>End-to-end venue &amp; artist booking</li>
            <li>Choreography, folk &amp; DJ production</li>
            <li>12-member production &amp; hospitality crew</li>
          </ul>
        </div>
        <div class="tier-card">
          <h3 class="tier-name">Rajwada Royal</h3>
          <span class="tier-price">Palace &amp; Destination Buyouts</span>
          <ul class="tier-list">
            <li>Full palace or resort buyout</li>
            <li>Charter/flight &amp; VIP concierge</li>
            <li>Celebrity artists &amp; pyrotechnics</li>
            <li>18+ dedicated producers on site</li>
          </ul>
        </div>
      </div>
      <div style="margin-top: 24px;">
        <button class="submit-btn" type="button" data-open-sheet="inquire">Request Custom Quote</button>
      </div>
    `,
    inquire: () => `
      <p class="sheet-kicker">Private Consultation</p>
      <h2 class="sheet-title" id="sheetTitle">Plan Your Marriage With Us</h2>
      <p class="sheet-lead">
        Tell us your preferred wedding dates, destination, and rasams. We&rsquo;ll send a tailored moodboard &amp; budget breakdown within 24 hours.
      </p>
      <form id="inquiryForm" class="form-grid" novalidate>
        <div class="form-field">
          <label for="coupleNames">Bride &amp; Groom Names</label>
          <input id="coupleNames" name="names" type="text" maxlength="100" placeholder="e.g. Ananya &amp; Kabir" required>
        </div>
        <div class="form-field">
          <label for="clientPhone">Phone / WhatsApp</label>
          <input id="clientPhone" name="phone" type="tel" maxlength="25" placeholder="+91 98XXX XXXXX" required>
        </div>
        <div class="form-field">
          <label for="clientEmail">Email Address (Optional)</label>
          <input id="clientEmail" name="email" type="email" maxlength="120" placeholder="couple@example.com">
        </div>
        <div class="form-field">
          <label for="eventDate">Wedding Month &amp; City</label>
          <input id="eventDate" name="date" type="text" maxlength="80" placeholder="e.g. Nov 2026 &middot; Udaipur" required>
        </div>
        <div class="form-field full">
          <label for="collectionType">Primary Event Focus</label>
          <select id="collectionType" name="collection">
            <option value="Complete Wedding (All Rasams)">Complete Wedding (All Rasams)</option>
            <option value="Haldi & Mehendi">Haldi &amp; Mehendi</option>
            <option value="Sangeet & Baraat">Sangeet &amp; Baraat</option>
            <option value="Pheras & Reception">Pheras &amp; Reception</option>
          </select>
        </div>
        <div class="form-field full">
          <label for="visionNote">Guest Count &amp; Rasams</label>
          <textarea id="visionNote" name="notes" rows="3" maxlength="1000" placeholder="e.g. 250 guests, 3-day celebration with Haldi, Mehendi, Sangeet, Pheras &amp; Reception..."></textarea>
        </div>
        <input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0;height:0;width:0;" aria-hidden="true">
        <div class="form-field full">
          <p id="formFeedback" class="form-feedback" role="alert" style="margin:0;color:#e89b8e;font-size:13px;min-height:18px;"></p>
          <button class="submit-btn" id="submitInquiryBtn" type="submit">Send Wedding Inquiry</button>
        </div>
      </form>
    `
  };

  const body = document.body;
  const stage = document.querySelector(".stage");
  const cards = [...document.querySelectorAll(".book-card")];
  const detailPanel = document.querySelector("#detailPanel");
  const detailTitle = document.querySelector("#detailTitle");
  const detailScroll = document.querySelector("#detailScroll");
  const detailDescription = document.querySelector("#detailDescription");
  const detailWork = document.querySelector("#detailWork");
  const detailDestinations = document.querySelector("#detailDestinations");
  const detailRasams = document.querySelector("#detailRasams");
  const detailYear = document.querySelector("#detailYear");
  const closeButton = document.querySelector("#closeButton");
  const menuButton = document.querySelector("#menuButton");
  const menuLayer = document.querySelector("#menuLayer");
  const saveButton = document.querySelector("#saveButton");
  const sheetBackdrop = document.querySelector("#sheetBackdrop");
  const sheetContent = document.querySelector("#sheetContent");
  const sheetClose = document.querySelector("#sheetClose");
  const lightbox = document.querySelector("#lightbox");
  const lightboxImg = document.querySelector("#lightboxImg");
  const lightboxTitle = document.querySelector("#lightboxTitle");
  const lightboxSub = document.querySelector("#lightboxSub");
  const lightboxClose = document.querySelector("#lightboxClose");
  const toast = document.querySelector("#toast");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let selectedCard = null;
  let toastTimer = 0;
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerClientX = -10000;
  let pointerClientY = -10000;
  const isLocalStaticDev =
    location.protocol === "file:" ||
    ((location.hostname === "127.0.0.1" || location.hostname === "localhost") && location.port !== "3000");
  const isBackendOrigin = !isLocalStaticDev;
  const API_BASE = isLocalStaticDev ? "http://127.0.0.1:3000" : "";
  const FETCH_CREDS = location.protocol === "file:" ? "omit" : (isBackendOrigin ? "same-origin" : "include");

  const teamPortalLink = document.querySelector('a[href="/admin"]');
  if (teamPortalLink && !isBackendOrigin) {
    teamPortalLink.href = `${API_BASE}/admin`;
  }

  let csrfToken = "";
  let publicConfig = {
    whatsappNumber: "919407802500",
    contactEmail: "megh3769@gmail.com"
  };

  async function loadPublicConfig() {
    try {
      const res = await fetch(`${API_BASE}/api/config`, { credentials: FETCH_CREDS });
      if (res.ok) {
        const data = await res.json();
        if (data.whatsappNumber) publicConfig.whatsappNumber = data.whatsappNumber;
        if (data.contactEmail) publicConfig.contactEmail = data.contactEmail;
      }
    } catch {}
  }

  const SHORTLIST_KEY = "vivaha_shortlist";
  function getShortlist() {
    try {
      return new Set(JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]"));
    } catch {
      return new Set();
    }
  }
  function saveShortlist(set) {
    try {
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify([...set]));
    } catch {}
  }

  async function ensureCsrfToken(forceRefresh = false) {
    if (csrfToken && !forceRefresh) return csrfToken;
    try {
      const res = await fetch(`${API_BASE}/api/csrf-token`, { credentials: FETCH_CREDS, cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        csrfToken = data.csrfToken || "";
      }
    } catch {}
    return csrfToken;
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.dataset.show = "true";
    toastTimer = window.setTimeout(() => {
      toast.dataset.show = "false";
    }, 3200);
  }

  function updateParallax() {
    frame = 0;
    if (reducedMotion.matches) return;

    if (body.dataset.mode === "detail" && selectedCard) {
      const bounds = selectedCard.getBoundingClientRect();
      const bookCenterX = bounds.left + bounds.width / 2;
      const bookCenterY = bounds.top + bounds.height / 2;
      const isPointerInViewport =
        pointerClientX >= 0 &&
        pointerClientX <= window.innerWidth &&
        pointerClientY >= 0 &&
        pointerClientY <= window.innerHeight;
      const horizontalReach = pointerClientX < bookCenterX
        ? Math.max(bookCenterX, 1)
        : Math.max(window.innerWidth - bookCenterX, 1);
      const verticalReach = pointerClientY < bookCenterY
        ? Math.max(bookCenterY, 1)
        : Math.max(window.innerHeight - bookCenterY, 1);
      const viewportX = isPointerInViewport
        ? Math.max(-1, Math.min(1, (pointerClientX - bookCenterX) / horizontalReach))
        : -5 / 16;
      const viewportY = isPointerInViewport
        ? Math.max(-1, Math.min(1, (pointerClientY - bookCenterY) / verticalReach))
        : 0;
      selectedCard.style.setProperty("--detail-yaw", `${viewportX * 16}deg`);
      selectedCard.style.setProperty("--detail-pitch", `${viewportY * -10}deg`);
      return;
    }

    if (body.dataset.mode !== "gallery") return;

    document.documentElement.style.setProperty("--mx", `${pointerX * 11}px`);
    document.documentElement.style.setProperty("--my", `${pointerY * 8}px`);

    cards.forEach((card, index) => {
      const depth = index === 1 ? 1 : .58;
      card.style.setProperty("--local-x", `${pointerX * 15 * depth}px`);
      card.style.setProperty("--local-y", `${pointerY * 9 * depth}px`);
    });
  }

  function openLightbox(item) {
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxSub.textContent = item.place;
    lightbox.dataset.open = "true";
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.dataset.open = "false";
    lightbox.setAttribute("aria-hidden", "true");
  }

  function selectBook(card) {
    if (body.dataset.mode === "detail") return;
    const bookId = card.dataset.book;
    const data = books[bookId];
    if (!data) return;

    selectedCard = card;
    selectedCard.style.setProperty("--detail-yaw", "-5deg");
    selectedCard.style.setProperty("--detail-pitch", "0deg");
    detailTitle.textContent = data.title;
    detailDescription.textContent = data.description;

    detailWork.replaceChildren(...data.work.map((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "work-item";
      btn.setAttribute("aria-label", `View ${item.title} wedding photo`);

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = `${item.title} \u2014 ${item.place}`;

      const cap = document.createElement("div");
      cap.className = "work-caption";
      const strong = document.createElement("strong");
      strong.textContent = item.title;
      const span = document.createElement("span");
      span.textContent = item.place;
      cap.append(strong, span);

      btn.append(img, cap);
      btn.addEventListener("click", () => openLightbox(item));
      return btn;
    }));

    detailDestinations.replaceChildren(...data.destinations.map((dest) => {
      const box = document.createElement("div");
      box.className = "dest-card";
      const strong = document.createElement("strong");
      strong.textContent = dest.name;
      const span = document.createElement("span");
      span.textContent = dest.note;
      box.append(strong, span);
      return box;
    }));

    detailRasams.replaceChildren(...data.rasams.map((rasam) => {
      const li = document.createElement("li");
      const wrap = document.createElement("span");
      wrap.className = "doc-step-copy";
      const strong = document.createElement("strong");
      strong.textContent = rasam.title;
      const span = document.createElement("span");
      span.textContent = rasam.body;
      wrap.append(strong, span);
      li.append(wrap);
      return li;
    }));

    detailScroll.scrollTop = 0;
    detailYear.textContent = data.year;

    cards.forEach((item) => {
      item.classList.toggle("selected", item === card);
      item.tabIndex = -1;
    });

    body.dataset.mode = "detail";
    detailPanel.setAttribute("aria-hidden", "false");
    detailPanel.inert = false;
    closeButton.tabIndex = 0;

    const shortlist = getShortlist();
    saveButton.setAttribute("aria-pressed", String(shortlist.has(bookId)));

    window.setTimeout(() => {
      closeButton.focus({ preventScroll: true });
      if (window.innerWidth > 900) stage.scrollTop = 0;
    }, reducedMotion.matches ? 0 : 700);
  }

  function closeDetail() {
    if (body.dataset.mode !== "detail") return;
    body.dataset.mode = "gallery";
    detailPanel.setAttribute("aria-hidden", "true");
    detailPanel.inert = true;
    closeButton.tabIndex = -1;
    const lastCard = selectedCard;
    lastCard?.style.setProperty("--detail-yaw", "-5deg");
    lastCard?.style.setProperty("--detail-pitch", "0deg");

    window.setTimeout(() => {
      cards.forEach((card) => {
        card.classList.remove("selected");
        card.tabIndex = 0;
      });
      selectedCard = null;
      lastCard?.focus({ preventScroll: true });
      if (window.innerWidth > 900) stage.scrollTop = 0;
    }, reducedMotion.matches ? 0 : 700);
  }

  function toggleMenu(force) {
    const willOpen = typeof force === "boolean"
      ? force
      : body.dataset.menu !== "open";
    body.dataset.menu = willOpen ? "open" : "closed";
    menuLayer.inert = !willOpen;
    menuButton.setAttribute("aria-expanded", String(willOpen));
    menuButton.setAttribute("aria-label", willOpen ? "Close menu" : "Open menu");
  }

  function openSheet(type) {
    const template = sheetTemplates[type];
    if (!template) return;
    sheetContent.innerHTML = template();
    sheetBackdrop.dataset.open = "true";
    sheetBackdrop.setAttribute("aria-hidden", "false");

    const form = document.querySelector("#inquiryForm");
    if (form) {
      ensureCsrfToken();
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const feedback = document.querySelector("#formFeedback");
        const submitBtn = document.querySelector("#submitInquiryBtn");
        feedback.textContent = "";

        const formData = new FormData(form);
        const payload = {
          names: String(formData.get("names") || "").trim(),
          phone: String(formData.get("phone") || "").trim(),
          email: String(formData.get("email") || "").trim(),
          date: String(formData.get("date") || "").trim(),
          collection: String(formData.get("collection") || ""),
          notes: String(formData.get("notes") || "").trim(),
          website: String(formData.get("website") || "")
        };

        if (payload.names.length < 2) {
          feedback.textContent = "Please enter the bride and groom names.";
          return;
        }
        const phoneDigits = payload.phone.replace(/\D/g, "");
        if (!/^[+\d\s()-]{7,25}$/.test(payload.phone) || phoneDigits.length < 7) {
          feedback.textContent = "Please enter a valid phone or WhatsApp number.";
          return;
        }
        if (payload.date.length < 3) {
          feedback.textContent = "Please enter your target wedding month and city.";
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";

        const postInquiry = async (token) => fetch(`${API_BASE}/api/inquiries`, {
          method: "POST",
          credentials: FETCH_CREDS,
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": token
          },
          body: JSON.stringify(payload)
        });

        try {
          let token = await ensureCsrfToken();
          let response = await postInquiry(token);

          // Automatically refresh CSRF token once if expired or server restarted
          if (response.status === 403) {
            token = await ensureCsrfToken(true);
            response = await postInquiry(token);
          }

          const result = await response.json().catch(() => null);
          if (!response.ok) {
            if (!result) {
              feedback.textContent = "Unable to reach the backend server at http://127.0.0.1:3000. Please ensure node server.js is running.";
            } else {
              feedback.textContent = result.error || "Unable to submit inquiry. Please check your details.";
            }
            return;
          }

          const kicker = document.createElement("p");
          kicker.className = "sheet-kicker";
          kicker.textContent = "Inquiry Confirmed";
          const heading = document.createElement("h2");
          heading.className = "sheet-title";
          heading.id = "sheetTitle";
          heading.textContent = `Dhanyawad, ${payload.names}`;
          const lead = document.createElement("p");
          lead.className = "sheet-lead";
          lead.textContent = `Your consultation request for ${payload.date} (${payload.collection}) has been securely saved. Reference ID: ${result.referenceId}. Our team will reach out on ${payload.phone} within 24 hours.`;

          const summaryText = [
            `Namaste Vivaha Atelier!`,
            `Reference ID: ${result.referenceId}`,
            `Couple: ${payload.names}`,
            `Phone: ${payload.phone}`,
            `Wedding Month & City: ${payload.date}`,
            `Event Focus: ${payload.collection}`,
            ...(payload.notes ? [`Notes: ${payload.notes}`] : [])
          ].join("\n");

          const actionRow = document.createElement("div");
          actionRow.style.cssText = "display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;";

          if (publicConfig.whatsappNumber) {
            const waLink = document.createElement("a");
            waLink.className = "submit-btn";
            waLink.style.cssText = "display:inline-flex;align-items:center;justify-content:center;text-decoration:none;background:#4c6444;color:#f5ebd6;";
            waLink.href = `https://wa.me/${encodeURIComponent(publicConfig.whatsappNumber)}?text=${encodeURIComponent(summaryText)}`;
            waLink.target = "_blank";
            waLink.rel = "noopener noreferrer";
            waLink.textContent = "Send on WhatsApp";
            actionRow.append(waLink);
          }

          if (publicConfig.contactEmail) {
            const gmailLink = document.createElement("a");
            gmailLink.className = "submit-btn";
            gmailLink.style.cssText = "display:inline-flex;align-items:center;justify-content:center;text-decoration:none;background:#b7976c;color:#241e16;";
            const subject = `Wedding Inquiry (${result.referenceId}) — ${payload.names}`;
            gmailLink.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(publicConfig.contactEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
            gmailLink.target = "_blank";
            gmailLink.rel = "noopener noreferrer";
            gmailLink.textContent = "Send via Gmail";
            actionRow.append(gmailLink);
          }

          const doneBtn = document.createElement("button");
          doneBtn.className = "submit-btn";
          doneBtn.type = "button";
          doneBtn.textContent = "Return to Lookbooks";
          doneBtn.addEventListener("click", closeSheet);
          actionRow.append(doneBtn);

          sheetContent.replaceChildren(kicker, heading, lead, actionRow);
          showToast(`Inquiry saved (Ref: ${result.referenceId}).`);
        } catch {
          feedback.textContent = "Network error. Please ensure the server is running.";
        } finally {
          if (document.body.contains(submitBtn)) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Send Wedding Inquiry";
          }
        }
      });
    }
  }

  function closeSheet() {
    sheetBackdrop.dataset.open = "false";
    sheetBackdrop.setAttribute("aria-hidden", "true");
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => selectBook(card));
    card.addEventListener("pointerenter", () => { card.dataset.hovered = "true"; });
    card.addEventListener("pointerleave", () => { card.dataset.hovered = "false"; });
  });

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX / window.innerWidth - .5;
    pointerY = event.clientY / window.innerHeight - .5;
    pointerClientX = event.clientX;
    pointerClientY = event.clientY;
    if (!frame) frame = window.requestAnimationFrame(updateParallax);
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    pointerClientX = -10000;
    pointerClientY = -10000;
    if (!frame) frame = window.requestAnimationFrame(updateParallax);
  });

  closeButton.addEventListener("click", closeDetail);
  menuButton.addEventListener("click", () => toggleMenu());
  sheetClose.addEventListener("click", closeSheet);
  sheetBackdrop.addEventListener("click", (e) => {
    if (e.target === sheetBackdrop) closeSheet();
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  saveButton.addEventListener("click", () => {
    const bookId = selectedCard?.dataset.book;
    if (!bookId) return;
    const shortlist = getShortlist();
    const saved = !shortlist.has(bookId);
    if (saved) shortlist.add(bookId);
    else shortlist.delete(bookId);
    saveShortlist(shortlist);
    saveButton.setAttribute("aria-pressed", String(saved));
    showToast(saved ? "Saved to your wedding shortlist." : "Removed from shortlist.");
  });

  document.addEventListener("click", (event) => {
    const sheetTrigger = event.target.closest("[data-open-sheet]");
    if (sheetTrigger) {
      event.preventDefault();
      openSheet(sheetTrigger.dataset.openSheet);
    }

    if (event.target.closest("[data-menu-close]")) {
      toggleMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (lightbox.dataset.open === "true") {
        closeLightbox();
      } else if (sheetBackdrop.dataset.open === "true") {
        closeSheet();
      } else if (body.dataset.menu === "open") {
        toggleMenu(false);
      } else {
        closeDetail();
      }
    }
  });

  ensureCsrfToken();
  loadPublicConfig();
})();
