function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}
