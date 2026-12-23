// The not-found page (404.html), in the layout of the one of Exile Market: a huge 404 behind, on the
// honeycomb, and the words in the second half of the page. The page asked for is drawn as a drop that
// the filter hides, as on the preview. The draft of src/content/not-found.json (step 9a).
const NOT_FOUND = {
  en: {
    drop: "The Lost Page",
    heading: "Loot not found",
    lead: "This page doesn’t exist, or your filter hides it",
    back: "Back to the home page",
  },
  fr: {
    drop: "La page perdue",
    heading: "Loot introuvable",
    lead: "Cette page n’existe pas, ou ton filtre la cache",
    back: "Retour à l’accueil",
  },
};

const notFoundPage = () => {
  const { drop, heading: title, lead, back } = NOT_FOUND[lang];
  return `<main class="fs-wrap fs-not-found"><p class="fs-not-found-code" aria-hidden="true">404</p>
  <div class="fs-not-found-words">
    <p class="fs-drop is-hidden" aria-hidden="true"><span class="fs-drop-label">${drop}</span><span class="fs-drop-hidden">${text.hidden}</span></p>
    <h1>${title}</h1><p class="fs-not-found-lead">${lead}</p>${outlineButton(HOME, back)}</div></main>`;
};
