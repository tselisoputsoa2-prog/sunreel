"use strict";
// Shared helpers: storage, accounts, My List, cards, details modal.
const $ = (s) => document.querySelector(s);
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

// ---------- Accounts (front-end demo: stored in this browser only) ----------
const Auth = {
  users: () => store.get("sunreel.users", {}),
  current() { const e = store.get("sunreel.session", null); const u = e && this.users()[e]; return u ? { email: e, name: u.name } : null; },
  async hash(pw, salt) {
    if (window.crypto && crypto.subtle) {
      const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + pw));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
    }
    return btoa(unescape(encodeURIComponent(salt + pw)));
  },
  async signUp(name, email, pw) {
    email = email.trim().toLowerCase();
    const users = this.users();
    if (users[email]) return { ok: false, error: "An account with this email already exists. Try signing in." };
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, "0")).join("");
    users[email] = { name: name.trim(), salt, hash: await this.hash(pw, salt) };
    store.set("sunreel.users", users); store.set("sunreel.session", email);
    return { ok: true };
  },
  async signIn(email, pw) {
    email = email.trim().toLowerCase();
    const u = this.users()[email];
    if (!u || (await this.hash(pw, u.salt)) !== u.hash) return { ok: false, error: "Email or password is incorrect." };
    store.set("sunreel.session", email);
    return { ok: true };
  },
  signOut() { store.del("sunreel.session"); }
};

// ---------- My List (separate list per signed-in user, plus a guest list) ----------
const listKey = () => "sunreel.mylist" + (Auth.current() ? "." + Auth.current().email : "");
let myList = store.get(listKey(), []);
const byId = (id) => CATALOGUE.find((t) => t.id === Number(id));
const inList = (id) => myList.includes(Number(id));
function updateCount() { const c = $("#listCount"); if (c) c.textContent = myList.length; }

function toggle(id) {
  id = Number(id); const t = byId(id); let msg;
  if (inList(id)) { myList = myList.filter((x) => x !== id); msg = `Removed “${t.title}” from My List.`; }
  else { myList.push(id); msg = `Added “${t.title}” to My List.`; }
  store.set(listKey(), myList); updateCount();
  if (typeof onListChange === "function") onListChange(msg);
  syncModalBtn();
}

// ---------- Cards: the trailer is the thumbnail ----------
function thumb(t) {
  if (t.video) return `<video src="${t.video}#t=3" muted loop playsinline preload="metadata" aria-label="Trailer preview for ${t.title}"></video><span class="play" aria-hidden="true">▶</span>`;
  return `<svg viewBox="0 0 320 180" role="img" aria-label="${t.title} artwork"><defs><linearGradient id="g${t.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${t.hue} 55% 38%)"/><stop offset="1" stop-color="hsl(${(t.hue + 50) % 360} 50% 18%)"/></linearGradient></defs><rect width="320" height="180" fill="url(#g${t.id})"/><text x="16" y="150" fill="#fff" font-family="sans-serif" font-weight="700" font-size="22">${t.title}</text></svg><span class="soon">Trailer coming soon</span>`;
}
function card(t, wrap) {
  const html = `<article class="card-v">
    <div class="thumb" data-open="${t.id}" role="button" tabindex="0" aria-label="Open details for ${t.title}">${thumb(t)}</div>
    <div class="card-b"><h3>${t.title}</h3>
    <div class="meta">${t.genre} · ${t.type} · ${t.year} · ${t.duration}</div>
    <p class="desc">${t.description}</p>
    <button class="btn btn-sm ${inList(t.id) ? "btn-outline-warning" : "btn-warning"}" data-add="${t.id}">${inList(t.id) ? "Remove from list" : "Add to My List"}</button></div></article>`;
  return wrap ? `<div class="col-12 col-sm-6 col-lg-4 col-xl-3">${html}</div>` : html;
}

// ---------- Details modal ----------
let modal, current = null;
function openDetail(id) {
  const t = byId(id); current = t.id;
  $("#dTitle").textContent = t.title;
  $("#dMeta").textContent = `${t.genre} · ${t.type} · ${t.year} · ${t.duration}`;
  $("#dDesc").textContent = t.description;
  $("#dMedia").innerHTML = t.video ? `<video src="${t.video}" controls autoplay playsinline>Your browser cannot play this trailer.</video>` : `<div class="thumb">${thumb(t)}</div>`;
  syncModalBtn(); modal.show();
}
function syncModalBtn() { if (current) $("#dAdd").textContent = inList(current) ? "Remove from My List" : "Add to My List"; }

document.addEventListener("click", (e) => {
  const open = e.target.closest("[data-open]"), add = e.target.closest("[data-add]");
  if (open) openDetail(open.dataset.open); else if (add) toggle(add.dataset.add);
});
document.addEventListener("keydown", (e) => {
  const th = e.target.closest && e.target.closest(".thumb[data-open]");
  if (th && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDetail(th.dataset.open); }
});
document.addEventListener("mouseover", (e) => { const v = e.target.closest(".thumb")?.querySelector("video"); if (v) v.play().catch(() => {}); });
document.addEventListener("mouseout", (e) => { const v = e.target.closest(".thumb")?.querySelector("video"); if (v) { v.pause(); v.currentTime = 3; } });

// ---------- Navbar account area ----------
function renderAuthNav() {
  const box = $("#authNav"), u = Auth.current();
  if (!u) { box.innerHTML = `<a class="btn btn-warning btn-sm" href="signin.html">Sign in</a>`; return; }
  box.innerHTML = `<span class="small"></span><button class="btn btn-outline-light btn-sm" id="signOut">Sign out</button>`;
  box.firstChild.textContent = `Hi, ${u.name.split(" ")[0]}`;
  $("#signOut").addEventListener("click", () => { Auth.signOut(); location.href = "index.html"; });
}

modal = new bootstrap.Modal($("#detail"));
$("#detail").addEventListener("hidden.bs.modal", () => { $("#dMedia").innerHTML = ""; current = null; });
$("#dAdd").addEventListener("click", () => current && toggle(current));
renderAuthNav(); updateCount();
