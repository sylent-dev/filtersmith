// The legal notice (specs.md, Legal notice), in the layout of the one of Exile Market (its
// src/components/legal-page.astro) in cream: its title on the honeycomb, one column of text, white
// headings, cream links, then an outlined button back to the home page.
// The draft of src/content/legal.json (step 10c).
const away = (address, words) => `<a href="${address}" target="_blank" rel="noopener">${words}</a>`;
const ISSUES = "https://github.com/sylent-dev/filtersmith/issues";
const GITHUB_PRIVACY = "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement";
const NEVERSINK = "https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2";

const LEGAL = {
  en: {
    heading: "Legal notice",
    back: "Back to the home page",
    sections: [
      ["Publisher", [
        "Sylent, a natural person, publishes this site on a non-professional basis.",
        "As article 1-1, II of the law of 21 June 2004 (LCEN) allows, the publisher doesn’t show their identity here: the host named below holds it, through the publisher’s account.",
        `To contact the publisher: ${away(ISSUES, "open an issue on GitHub")}.`,
      ]],
      ["Host", [
        "GitHub, Inc. (GitHub Pages)",
        "88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States",
        "+1 877 448 4820",
      ]],
      ["Personal data", [
        "Your answers and the items you paste stay in your browser, on this device. They are never sent. “Reset to defaults” puts the suggested answers back in their place. If you let the site install the filters in your game folder, your browser remembers that folder, on this device too. To make it forget the folder, clear the data of this site in your browser.",
        `The site counts its visits and its downloads with GoatCounter, without a cookie and without storing anything in your browser: pages, source of the visit, browser, system, screen size, country, language. The counts are anonymous and hosted by GoatCounter. ${away("https://www.goatcounter.com/help/privacy", "Read its privacy policy")}.`,
        `GitHub, which hosts the site, logs the IP address of each visitor for security purposes. ${away(GITHUB_PRIVACY, "Read its privacy statement")}.`,
        `The publisher holds nothing that tells who you are. For a question about your data, ${away(ISSUES, "open an issue on GitHub")}; you can also complain to the ${away("https://www.cnil.fr/en", "CNIL")}, the French data protection authority.`,
      ]],
      ["Credits", [
        `The filters are built on ${away(NEVERSINK, "NeverSink’s loot filter for PoE2")}, © 2026 NeverSink, under the ${away(`${NEVERSINK}/blob/main/LICENSE`, "MIT licence")}.`,
        `The names of the items come from ${away("https://github.com/Kvan7/Exiled-Exchange-2", "Exiled Exchange 2")}, © 2020 Alexander Drozdov, under the MIT licence.`,
        "Manrope and Alegreya SC, under the SIL Open Font License.",
      ]],
      ["Trademarks", [
        "Path of Exile is a trademark of Grinding Gear Games, and the images of the game belong to them.",
        "Filtersmith isn’t affiliated with or endorsed by Grinding Gear Games or NeverSink in any way.",
      ]],
    ],
  },
  fr: {
    heading: "Mentions légales",
    back: "Retour à l’accueil",
    sections: [
      ["Éditeur", [
        "Sylent, personne physique, édite ce site à titre non professionnel.",
        "Comme le permet l’article 1-1, II de la loi du 21 juin 2004 (LCEN), l’éditeur n’affiche pas ici son identité : l’hébergeur indiqué ci-dessous la détient, par le compte de l’éditeur.",
        `Pour contacter l’éditeur : ${away(ISSUES, "ouvre un ticket sur GitHub")}.`,
      ]],
      ["Hébergeur", [
        "GitHub, Inc. (GitHub Pages)",
        "88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis",
        "+1 877 448 4820",
      ]],
      ["Données personnelles", [
        "Tes réponses et les objets que tu colles restent dans ton navigateur, sur cet appareil. Ils ne sont jamais envoyés. « Revenir aux réglages par défaut » remet les réponses suggérées à leur place. Si tu laisses le site installer les filtres dans le dossier du jeu, ton navigateur se souvient de ce dossier, sur cet appareil aussi. Pour qu’il l’oublie, efface les données de ce site dans ton navigateur.",
        `Le site compte ses visites et ses téléchargements avec GoatCounter, sans cookie et sans rien enregistrer dans ton navigateur : pages, provenance de la visite, navigateur, système, taille de l’écran, pays, langue. Ces statistiques sont anonymes et hébergées par GoatCounter. ${away("https://www.goatcounter.com/help/privacy", "Lire sa politique de confidentialité")}.`,
        `GitHub, qui héberge le site, enregistre l’adresse IP de chaque visiteur pour des raisons de sécurité. ${away(GITHUB_PRIVACY, "Lire sa déclaration de confidentialité")}.`,
        `L’éditeur ne détient rien qui dise qui tu es. Pour une question sur tes données, ${away(ISSUES, "ouvre un ticket sur GitHub")} ; tu peux aussi adresser une réclamation à la ${away("https://www.cnil.fr/fr", "CNIL")}.`,
      ]],
      ["Crédits", [
        `Les filtres reposent sur ${away(NEVERSINK, "le filtre de loot de NeverSink pour PoE2")}, © 2026 NeverSink, sous ${away(`${NEVERSINK}/blob/main/LICENSE`, "licence MIT")}.`,
        `Les noms des objets viennent d’${away("https://github.com/Kvan7/Exiled-Exchange-2", "Exiled Exchange 2")}, © 2020 Alexander Drozdov, sous licence MIT.`,
        "Manrope et Alegreya SC, sous licence SIL Open Font License.",
      ]],
      ["Marques", [
        "Path of Exile est une marque de Grinding Gear Games, à qui appartiennent les images du jeu.",
        "Filtersmith n’est ni affilié à Grinding Gear Games ou à NeverSink, ni approuvé par eux.",
      ]],
    ],
  },
};

const legalTitle = () => `<section class="fs-wrap fs-legal-head"><h1>${LEGAL[lang].heading}</h1></section>`;
// The outlined button of Exile Market: under the pointer or the focus, a cream line draws itself
// clockwise over its border.
const outlineButton = (state, words) => `<a class="fs-outline" href="${pageOf(state)}" data-state="${state}"><span>${words}</span><svg aria-hidden="true"><rect></rect><rect pathLength="1"></rect></svg></a>`;
const legalPage = () => `<main class="fs-wrap"><div class="fs-legal">
  ${LEGAL[lang].sections.map(([title, lines]) => `<section><h2>${title}</h2>${lines.map((line) => `<p>${line}</p>`).join("")}</section>`).join("")}
  <p class="fs-legal-back">${outlineButton("answers", LEGAL[lang].back)}</p></div></main>`;
