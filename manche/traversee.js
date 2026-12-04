// Traversée interactive : le Shuttle avance, on peut lancer/pauser, changer la vitesse,
// glisser la jauge ou cliquer sur les étapes.
// À charger APRÈS script.js (réutilise traduction, t(), shakeScreen...)
(() => {
    Object.assign(traduction.fr, {
        tr_start: "▶ Démarrer la traversée",
        tr_pause: "⏸ Pause",
        tr_resume: "▶ Reprendre",
        tr_replay: "↻ Rejouer",
        tr_reset: "⏮ Retour au départ",
        tr_speed: "Vitesse",
        tr_real: "temps réel",
        tr_slider: "Position du Shuttle dans la traversée",
        tr_in: "Arrivée dans",
        tr_min: "min",
        tr_arrived: "Arrivés ! 🎉",

        tr_s0_title: "Embarquement à Coquelles",
        tr_s0_text: "Vous êtes à bord du Shuttle, dans votre voiture. Le départ approche, direction l'Angleterre !",
        tr_s1_title: "Entrée dans le tunnel",
        tr_s1_text: "Le Shuttle s'enfonce sous terre. Il peut rouler jusqu'à 140 km/h.",
        tr_s2_title: "Sous la Manche",
        tr_s2_text: "Au-dessus de vous, des bateaux et des poissons. Le tunnel descend jusqu'à 75 m sous le fond marin.",
        tr_s3_title: "Frontière franchie",
        tr_s3_text: "Vous venez de passer sous la frontière franco-britannique. Souvenez-vous : là-bas, on roule à gauche !",
        tr_s4_title: "Sortie du tunnel",
        tr_s4_text: "Lumière du jour ! Encore quelques minutes avant Folkestone.",
        tr_s5_title: "Bienvenue en Angleterre !",
        tr_s5_text: "Vous êtes arrivés à Folkestone. Bon séjour au Royaume-Uni 🇬🇧"
    });

    Object.assign(traduction.en, {
        tr_start: "▶ Start the crossing",
        tr_pause: "⏸ Pause",
        tr_resume: "▶ Resume",
        tr_replay: "↻ Play again",
        tr_reset: "⏮ Back to start",
        tr_speed: "Speed",
        tr_real: "real time",
        tr_slider: "Shuttle position during the crossing",
        tr_in: "Arriving in",
        tr_min: "min",
        tr_arrived: "We've arrived! 🎉",

        tr_s0_title: "Boarding at Coquelles",
        tr_s0_text: "You're on board the Shuttle, in your car. Departure is near, next stop: England!",
        tr_s1_title: "Entering the tunnel",
        tr_s1_text: "The Shuttle goes underground. It can reach up to 140 km/h.",
        tr_s2_title: "Under the Channel",
        tr_s2_text: "Above you, boats and fish. The tunnel goes down to 75 m below the seabed.",
        tr_s3_title: "Border crossed",
        tr_s3_text: "You've just passed under the French-British border. Remember: over there, they drive on the left!",
        tr_s4_title: "Leaving the tunnel",
        tr_s4_text: "Daylight! A few more minutes until Folkestone.",
        tr_s5_title: "Welcome to England!",
        tr_s5_text: "You've arrived in Folkestone. Enjoy your stay in the United Kingdom 🇬🇧"
    });

    const DURATION = 35 * 60;               // secondes simulées
    const SPEEDS = [1, 60];             // secondes simulées par seconde réelle
    const STAGES = [
        { at: 0,    icon: "🚗" },
        { at: 0.07, icon: "🚇" },
        { at: 0.2,  icon: "🌊" },
        { at: 0.5,  icon: "🛂" },
        { at: 0.9,  icon: "☀️" },
        { at: 1,    icon: "🇬🇧" }
    ];

    const card = document.querySelector(".journey-card");
    if (!card) return;

    const info = card.querySelector(".progress-info strong");
    const bar = card.querySelector(".progress-bar");
    const fill = card.querySelector(".progress");
    const arrival = card.querySelector('[data-i18n="bottom_arrival"]');
    arrival.removeAttribute("data-i18n"); // on le met à jour nous-mêmes

    // --- Construction de l'interface ---
    const track = document.createElement("div");
    track.className = "tr-track";
    track.innerHTML = `<div class="tr-train" aria-hidden="true"><span>🚄</span></div>`;
    bar.before(track);
    const train = track.querySelector(".tr-train");

    const markers = document.createElement("div");
    markers.className = "tr-markers";
    markers.innerHTML = STAGES.map((s, i) => (i === 0 || i === STAGES.length - 1) ? "" :
        `<button type="button" class="tr-marker" data-stage="${i}" style="left:${s.at * 100}%">${s.icon}</button>`).join("");
    bar.after(markers);

    const ui = document.createElement("div");
    ui.className = "tr-ui";
    ui.innerHTML = `
        <input type="range" class="tr-slider" min="0" max="1000" value="0" step="1">
        <div class="tr-controls">
            <button type="button" class="tr-btn tr-primary" data-act="play"></button>
            <button type="button" class="tr-btn" data-act="reset"></button>
            <div class="tr-speeds" role="group">
                <span class="tr-speed-label"></span>
                ${SPEEDS.map(v => `<button type="button" class="tr-btn tr-speed" data-speed="${v}">×${v}</button>`).join("")}
            </div>
        </div>
        <div class="tr-stage" aria-live="polite">
            <span class="tr-stage-icon"></span>
            <div><h4></h4><p></p></div>
        </div>`;
    card.append(ui);

    const slider = ui.querySelector(".tr-slider");
    const playBtn = ui.querySelector('[data-act="play"]');
    const resetBtn = ui.querySelector('[data-act="reset"]');
    const speedLabel = ui.querySelector(".tr-speed-label");
    const speedBtns = [...ui.querySelectorAll(".tr-speed")];
    const stageIcon = ui.querySelector(".tr-stage-icon");
    const stageTitle = ui.querySelector(".tr-stage h4");
    const stageText = ui.querySelector(".tr-stage p");

    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");

    // --- État ---
    let p = 0;
    let playing = false;
    let speed = 60;
    let raf = null;
    let last = null;
    let stageIdx = -1;

    const stageOf = value => STAGES.reduce((acc, s, i) => value >= s.at ? i : acc, 0);

    function renderStage() {
        const s = STAGES[stageIdx];
        stageIcon.textContent = s.icon;
        stageTitle.textContent = t(`tr_s${stageIdx}_title`);
        stageText.textContent = t(`tr_s${stageIdx}_text`);
    }

    function renderTexts() {
        const label = p >= 1 ? "tr_replay" : playing ? "tr_pause" : p > 0 ? "tr_resume" : "tr_start";
        playBtn.textContent = t(label);
        resetBtn.textContent = t("tr_reset");
        speedLabel.textContent = t("tr_speed");
        speedBtns.forEach(b => {
            const v = Number(b.dataset.speed);
            b.textContent = v === 1 ? `×1 (${t("tr_real")})` : `×${v}`;
            b.setAttribute("aria-pressed", String(v === speed));
        });
        slider.setAttribute("aria-label", t("tr_slider"));
        bar.setAttribute("aria-label", t("progress_label"));
        markers.querySelectorAll(".tr-marker").forEach(m => {
            const title = t(`tr_s${m.dataset.stage}_title`);
            m.title = title;
            m.setAttribute("aria-label", title);
        });
        if (stageIdx >= 0) renderStage();
    }

    // Thème automatique : sombre dans le tunnel, clair dehors
    const TUNNEL_IN = STAGES[1].at;
    const TUNNEL_OUT = STAGES[4].at;
    let inTunnel = false;

    function syncTheme() {
        const now = p >= TUNNEL_IN && p < TUNNEL_OUT;
        if (now === inTunnel) return;
        inTunnel = now;
        const target = now ? "dark" : "light";
        // On passe par le bouton existant : thème, textes et sauvegarde restent cohérents
        if (currentTheme !== target) document.getElementById("theme-toggle").click();
    }

    function update() {
        syncTheme();
        const pct = p * 100;
        fill.style.width = pct + "%";
        train.style.left = pct + "%";
        slider.value = Math.round(p * 1000);
        bar.setAttribute("aria-valuenow", String(Math.round(pct)));

        const elapsed = Math.round(p * DURATION);
        info.textContent = `${Math.floor(elapsed / 60)} / 35 min`;
        arrival.textContent = p >= 1
            ? t("tr_arrived")
            : `${t("tr_in")} ${Math.ceil((DURATION - elapsed) / 60)} ${t("tr_min")}`;

        markers.querySelectorAll(".tr-marker").forEach(m =>
            m.classList.toggle("reached", p >= STAGES[m.dataset.stage].at));

        train.classList.toggle("moving", playing);

        const idx = stageOf(p);
        if (idx !== stageIdx) {
            stageIdx = idx;
            renderStage();
        }
        renderTexts();
    }

    // --- Animation ---
    function frame(now) {
        if (last !== null) {
            const dt = Math.min((now - last) / 1000, 0.25);
            const prev = p;
            p = Math.min(1, p + dt * speed / DURATION);
            if (prev < 0.5 && p >= 0.5) shakeScreen(); // 🌊 remous au milieu de la Manche
            if (p >= 1) playing = false;
        }
        last = now;
        update();
        if (playing) raf = requestAnimationFrame(frame);
    }

    function play() {
        if (p >= 1) p = 0;
        playing = true;
        last = null;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
        update();
    }

    function pause() {
        playing = false;
        cancelAnimationFrame(raf);
        last = null;
        update();
    }

    // --- Interactions ---
    playBtn.addEventListener("click", () => playing ? pause() : play());

    resetBtn.addEventListener("click", () => {
        pause();
        p = 0;
        update();
    });

    ui.querySelector(".tr-speeds").addEventListener("click", e => {
        const b = e.target.closest(".tr-speed");
        if (!b) return;
        speed = Number(b.dataset.speed);
        renderTexts();
    });

    slider.addEventListener("input", () => {
        p = Number(slider.value) / 1000;
        if (p >= 1 && playing) pause();
        else update();
    });

    markers.addEventListener("click", e => {
        const m = e.target.closest(".tr-marker");
        if (!m) return;
        p = STAGES[m.dataset.stage].at;
        update();
    });

    // Le bouton du héros lance aussi la traversée
    const heroBtn = document.querySelector(".hero .btn-primary");
    if (heroBtn) heroBtn.addEventListener("click", () => { if (!playing && p < 1) play(); });

    // Passe après l'écouteur de script.js : la langue est déjà à jour
    document.getElementById("lang-toggle").addEventListener("click", update);

    update();
})();