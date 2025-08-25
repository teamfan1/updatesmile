async function inject(selector, url) {
  const host = document.querySelector(selector);
  if (!host) return;
  const res = await fetch(url, { cache: "no-cache" });
  host.innerHTML = await res.text();
}

document.addEventListener("DOMContentLoaded", async () => {
// вычисляем базовый путь каталога, где лежит текущая страница
const basePath = location.pathname.replace(/[^/]+$/, ''); // '/landers/lastimesmile/'

await inject("#app-header", basePath + "partials/header.html");
await inject("#app-footer", basePath + "partials/footer.html");
  document.dispatchEvent(new Event("layout:ready"));
});
