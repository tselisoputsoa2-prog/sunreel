"use strict";
function onListChange() {}
const flag = (el, bad) => el.classList.toggle("is-invalid", bad);

function showSignedIn() {
  const u = Auth.current();
  $("#authBox").classList.toggle("d-none", !!u);
  const box = $("#signedIn");
  box.classList.toggle("d-none", !u);
  if (u) {
    box.textContent = `You are signed in as ${u.name} (${u.email}). `;
    const a = document.createElement("a"); a.href = "browse.html"; a.textContent = "Browse titles"; box.appendChild(a);
  }
}

$("#upForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#upName"), email = $("#upEmail"), pw = $("#upPw"), pw2 = $("#upPw2");
  flag(name, !name.checkValidity()); flag(email, !email.checkValidity());
  flag(pw, !pw.checkValidity()); flag(pw2, pw.value !== pw2.value || !pw2.value);
  const msg = $("#upMsg");
  if (!e.target.checkValidity() || pw.value !== pw2.value) { msg.innerHTML = `<div class="alert alert-danger">Fix the highlighted fields and try again.</div>`; return; }
  const r = await Auth.signUp(name.value, email.value, pw.value);
  if (!r.ok) { msg.innerHTML = `<div class="alert alert-danger"></div>`; msg.firstChild.textContent = r.error; return; }
  msg.innerHTML = `<div class="alert alert-success">Account created. Taking you to Browse…</div>`;
  setTimeout(() => (location.href = "browse.html"), 1200);
});

$("#inForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = $("#inEmail"), pw = $("#inPw"), msg = $("#inMsg");
  flag(email, !email.checkValidity()); flag(pw, !pw.value);
  if (!email.checkValidity() || !pw.value) { msg.innerHTML = `<div class="alert alert-danger">Enter your email and password.</div>`; return; }
  const r = await Auth.signIn(email.value, pw.value);
  if (!r.ok) { msg.innerHTML = `<div class="alert alert-danger"></div>`; msg.firstChild.textContent = r.error; return; }
  msg.innerHTML = `<div class="alert alert-success">Signed in. Taking you to Browse…</div>`;
  setTimeout(() => (location.href = "browse.html"), 1000);
});

if (location.hash === "#signup") bootstrap.Tab.getOrCreateInstance($("#tabUp")).show();
showSignedIn();
