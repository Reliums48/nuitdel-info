const traduction = {
    fr: {
        page_title: "Shuttle Adventure | Eurotunnel",
        nav_home: "Accueil",
        nav_journey: "Traversée",
        nav_activities: "Activités",
        connected: "Connecté",

        hero_tag: "🌍 VOTRE VOYAGE COMMENCE ICI",
        hero_title: "35 minutes.<br><span>Une aventure.</span>",
        hero_text: "Bienvenue à bord du Shuttle ! Découvrez une nouvelle façon de vivre votre traversée sous la Manche.",
        hero_btn: "Commencer la traversée →",
        country_fr: "🇫🇷 FRANCE",
        country_uk: "🇬🇧 ROYAUME-UNI",

        journey_tag: "🚇 EN DIRECT DU TUNNEL",
        journey_title: "Votre traversée",
        journey_sub: "Profitez du voyage, nous nous occupons du reste.",
        departure_label: "DÉPART",
        arrival_label: "ARRIVÉE",
        from_country: "🇫🇷 France",
        to_country: "🇬🇧 Angleterre",
        progress_label: "Progression du voyage",
        bottom_departure: "Départ",
        bottom_arrival: "Arrivée dans 35 minutes",

        events_tag: "⚡ ÉVÉNEMENTS",
        events_title: "La vie sous la Manche",
        events_sub: "Le voyage peut réserver quelques surprises !",
        event1_title: "Remous sous la Manche",
        event1_text: "Le train tremble légèrement. Tout va bien !",
        event1_status: "Événement spécial",

        theme_dark_title: "Vous êtes dans le tunnel",
        theme_dark_text: "Bienvenue dans l'obscurité.",
        theme_dark_btn: "Sortir du tunnel",
        theme_light_title: "Hors du tunnel",
        theme_light_text: "Les lumières se rallument. Le soleil se lève.",
        theme_light_btn: "Entrer dans le tunnel",

        lang_icon: "🇫🇷",
        lang_title: "Langue : Français",
        lang_text: "On passe la frontière ! Changement de langue ?",
        lang_btn: "English mode",

        act_tag: "🎲 PAUSE EN FAMILLE",
        act_title: "On ne s'ennuie pas à bord !",
        act_sub: "Des activités accessibles même sans Internet.",
        act1_title: "Quiz du voyage",
        act1_text: "Testez vos connaissances sur la France et l'Angleterre.",
        act1_btn: "Jouer au quiz →",
        act2_title: "Chasse au trésor",
        act2_text: "Retrouvez les objets cachés dans notre univers.",
        act2_btn: "Commencer →",
        act3_title: "Défi bilingue",
        act3_text: "Apprenez quelques mots anglais en vous amusant.",
        act3_btn: "Découvrir →",

        offline_title: "Pas de réseau ? Aucun problème !",
        offline_text: "Vos activités et les fonctionnalités essentielles restent accessibles pendant toute la traversée.",
        offline_badge: "MODE HORS LIGNE",

        footer_text: "Une traversée plus amusante avec Eurotunnel.",
        footer_small: "Projet étudiant - La Nuit de l'Info 2026"
    },

    en: {
        page_title: "Shuttle Adventure | Eurotunnel",
        nav_home: "Home",
        nav_journey: "Crossing",
        nav_activities: "Activities",
        connected: "Connected",

        hero_tag: "🌍 YOUR JOURNEY STARTS HERE",
        hero_title: "35 minutes.<br><span>One adventure.</span>",
        hero_text: "Welcome aboard the Shuttle! Discover a new way to experience your crossing under the Channel.",
        hero_btn: "Start the crossing →",
        country_fr: "🇫🇷 FRANCE",
        country_uk: "🇬🇧 UNITED KINGDOM",

        journey_tag: "🚇 LIVE FROM THE TUNNEL",
        journey_title: "Your crossing",
        journey_sub: "Enjoy the ride, we'll take care of the rest.",
        departure_label: "DEPARTURE",
        arrival_label: "ARRIVAL",
        from_country: "🇫🇷 France",
        to_country: "🇬🇧 England",
        progress_label: "Journey progress",
        bottom_departure: "Departure",
        bottom_arrival: "Arriving in 35 minutes",

        events_tag: "⚡ EVENTS",
        events_title: "Life under the Channel",
        events_sub: "The journey may hold a few surprises!",
        event1_title: "Turbulence under the Channel",
        event1_text: "The train shakes slightly. Everything is fine!",
        event1_status: "Special event",

        theme_dark_title: "You are in the tunnel",
        theme_dark_text: "The lights go out. Welcome to the darkness.",
        theme_dark_btn: "Exit the tunnel",
        theme_light_title: "Out of the tunnel",
        theme_light_text: "The lights are back on. The sun is rising.",
        theme_light_btn: "Enter the tunnel",

        lang_icon: "🇬🇧",
        lang_title: "Language : English",
        lang_text: "We cross the border ! Change language ?",
        lang_btn: "Mode français",

        act_tag: "🎲 FAMILY BREAK",
        act_title: "No boredom on board!",
        act_sub: "Activities available even without Internet.",
        act1_title: "Journey quiz",
        act1_text: "Test your knowledge about France and England.",
        act1_btn: "Play the quiz →",
        act2_title: "Treasure hunt",
        act2_text: "Find the hidden objects in our world.",
        act2_btn: "Start →",
        act3_title: "Bilingual challenge",
        act3_text: "Learn a few English words while having fun.",
        act3_btn: "Discover →",

        offline_title: "No network? No problem!",
        offline_text: "Your activities and essential features remain available throughout the crossing.",
        offline_badge: "OFFLINE MODE",

        footer_text: "A more fun crossing with Eurotunnel.",
        footer_small: "Student project - La Nuit de l'Info 2026"
    }
};

