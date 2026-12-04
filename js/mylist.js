"use strict";
function render(msg) {
  const items = myList.map(byId).filter(Boolean);
  $("#listGrid").innerHTML = items.map((t) => card(t, true)).join("");
  const box = $("#listAlert");
  const text = msg || (items.length ? "" : "Your list is empty. Choose Add to My List on any title in Browse.");
  box.textContent = text; box.classList.toggle("d-none", !text);
}
function onListChange(msg) { render(msg); }
render();
