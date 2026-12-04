// Défi bilingue : quiz de traduction FR <-> EN
// À charger APRÈS script.js (réutilise traduction, t(), currentLang, shakeScreen...)
(() => {
    Object.assign(traduction.fr, {
        quiz_title: "Défi bilingue",
        quiz_question: "Comment dit-on ce mot en anglais ?",
        quiz_progress: "Question",
        quiz_score: "Score",
        quiz_good: "✅ Bravo !",
        quiz_bad: "🌊 Raté, ça remue ! La bonne réponse :",
        quiz_next: "Question suivante →",
        quiz_result: "Voir mon résultat →",
        quiz_end: "Traversée terminée !",
        quiz_end_high: "Incroyable, vous êtes de vrais bilingues !",
        quiz_end_mid: "Bien joué ! Encore une petite traversée ?",
        quiz_end_low: "Bel essai ! Rejouez en famille pour progresser.",
        quiz_replay: "Rejouer",
        quiz_close: "Fermer ✕",
        quiz_offline: "📡 Fonctionne sans réseau, progression sauvegardée"
    });

    Object.assign(traduction.en, {
        quiz_title: "Bilingual challenge",
        quiz_question: "How do you say this word in French?",
        quiz_progress: "Question",
        quiz_score: "Score",
        quiz_good: "✅ Well done!",
        quiz_bad: "🌊 Missed, it's getting bumpy! The right answer:",
        quiz_next: "Next question →",
        quiz_result: "See my result →",
        quiz_end: "Crossing complete!",
        quiz_end_high: "Amazing, you are truly bilingual!",
        quiz_end_mid: "Well played! Fancy another crossing?",
        quiz_end_low: "Nice try! Play again as a family to improve.",
        quiz_replay: "Play again",
        quiz_close: "Close ✕",
        quiz_offline: "📡 Works without network, progress saved"
    });

    const words = [
        { icon: "🚗", fr: "Voiture", en: "Car" },
        { icon: "🚚", fr: "Camion", en: "Lorry" },
        { icon: "🧳", fr: "Valise", en: "Suitcase" },
        { icon: "🎫", fr: "Billet", en: "Ticket" },
        { icon: "🌊", fr: "Mer", en: "Sea" },
        { icon: "⛴️", fr: "Bateau", en: "Boat" },
        { icon: "🌉", fr: "Pont", en: "Bridge" },
        { icon: "🏖️", fr: "Plage", en: "Beach" },
        { icon: "👨‍👩‍👧", fr: "Famille", en: "Family" },
        { icon: "🛂", fr: "Frontière", en: "Border" },
        { icon: "🚉", fr: "Gare", en: "Station" },
        { icon: "🛣️", fr: "Route", en: "Road" },
        { icon: "👑", fr: "Reine", en: "Queen" },
        { icon: "🐟", fr: "Poisson", en: "Fish" }
    ];
    const TOTAL = 8;
    const KEY = "quizTraduction";

    const openButton = document.querySelector('[data-i18n="act3_btn"]');
    const panel = document.createElement("div");
    panel.className = "quiz-panel";
    panel.tabIndex = -1;
    panel.hidden = true;
    document.querySelector("#activites .activity-grid").after(panel);

    const shuffle = list => {
        const a = [...list];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    // 4 propositions : la bonne réponse + 3 autres
    const makeOptions = answer => {
        const others = shuffle([...words.keys()].filter(n => n !== answer)).slice(0, 3);
        return shuffle([answer, ...others]);
    };

    function newGame() {
        const deck = shuffle([...words.keys()]);
        const questions = deck.slice(0, TOTAL);
        return {
            questions,
            reserve: deck.slice(TOTAL),
            index: 0,
            score: 0,
            chosen: null,
            options: makeOptions(questions[0])
        };
    }

    // Sauvegarde locale : la partie reprend après une coupure ou un rechargement
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }

    function load() {
        try {
            const s = JSON.parse(localStorage.getItem(KEY));
            if (s && Array.isArray(s.questions) && Array.isArray(s.options)) return s;
        } catch (e) {}
        return newGame();
    }

    let state = load();

    function render() {
        const dark = currentTheme === "dark";
        const toolbar = `
            <div class="quiz-toolbar">
                <button type="button" data-action="lang">${t("lang_icon")} ${t("lang_btn")}</button>
                <button type="button" data-action="theme">${dark ? "☀️" : "🌑"} ${t(dark ? "theme_dark_btn" : "theme_light_btn")}</button>
                <button type="button" data-action="close">${t("quiz_close")}</button>
            </div>`;
        const offline = `<p class="quiz-offline">${t("quiz_offline")}</p>`;

        if (state.index >= TOTAL) {
            const ratio = state.score / TOTAL;
            const message = ratio >= 0.75 ? "quiz_end_high" : ratio >= 0.5 ? "quiz_end_mid" : "quiz_end_low";
            panel.innerHTML = `${toolbar}
                <h3>🏁 ${t("quiz_end")}</h3>
                <p class="quiz-word">${state.score} / ${TOTAL}</p>
                <p class="quiz-feedback">${t(message)}</p>
                <button type="button" class="quiz-main" data-action="replay">${t("quiz_replay")}</button>
                ${offline}`;
            return;
        }

        const answer = state.questions[state.index];
        const word = words[answer];
        const target = currentLang === "fr" ? "en" : "fr";
        const answered = state.chosen !== null;

        const choices = state.options.map(n => {
            let cls = "quiz-choice";
            let mark = "";
            if (answered && n === answer) { cls += " good"; mark = " ✓"; }
            else if (answered && n === state.chosen) { cls += " bad"; mark = " ✗"; }
            return `<button type="button" class="${cls}" data-choice="${n}" lang="${target}" ${answered ? "disabled" : ""}>${words[n][target]}${mark}</button>`;
        }).join("");

        let feedback = "";
        if (answered) {
            feedback = state.chosen === answer ? t("quiz_good") : `${t("quiz_bad")} ${word[target]}`;
        }

        panel.innerHTML = `${toolbar}
            <h3>🇫🇷 ⇄ 🇬🇧 ${t("quiz_title")}</h3>
            <p class="quiz-meta">${t("quiz_progress")} ${state.index + 1} / ${TOTAL} · ${t("quiz_score")} : ${state.score}</p>
            <p>${t("quiz_question")}</p>
            <p class="quiz-word">${word.icon} <span lang="${currentLang}">${word[currentLang]}</span></p>
            <div class="quiz-choices">${choices}</div>
            <p class="quiz-feedback" role="status">${feedback}</p>
            ${answered ? `<button type="button" class="quiz-main" data-action="next">${t(state.index === TOTAL - 1 ? "quiz_result" : "quiz_next")}</button>` : ""}
            ${offline}`;
    }

    function showPanel() {
        panel.hidden = false;
        render();
        panel.focus({ preventScroll: true });
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    openButton.addEventListener("click", showPanel);

    panel.addEventListener("click", e => {
        const button = e.target.closest("button");
        if (!button) return;
        const action = button.dataset.action;

        if (button.dataset.choice !== undefined && state.chosen === null) {
            state.chosen = Number(button.dataset.choice);
            if (state.chosen === state.questions[state.index]) state.score++;
            else shakeScreen(); // 🌊 remous en cas d'erreur
        } else if (action === "next") {
            state.index++;
            state.chosen = null;
            if (state.index < TOTAL) state.options = makeOptions(state.questions[state.index]);
        } else if (action === "replay") {
            state = newGame();
        } else if (action === "close") {
            panel.hidden = true;
            openButton.focus();
            return;
        } else if (action === "lang") {
            document.getElementById("lang-toggle").click();
            return;
        } else if (action === "theme") {
            document.getElementById("theme-toggle").click();
            return;
        }
        save();
        render();
    });

    // Ces écouteurs passent après ceux de script.js : langue et thème sont déjà à jour
    document.getElementById("lang-toggle").addEventListener("click", () => {
        // Changer de langue inverse le sens : on change de mot pour ne pas souffler la réponse
        if (state.index < TOTAL && state.chosen === null) {
            state.reserve.push(state.questions[state.index]);
            state.questions[state.index] = state.reserve.shift();
            state.options = makeOptions(state.questions[state.index]);
            save();
        }
        if (!panel.hidden) render();
    });

    document.getElementById("theme-toggle").addEventListener("click", () => {
        if (!panel.hidden) render();
    });
})();
