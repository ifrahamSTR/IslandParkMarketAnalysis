/**
 * Buy Boxes page: the document block.
 * The rendered .docx stays word for word; the only addition is the property's
 * name beside each Airbnb link (names from BBC.names).
 */
(function () {
  function init() {
    const d = document.getElementById("bbx-doc");
    if (!d) return;
    d.querySelectorAll(".docx-table a[href*='airbnb.com/rooms/']").forEach((a) => {
      const m = /rooms\/(\d+)/.exec(a.getAttribute("href"));
      if (!m || !BBC.names[m[1]]) return;
      const s = document.createElement("span");
      s.className = "docx-alias";
      s.textContent = BBC.names[m[1]].short;
      a.insertAdjacentElement("afterend", s);
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
