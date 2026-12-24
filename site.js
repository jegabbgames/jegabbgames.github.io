/* The one place for numbers that change with a release.
   Leave a size empty ("") and the page simply shows none. */
window.SITE = {
  version: "1.4.1",
  sizes: {
    windows: "121 MB",
    mac: "131 MB",
    iphone: "30 MB"
  }
};

document.querySelectorAll("[data-version]").forEach(function (el) {
  el.textContent = window.SITE.version;
});
document.querySelectorAll("[data-size]").forEach(function (el) {
  var size = window.SITE.sizes[el.dataset.size];
  if (size !== undefined) el.textContent = size;
});
