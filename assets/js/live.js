/* Sprites only move while somebody can see them. */
(function () {
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js");
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) { e.target.classList.toggle("live", e.isIntersecting); });
  }, { rootMargin: "80px" });
  document.querySelectorAll("[data-live]").forEach(function (el) { io.observe(el); });
})();
