// The not-found page (404.html), in the layout of the one of Exile Market: a huge 404 behind the
// words, which stand in the second half of the page. The honeycomb stays behind the header and the
// footer (owner, 2026-12-23). The draft of src/content/not-found.json (step 9a).
const NOT_FOUND = {
  en: {
    heading: "Loot not found",
    lead: "This page doesn’t exist, or your filter hides it",
    back: "Back to the home page",
  },
  fr: {
    heading: "Loot introuvable",
    lead: "Cette page n’existe pas, ou ton filtre la cache",
    back: "Retour à l’accueil",
  },
};

const notFoundPage = () => {
  const { heading: title, lead, back } = NOT_FOUND[lang];
  return `<main class="fs-wrap fs-not-found"><p class="fs-not-found-code" aria-hidden="true">404</p>
  <div class="fs-not-found-words">
    <h1>${title}</h1><p class="fs-not-found-lead">${lead}</p>${outlineButton(HOME, back)}</div></main>`;
};

// The strength of the 404, tuned with the slider of the viewer.
window.setCode = (percent) => document.documentElement.style.setProperty("--code-opacity", percent / 100);
window.setCode(new URLSearchParams(location.search).get("code") ?? 9);
