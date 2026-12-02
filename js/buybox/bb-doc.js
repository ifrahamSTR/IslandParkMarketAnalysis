/**
 * Buy Boxes page: the document block.
 * The rendered .docx files stay word for word; the only addition is the property's
 * name beside each Airbnb link whose text doesn't already name it (names from BBC.names).
 */
(function () {
  function init() {
    const d = document.getElementById("bbx-doc");
    if (!d) return;
    d.querySelectorAll(".docx-table a[href*='airbnb.com/rooms/']").forEach((a) => {
      const m = /rooms\/(\d+)/.exec(a.getAttribute("href"));
      if (!m || !BBC.names[m[1]]) return;
      const nm = BBC.names[m[1]];
      if (a.textContent.indexOf(nm.short) >= 0 || a.textContent.indexOf(nm.name) >= 0) return; // the link already names it (Medium Cabins document)
      const s = document.createElement("span");
      s.className = "docx-alias";
      s.textContent = BBC.names[m[1]].short;
      a.insertAdjacentElement("afterend", s);
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
