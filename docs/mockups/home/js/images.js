// The images load as the page comes near them, never all at once: with loading="lazy", a browser takes
// everything up to 2,500 px under the screen, the whole page here (491 KB). A tile or a weapon names
// its image in data-image, a ground of the game its theme in data-ground.
const urlOf = (file) => new URL(`../../src/assets/game/${file}.webp`, location.href).href;
const showImage = (host) => {
  if (host.dataset.image) host.src = urlOf(host.dataset.image);
  if (host.dataset.ground) host.style.setProperty("--ground-image", `url(${urlOf(`ground-${host.dataset.ground}`)})`);
};
const nearScreen = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) if (isIntersecting) { nearScreen.unobserve(target); showImage(target); }
}, { rootMargin: "300px 0px" });
/** Watches the images not shown yet; an image whose name changed is shown again at once. */
const watchImages = () => {
  for (const host of document.querySelectorAll("[data-image], [data-ground]")) {
    const name = host.dataset.image ?? host.dataset.ground;
    if (host.watched && host.watched !== name) nearScreen.unobserve(host);
    if (host.watched !== name) { host.watched = name; nearScreen.observe(host); }
  }
};
