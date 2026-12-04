"use strict";
function render() {
  $("#rowTrending").innerHTML = CATALOGUE.filter((t) => t.row === "trending").map((t) => card(t)).join("");
  $("#rowNew").innerHTML = CATALOGUE.filter((t) => t.row === "new").map((t) => card(t)).join("");
}
function onListChange() { render(); }
render();
