"use strict";
// Fetch the FAQ from local JSON, with a loading message and an error fallback.
async function loadFaq() {
  const status = $("#faqStatus");
  status.textContent = "Loading help…";
  try {
    const res = await fetch("data/faq.json");
    if (!res.ok) throw new Error(res.status);
    const faq = await res.json();
    $("#faq").innerHTML = faq.map((f, i) => `<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ${i ? "collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#f${i}" aria-expanded="${!i}">${f.q}</button></h3><div id="f${i}" class="accordion-collapse collapse ${i ? "" : "show"}" data-bs-parent="#faq"><div class="accordion-body">${f.a}</div></div></div>`).join("");
    status.remove();
  } catch (err) {
    status.innerHTML = `Help articles could not load. Check your connection or email team@sunreel.example. If you opened this file directly from your computer, use the hosted link instead. <button class="btn btn-sm btn-outline-warning" id="retry">Try again</button>`;
    $("#retry").addEventListener("click", loadFaq);
  }
}
function onListChange() {}
loadFaq();
