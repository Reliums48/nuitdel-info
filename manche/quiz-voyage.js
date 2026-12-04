// Quiz du voyage : culture générale France / Angleterre
// À charger APRÈS script.js (réutilise traduction, t(), currentLang, currentTheme, shakeScreen...)
(() => {
    Object.assign(traduction.fr, {
        qv_title: "Quiz du voyage",
        qv_progress: "Question",
        qv_score: "Score",
        qv_good: "✅ Bravo !",
        qv_bad: "🌊 Raté, ça remue ! La bonne réponse :",
        qv_next: "Question suivante →",
        qv_result: "Voir mon résultat →",
        qv_end: "Traversée terminée !",
        qv_end_high: "Incroyable, vous êtes incollables sur la France et l'Angleterre !",
        qv_end_mid: "Bien joué ! Encore une petite traversée ?",
        qv_end_low: "Bel essai ! Rejouez en famille pour progresser.",
        qv_replay: "Rejouer",
        qv_close: "Fermer ✕",
        qv_offline: "📡 Fonctionne sans réseau, progression sauvegardée"
    });

    Object.assign(traduction.en, {
        qv_title: "Journey quiz",
        qv_progress: "Question",
        qv_score: "Score",
        qv_good: "✅ Well done!",
        qv_bad: "🌊 Missed, it's getting bumpy! The right answer:",
        qv_next: "Next question →",
        qv_result: "See my result →",
        qv_end: "Crossing complete!",
        qv_end_high: "Amazing, you really know France and England!",
        qv_end_mid: "Well played! Fancy another crossing?",
        qv_end_low: "Nice try! Play again as a family to improve.",
        qv_replay: "Play again",
        qv_close: "Close ✕",
        qv_offline: "📡 Works without network, progress saved"
    });

    // answer = position de la bonne réponse dans options (identique dans les 2 langues)
    const quiz = [
        { icon: "🇬🇧", answer: 0,
          q: { fr: "Quelle est la capitale du Royaume-Uni ?", en: "What is the capital of the United Kingdom?" },
          options: { fr: ["Londres", "Manchester", "Édimbourg", "Liverpool"], en: ["London", "Manchester", "Edinburgh", "Liverpool"] },
          explain: { fr: "Londres est aussi la plus grande ville du pays.", en: "London is also the largest city in the country." } },
        { icon: "⏱️", answer: 1,
          q: { fr: "Combien de temps dure la traversée en Shuttle ?", en: "How long does the Shuttle crossing take?" },
          options: { fr: ["10 minutes", "35 minutes", "90 minutes", "3 heures"], en: ["10 minutes", "35 minutes", "90 minutes", "3 hours"] },
          explain: { fr: "Environ 35 minutes de Calais à Folkestone.", en: "About 35 minutes from Calais to Folkestone." } },
        { icon: "🚗", answer: 2,
          q: { fr: "De quel côté de la route roule-t-on au Royaume-Uni ?", en: "Which side of the road do people drive on in the UK?" },
          options: { fr: ["À droite", "Au milieu", "À gauche", "Ça dépend"], en: ["On the right", "In the middle", "On the left", "It depends"] },
          explain: { fr: "On roule à gauche, attention aux ronds-points !", en: "They drive on the left, watch out at roundabouts!" } },
        { icon: "💷", answer: 3,
          q: { fr: "Quelle est la monnaie du Royaume-Uni ?", en: "What is the currency of the United Kingdom?" },
          options: { fr: ["L'euro", "Le dollar", "Le franc", "La livre sterling"], en: ["The euro", "The dollar", "The franc", "The pound sterling"] },
          explain: { fr: "Le Royaume-Uni n'a jamais adopté l'euro.", en: "The UK never adopted the euro." } },
        { icon: "🚇", answer: 2,
          q: { fr: "En quelle année le tunnel sous la Manche a-t-il ouvert ?", en: "In which year did the Channel Tunnel open?" },
          options: { fr: ["1974", "1984", "1994", "2004"], en: ["1974", "1984", "1994", "2004"] },
          explain: { fr: "Il a été inauguré en mai 1994.", en: "It was inaugurated in May 1994." } },
        { icon: "🌊", answer: 1,
          q: { fr: "Quel fleuve traverse Londres ?", en: "Which river runs through London?" },
          options: { fr: ["La Seine", "La Tamise", "La Loire", "Le Rhône"], en: ["The Seine", "The Thames", "The Loire", "The Rhône"] },
          explain: { fr: "La Seine, elle, traverse Paris.", en: "The Seine runs through Paris instead." } },
        { icon: "🏴", answer: 0,
          q: { fr: "Quelle est la capitale de l'Écosse ?", en: "What is the capital of Scotland?" },
          options: { fr: ["Édimbourg", "Glasgow", "Cardiff", "Belfast"], en: ["Edinburgh", "Glasgow", "Cardiff", "Belfast"] },
          explain: { fr: "Cardiff est la capitale du pays de Galles.", en: "Cardiff is the capital of Wales." } },
        { icon: "🍟", answer: 3,
          q: { fr: "Quel plat est une spécialité britannique ?", en: "Which dish is a British specialty?" },
          options: { fr: ["La ratatouille", "La paella", "Les sushis", "Le fish and chips"], en: ["Ratatouille", "Paella", "Sushi", "Fish and chips"] },
          explain: { fr: "Du poisson pané accompagné de frites.", en: "Battered fish served with chips." } },
        { icon: "🚉", answer: 1,
          q: { fr: "Depuis quelle ville française part-on avec le Shuttle ?", en: "From which French city does the Shuttle leave?" },
          options: { fr: ["Marseille", "Calais", "Toulouse", "Strasbourg"], en: ["Marseille", "Calais", "Toulouse", "Strasbourg"] },
          explain: { fr: "Le terminal est à Coquelles, près de Calais.", en: "The terminal is in Coquelles, near Calais." } },
        { icon: "🇬🇧", answer: 2,
          q: { fr: "Comment appelle-t-on le drapeau britannique ?", en: "What is the British flag called?" },
          options: { fr: ["Le Tricolore", "Le Stars and Stripes", "L'Union Jack", "Le Dragon rouge"], en: ["The Tricolore", "The Stars and Stripes", "The Union Jack", "The Red Dragon"] },
          explain: { fr: "Il réunit les croix de trois nations du pays.", en: "It combines the crosses of the country's nations." } },
        { icon: "🏞️", answer: 0,
          q: { fr: "Quel est le plus long fleuve de France ?", en: "What is the longest river in France?" },
          options: { fr: ["La Loire", "La Seine", "Le Rhin", "La Garonne"], en: ["The Loire", "The Seine", "The Rhine", "The Garonne"] },
          explain: { fr: "La Loire mesure environ 1 000 km.", en: "The Loire is about 1,000 km long." } },
        { icon: "🕰️", answer: 3,
          q: { fr: "Dans quelle ville se trouve Big Ben ?", en: "In which city is Big Ben?" },
          options: { fr: ["Paris", "Dublin", "Bristol", "Londres"], en: ["Paris", "Dublin", "Bristol", "London"] },
          explain: { fr: "Il se dresse à côté du Parlement britannique.", en: "It stands next to the British Parliament." } }
    ];

    const TOTAL = 8;
    const KEY = "quizVoyage";

    const openButton = document.querySelector('[data-i18n="act1_btn"]');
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

    const newGame = () => ({
        questions: shuffle([...quiz.keys()]).slice(0, TOTAL),
        index: 0,
        score: 0,
        chosen: null,          // position de la réponse cliquée
        order: shuffle([0, 1, 2, 3])  // ordre d'affichage des propositions
    });

    // Sauvegarde locale : la partie reprend après une coupure ou un rechargement
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }

    function load() {
        try {
            const s = JSON.parse(localStorage.getItem(KEY));
            if (s && Array.isArray(s.questions) && Array.isArray(s.order)
                && s.questions.every(n => quiz[n])) return s;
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
                <button type="button" data-action="close">${t("qv_close")}</button>
            </div>`;
        const offline = `<p class="quiz-offline">${t("qv_offline")}</p>`;

        if (state.index >= TOTAL) {
            const ratio = state.score / TOTAL;
            const message = ratio >= 0.75 ? "qv_end_high" : ratio >= 0.5 ? "qv_end_mid" : "qv_end_low";
            panel.innerHTML = `${toolbar}
                <h3>🏁 ${t("qv_end")}</h3>
                <p class="quiz-word">${state.score} / ${TOTAL}</p>
                <p class="quiz-feedback">${t(message)}</p>
                <button type="button" class="quiz-main" data-action="replay">${t("qv_replay")}</button>
                ${offline}`;
            return;
        }

        const item = quiz[state.questions[state.index]];
        const answered = state.chosen !== null;

        const choices = state.order.map(pos => {
            let cls = "quiz-choice";
            let mark = "";
            if (answered && pos === item.answer) { cls += " good"; mark = " ✓"; }
            else if (answered && pos === state.chosen) { cls += " bad"; mark = " ✗"; }
            return `<button type="button" class="${cls}" data-choice="${pos}" ${answered ? "disabled" : ""}>${item.options[currentLang][pos]}${mark}</button>`;
        }).join("");

        let feedback = "";
        if (answered) {
            feedback = state.chosen === item.answer
                ? t("qv_good")
                : `${t("qv_bad")} ${item.options[currentLang][item.answer]}`;
            feedback += `<span class="quiz-explain" style="display:block">${item.explain[currentLang]}</span>`;
        }

        panel.innerHTML = `${toolbar}
            <h3>🧠 ${t("qv_title")}</h3>
            <p class="quiz-meta">${t("qv_progress")} ${state.index + 1} / ${TOTAL} · ${t("qv_score")} : ${state.score}</p>
            <p class="quiz-question"><span class="quiz-icon">${item.icon}</span>${item.q[currentLang]}</p>
            <div class="quiz-choices">${choices}</div>
            <p class="quiz-feedback" role="status">${feedback}</p>
            ${answered ? `<button type="button" class="quiz-main" data-action="next">${t(state.index === TOTAL - 1 ? "qv_result" : "qv_next")}</button>` : ""}
            ${offline}`;
    }

    function showPanel() {
        // Un seul quiz ouvert à la fois
        document.querySelectorAll(".quiz-panel").forEach(p => { if (p !== panel) p.hidden = true; });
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
            if (state.chosen === quiz[state.questions[state.index]].answer) state.score++;
            else shakeScreen(); // 🌊 remous en cas d'erreur
        } else if (action === "next") {
            state.index++;
            state.chosen = null;
            state.order = shuffle([0, 1, 2, 3]);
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

    // Passent après les écouteurs de script.js : langue et thème sont déjà à jour
    document.getElementById("lang-toggle").addEventListener("click", () => {
        if (!panel.hidden) render();
    });
    document.getElementById("theme-toggle").addEventListener("click", () => {
        if (!panel.hidden) render();
    });
})();
