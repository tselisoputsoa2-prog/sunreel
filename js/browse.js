"use strict";
const genres = [...new Set(CATALOGUE.map((t) => t.genre))].sort();
$("#genre").innerHTML = `<option value="">All genres</option>` + genres.map((g) => `<option>${g}</option>`).join("");

function render() {
  const q = $("#search").value.trim().toLowerCase(), g = $("#genre").value, ty = $("#type").value;
  const out = [];
  for (const t of CATALOGUE) {
    const text = (t.title + " " + t.description + " " + t.genre).toLowerCase();
    if (q && !text.includes(q)) continue;
    if (g && t.genre !== g) continue;
    if (ty && t.type !== ty) continue;
    out.push(t);
  }
  $("#grid").innerHTML = out.map((t) => card(t, true)).join("");
  $("#status").textContent = out.length ? `Showing ${out.length} of ${CATALOGUE.length} titles.` : "No titles match. Clear the search or choose another genre.";
}
function onListChange() { render(); }
$("#search").addEventListener("input", render);
$("#genre").addEventListener("change", render);
$("#type").addEventListener("change", render);
render();