const themeToggle = document.getElementById("theme-toggle");
const themeTxt = document.getElementById("theme-txt");
const themeTitre = document.getElementById("theme-titre");

const langToggle = document.getElementById("lang-toggle");
const langTxt = document.getElementById("lang-txt");
const langTitre = document.getElementById("lang-titre");
const langIcon = document.getElementById("lang-icon");

let currentTheme = localStorage.getItem("theme") || "light";
let currentLang = localStorage.getItem("lang") || "fr";

//Changement de thème
function t(key) {
    return traduction[currentLang][key];
}

function applyTheme() {
    if (currentTheme === "dark") {
        document.body.classList.remove("light-mode");
        themeTitre.textContent = t("theme_dark_title");
        themeTxt.textContent = t("theme_dark_text");
        themeToggle.textContent = t("theme_dark_btn");
    } else {
        document.body.classList.add("light-mode");
        themeTitre.textContent = t("theme_light_title");
        themeTxt.textContent = t("theme_light_text");
        themeToggle.textContent = t("theme_light_btn");
    }
}

//Changement de langue
function applyLang() {
    document.documentElement.lang = currentLang;
    document.title = t("page_title");

    document.querySelectorAll("[data-i18n]").forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll("[data-i18n-html]").forEach(el => {
        el.innerHTML = t(el.dataset.i18nHtml);
    });

    langIcon.textContent = t("lang_icon");
    langTitre.textContent = t("lang_title");
    langTxt.textContent = t("lang_text");
    langToggle.textContent = t("lang_btn");

    applyTheme();
}

themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "light" ? "dark" : "light";
    localStorage.setItem("theme", currentTheme);
    applyTheme();
});

langToggle.addEventListener("click", () => {
    currentLang = currentLang === "fr" ? "en" : "fr";
    localStorage.setItem("lang", currentLang);
    applyLang();
});

const shakeTrigger = document.getElementById("shake-toggle");

function shakeScreen() {
    // Relance l'animation même si elle est déjà en cours
    document.body.classList.remove("shake");
    void document.body.offsetWidth;
    document.body.classList.add("shake");

    // Petite vibration sur mobile (si supportée)
    if (navigator.vibrate) {
        navigator.vibrate([60, 40, 60, 40, 60]);
    }
}

// Retire la classe à la fin de l'animation du body
document.body.addEventListener("animationend", (e) => {
    if (e.target === document.body) {
        document.body.classList.remove("shake");
    }
});

shakeTrigger.addEventListener("click", shakeScreen);

applyLang();