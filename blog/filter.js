// Tag filter for the blog index. Works without JS (every post shows; tag links reload with ?tag=).
// With JS: a chip bar, aria-pressed state, sections with no match hide, and ?tag= stays shareable.
(function () {
  var bar = document.getElementById("tagbar");
  var empty = document.getElementById("filter-empty");
  if (!bar) return;
  var items = Array.prototype.slice.call(document.querySelectorAll(".blog-section .entries > li[data-tags]"));
  var counts = {};
  items.forEach(function (li) { li.dataset.tags.split(/\s+/).forEach(function (t) { if (t) counts[t] = (counts[t] || 0) + 1; }); });
  var tags = Object.keys(counts).sort();
  function chip(tag, label) {
    var b = document.createElement("button");
    b.type = "button"; b.dataset.tag = tag; b.textContent = label;
    b.addEventListener("click", function () { apply(tag, true); });
    return b;
  }
  bar.appendChild(chip("", "All posts"));
  tags.forEach(function (t) { bar.appendChild(chip(t, t + " (" + counts[t] + ")")); });
  bar.hidden = false;
  function apply(tag, push) {
    var shown = 0;
    items.forEach(function (li) {
      var on = !tag || li.dataset.tags.split(/\s+/).indexOf(tag) >= 0;
      li.hidden = !on; if (on) shown++;
    });
    document.querySelectorAll(".blog-section").forEach(function (sec) {
      sec.hidden = !sec.querySelector(".entries > li:not([hidden])");
    });
    empty.hidden = shown > 0;
    bar.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tag === tag)); });
    if (push) {
      var url = tag ? "?tag=" + encodeURIComponent(tag) : location.pathname;
      history.replaceState(null, "", url);
    }
  }
  // In-page tag links filter instead of reloading.
  document.querySelectorAll(".blog-section .tags a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var t = new URL(a.href, location.href).searchParams.get("tag");
      if (t) { e.preventDefault(); apply(t, true); bar.scrollIntoView({ block: "nearest" }); }
    });
  });
  var start = new URLSearchParams(location.search).get("tag") || "";
  apply(tags.indexOf(start) >= 0 ? start : "", false);
})();
