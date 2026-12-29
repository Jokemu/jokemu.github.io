// Porsche 924 klusjeslijst: gedeelde lijst met klussen, live via Firebase.

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { firebaseConfig, GEBRUIKERS } from "../config.js";
import { STARTKLUSSEN as SEED } from "./startklussen.js";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";
import { opgeslagen } from "../gedeeld/opslaan.js?v=1";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("klussen");

const nietIngesteld = String(firebaseConfig.apiKey).includes("PLAK");
const fbApp = initializeApp(
  nietIngesteld ? { apiKey: "x", projectId: "x", appId: "x" } : firebaseConfig,
);
// Net als in gedeeld/firebase.js
const auth = initializeAuth(fbApp, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
});
let fs;
try {
  fs = initializeFirestore(fbApp, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
} catch (e) {
  fs = initializeFirestore(fbApp, {});
}
const naam = (m) => {
  m = String(m || "").toLowerCase();
  const u = GEBRUIKERS.find((x) => x.email.toLowerCase() === m);
  return u ? u.naam : m.split("@")[0];
};
let unsub = null;
const B = {
  kind: "firebase",
  gebruikers: GEBRUIKERS,
  start(h) {
    if (nietIngesteld) {
      h.state(
        "error",
        "Bijna klaar: Firebase is nog niet ingesteld. Vul config.js in, zie LEESMIJ.",
      );
      return;
    }
    onAuthStateChanged(auth, (u) => {
      if (unsub) {
        unsub();
        unsub = null;
      }
      if (!u) {
        // Inloggen gebeurt op de startpagina
        location.replace("../");
        return;
      }
      const id = String(u.email || "").toLowerCase();
      h.state("loading");
      h.me({ id, name: naam(id) });
      unsub = onSnapshot(
        collection(fs, "klussen"),
        { includeMetadataChanges: true },
        (s) =>
          h.items(
            s.docs.map((d) => ({ id: d.id, ...d.data() })),
            s.metadata.fromCache,
          ),
        (e) =>
          h.state(
            "error",
            e.code === "permission-denied"
              ? "Dit account mag de lijst (nog) niet zien. Staat je e-mailadres in de regels van Firebase?"
              : "De lijst kon niet laden. Check je internet.",
          ),
      );
    });
  },
  save: (id, d) => opgeslagen(setDoc(doc(fs, "klussen", id), d)),
  remove: (id) => opgeslagen(deleteDoc(doc(fs, "klussen", id))),
  names: async (ids) => Object.fromEntries(ids.map((id) => [id, naam(id)])),
  login: (m, p) => signInWithEmailAndPassword(auth, m, p),
  logout: () => signOut(auth),
  reset() {},
};

const SOORTEN = ["Nodig", "Comfort", "Esthetisch"];
const PRIO = { 1: "Eerst", 2: "Binnenkort", 3: "Later", 4: "Veel later" };
const PC = { 1: "#d5001c", 2: "#e07b24", 3: "#d1b23a", 4: "#9a9ea3" };
// Controlelampjes zoals in het dashboard: olie, temperatuur, klok en de handrem (die kan wachten)
const LAMP = {
  1: '<path d="M2.5 9.5h2.3l1.7 2H11l5.5-3 1 1.3L13 15H6V11.5M8 11.5V9.3h2.5M19 12.5c.9 1.2 1.3 1.9 1.3 2.5a1.3 1.3 0 0 1-2.6 0c0-.6.4-1.3 1.3-2.5Z"/>',
  2: '<path d="M12 4v8.5M12 4h3M12 7h3M3 17c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0"/><circle cx="12" cy="13.2" r="1.7"/>',
  3: '<circle cx="12" cy="12" r="7.5"/><path d="M12 7.5V12l3 2"/>',
  4: '<circle cx="12" cy="12" r="6"/><path d="M10.5 15V9h2a1.8 1.8 0 0 1 0 3.6h-2M4.5 6.5a9.5 9.5 0 0 0 0 11M19.5 6.5a9.5 9.5 0 0 1 0 11"/>',
};
const lamp = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${LAMP[p] || LAMP[4]}</svg>`;
const VINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4L18 8"/></svg>';
const WIE = ["Zelf", "Garage", "Zelf of garage"];
const VIEWS = ["uitleg", "nodig", "comfort", "esthetisch"];
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const LS = "p924-uitleg-gezien";
const gezien = () => {
  try {
    return localStorage.getItem(LS) === "1";
  } catch (e) {
    return false;
  }
};
const markeer = () => {
  try {
    localStorage.setItem(LS, "1");
  } catch (e) {}
};
// Opent op de lijst; de uitleg alleen via de knop rechtsboven (of #uitleg in het adres)
let view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "nodig";
let st = "loading",
  items = [],
  fromCache = true,
  me = null,
  names = {},
  errMsg = "";
let openId = null,
  confirmId = null,
  editId = null,
  popId = null,
  netKlaar = new Set(), // net afgevinkt, staat nog even op zijn oude plek
  klaarOpen = new Set(), // bij welke soort het lijstje met klaar openstaat
  herstel = null,
  swept = false,
  toastT,
  uxShown = false;
let fPrio = 2,
  fSoort = "Nodig",
  fWie = "Zelf";

/* ---------- meters ---------- */
const ARC = 2 * Math.PI * 30 * 0.75;
function dialSVG(label, mini) {
  let t = "";
  for (let k = 0; k <= 20; k++) {
    const a = ((135 + 13.5 * k) * Math.PI) / 180,
      maj = k % 5 === 0,
      r1 = maj ? 34 : 37,
      r2 = 41;
    t += `<line x1="${(50 + r1 * Math.cos(a)).toFixed(2)}" y1="${(50 + r1 * Math.sin(a)).toFixed(2)}" x2="${(50 + r2 * Math.cos(a)).toFixed(2)}" y2="${(50 + r2 * Math.sin(a)).toFixed(2)}" stroke="#fff" stroke-opacity="${maj ? 0.9 : 0.45}" stroke-width="${maj ? 1.6 : 0.9}" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="48.5" fill="url(#gBez)"/>
  <circle class="sel" cx="50" cy="50" r="48.3" fill="none" stroke="#d5001c" stroke-width="1.6"/>
  <circle cx="50" cy="50" r="45" fill="url(#gFace)"/>
  <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2.4" stroke-dasharray="${ARC.toFixed(2)} 999" transform="rotate(135 50 50)" stroke-linecap="round"/>
  <circle class="arc" cx="50" cy="50" r="30" fill="none" stroke="#d5001c" stroke-width="2.4" stroke-dasharray="0 999" transform="rotate(135 50 50)" stroke-linecap="round"/>
  ${t}
  ${mini ? "" : `<text class="cnt" x="50" y="77" text-anchor="middle">–</text>`}
  <g class="ndl" style="transform-origin:50px 50px;transform:rotate(135deg)"><path d="M47 50 L50 48.6 L88 50 L50 51.4 Z" fill="#ff2a3a"/><path d="M50 49 L41 50 L50 51 Z" fill="#ff2a3a" fill-opacity=".7"/></g>
  <circle cx="50" cy="50" r="5.2" fill="#1b1c1f" stroke="#45484d" stroke-width=".8"/><circle cx="50" cy="50" r="1.5" fill="#d5001c"/>
  <ellipse cx="50" cy="30" rx="34" ry="20" fill="url(#gGlass)"/>
 </svg>`;
}
function setDial(el, p, txt) {
  el.querySelector(".ndl").style.transform = `rotate(${135 + 270 * p}deg)`;
  el.querySelector(".arc").setAttribute("stroke-dasharray", `${(ARC * p).toFixed(2)} 999`);
  if (txt != null) {
    const c = el.querySelector(".cnt");
    if (c) c.innerHTML = txt;
  }
}
$("dials").innerHTML = SOORTEN.map(
  (s) =>
    `<button class="dial" role="tab" data-v="${s.toLowerCase()}" aria-label="${s}">${dialSVG(s)}<b class="lbl">${s}</b></button>`,
).join("");
$("ldial").innerHTML = dialSVG("", true);
$("odo").innerHTML = [0, 0, 0]
  .map(() => `<span><i>${[..."0123456789"].join("<br>")}</i></span>`)
  .join("");
function stats(s) {
  const L = items.filter((i) => i.soort === s);
  const d = L.filter((i) => i.klaar).length;
  return { d, n: L.length, p: L.length ? d / L.length : 0 };
}
function updateDash(full) {
  for (const b of $("dials").children) {
    const s = SOORTEN.find((x) => x.toLowerCase() === b.dataset.v),
      k = stats(s);
    b.setAttribute("aria-selected", view === b.dataset.v);
    b.setAttribute("aria-label", `${s}: ${k.d} van ${k.n} klaar`);
    setDial(b, full ? 1 : k.p, st === "ready" ? `${k.d}<tspan dx="1">/${k.n}</tspan>` : "–");
  }
  const d = full ? 999 : items.filter((i) => i.klaar).length;
  const ds = String(Math.min(d, 999)).padStart(3, "0");
  [...$("odo").querySelectorAll("i")].forEach(
    (el, i) => (el.style.transform = `translateY(${-ds[i] * 10}%)`),
  );
  $("odotxt").textContent = st === "ready" ? `van ${items.length}` : "van –";
}
function sweep() {
  if (swept || st !== "ready" || view === "uitleg") return;
  swept = true;
  if (reduce) {
    updateDash();
    return;
  }
  updateDash(true);
  setTimeout(() => updateDash(), 900);
}
// login dial idles with a gentle sweep
if (!reduce) {
  const ld = $("ldial");
  setTimeout(() => setDial(ld, 1), 300);
  setTimeout(() => setDial(ld, 0.35), 1300);
}

/* ---------- weergave ---------- */
const nm = (id) => (!id ? "" : me && id === me.id ? "jou" : names[id] || "de ander");
const when = (ts) => {
  if (!ts) return "";
  const d = new Date(ts);
  return (
    d.toLocaleDateString("nl-NL", { day: "numeric", month: "short" }) +
    " om " +
    d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })
  );
};
function render() {
  const loginScreen = st === "signedout" && B.kind === "firebase";
  $("login").hidden = !loginScreen;
  $("shell").hidden = loginScreen;
  if (loginScreen) return;
  const ux = view === "uitleg";
  $("out").hidden = B.kind !== "firebase";
  $("hwho").textContent = me && me.name ? `Ingelogd als ${me.name}` : "";
  $("nav").textContent = ux ? "Naar de lijst" : "Uitleg";
  $("voet").hidden = ux;
  document.body.classList.toggle("ux-open", ux);
  $("dashwrap").hidden = ux;
  $("add").hidden = ux || st !== "ready";
  if (ux) {
    renderUitleg();
    return;
  }
  uxShown = false;
  updateDash();
  sweep();
  renderList();
}
function renderUitleg() {
  if (!uxShown) {
    $("main").innerHTML = "";
    $("main").append($("uitleg").content.cloneNode(true));
    uxShown = true;
    $("minidial").innerHTML = dialSVG("", true);
    $("main")
      .querySelectorAll("[data-lamp]")
      .forEach((el) => (el.innerHTML = lamp(el.dataset.lamp)));
    if (!reduce) {
      const m = $("minidial");
      setTimeout(() => setDial(m, 0.62), 400);
    } else setDial($("minidial"), 0.62);
  }
  $("logout").hidden = B.kind !== "firebase";
  $("me").textContent = me && me.name ? `Ingelogd als ${me.name}` : "";
}
function renderList() {
  const M = $("main");
  if (st === "loading") {
    M.innerHTML = '<p class="msg">Even opwarmen…</p>';
    return;
  }
  if (st === "signedout") {
    M.innerHTML = '<p class="msg">Log in met je Claude-account om de lijst te zien.</p>';
    return;
  }
  if (st === "error") {
    M.innerHTML = `<p class="msg">${esc(errMsg)}</p>`;
    return;
  }
  if (!items.length) {
    M.innerHTML = fromCache
      ? '<p class="msg">Even opwarmen…</p>'
      : `<p class="msg">De lijst is nog helemaal leeg.<br><button class="big red" id="seed">Startlijst neerzetten (${SEED.length} klussen)</button></p>`;
    return;
  }
  // Op een breed scherm staan de drie lijsten naast elkaar, elk onder zijn eigen meter
  const soorten = breed.matches ? SOORTEN : SOORTEN.filter((s) => s.toLowerCase() === view);
  M.innerHTML = soorten.map((s) => `<section class="kolom">${lijstHtml(s)}</section>`).join("");
  popId = null;
}
const breed = matchMedia("(min-width: 1000px)");
breed.addEventListener("change", () => render());

function lijstHtml(soort) {
  const k = stats(soort);
  const alle = items.filter((i) => i.soort === soort);
  // Net afgevinkt blijft nog even staan, daarna gaat het naar het lijstje onderaan
  const af = (i) => i.klaar && !netKlaar.has(i.id);
  const list = alle
    .filter((i) => !af(i))
    .sort(
      (a, b) =>
        a.prio - b.prio || (a.volgorde || 0) - (b.volgorde || 0),
    );
  let h = `<div class="lh"><h2>${soort}</h2><span>${k.n - k.d ? `${k.n - k.d} te gaan · ` : ""}${k.d} klaar</span></div>`;
  if (!alle.length) h += `<p class="msg">Nog niks bij ${soort}. Tik op <b>+ Nieuwe klus</b>.</p>`;
  else if (!list.length) h += `<p class="msg">Alles van ${soort} is klaar.</p>`;
  let cur = 0;
  for (const i of list) {
    if (i.prio !== cur) {
      cur = i.prio;
      const g = list.filter((x) => x.prio === cur);
      h += `<h3 class="grp" style="--c:${PC[cur] || "#999"}"><span class="lamp">${lamp(cur)}</span>${PRIO[cur] || "Overig"}<em>${g.length}</em></h3>`;
    }
    h += klusHtml(i);
  }
  const klaar = alle.filter(af).sort((a, b) => (b.klaarOp || 0) - (a.klaarOp || 0));
  if (klaar.length) {
    const open = klaarOpen.has(soort);
    h += `<button class="klaarkop" data-klaar="${soort}" aria-expanded="${open}"><span class="lamp">${VINK}</span>Klaar<em>${klaar.length}</em><svg class="pijl" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>`;
    if (open) h += klaar.map(klusHtml).join("");
  }
  return h;
}

/** Eén klus, met zijn details als hij openstaat. */
function klusHtml(i) {
    const open = openId === i.id,
      id = esc(i.id);
    const by =
      i.klaar && i.klaarDoor
        ? `Afgevinkt door ${esc(nm(i.klaarDoor))}${i.klaarOp ? " · " + when(i.klaarOp) : ""}`
        : "";
    const m = [i.kosten, i.wie, veilig(i.link) ? "link" : ""].filter(Boolean).map(esc).join(" · ");
    return `<div class="it${i.klaar ? " done" : ""}${popId === i.id ? " pop" : ""}" data-klus="${id}">
   <button class="chk" data-chk="${id}" aria-label="${i.klaar ? "Weer openzetten" : "Afvinken"}: ${esc(i.titel)}"><span></span></button>
   <button class="bd" data-open="${id}" aria-expanded="${open}"><span class="t">${esc(i.titel)}</span>${m ? `<span class="m">${m}</span>` : ""}${by ? `<span class="by">${by}</span>` : ""}</button>
   ${
     open
       ? `<div class="more">${i.tip ? `<p class="tip">${esc(i.tip)}</p>` : ""}${i.gewijzigdDoor ? `<span class="m">Laatst aangepast door ${esc(nm(i.gewijzigdDoor))} · ${when(i.gewijzigdOp)}</span>` : ""}
    <div class="acts">${veilig(i.link) ? `<a class="lnk red" href="${esc(veilig(i.link))}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;text-decoration:none">Bekijk op ${esc(site(i.link))} ↗</a>` : ""}<button class="lnk" data-edit="${id}">Aanpassen</button>${confirmId === i.id ? `<button class="lnk red" data-delok="${id}">Ja, weghalen</button><button class="lnk" data-delno>Toch niet</button>` : `<button class="lnk warn" data-del="${id}">Weghalen</button>`}</div></div>`
       : ""
   }
  </div>`;
}

/** Laat een klus die je net afvinkte na een tel inklappen, en zet hem dan bij Klaar. */
function ruimOp(id) {
  setTimeout(() => {
    if (!netKlaar.has(id)) return;
    const rij = document.querySelector(`[data-klus="${CSS.escape(id)}"]`);
    const klaar = () => {
      netKlaar.delete(id);
      if (!netKlaar.size) render();
    };
    if (!rij || reduce) return klaar();
    rij.style.overflow = "hidden";
    rij.animate([{ height: `${rij.offsetHeight}px`, opacity: 1 }, { height: 0, opacity: 0 }], { duration: 320, easing: "ease-in-out", fill: "forwards" });
    setTimeout(klaar, 330);
  }, 1400);
}
function go(v) {
  if (v !== "uitleg") markeer();
  view = v;
  openId = confirmId = null;
  history.replaceState(null, "", "#" + v);
  render();
  scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}
function toast(t, undo) {
  $("toasttxt").textContent = t;
  $("toast").classList.toggle("boven", !$("sheet").hidden);
  $("undo").hidden = !undo;
  $("toast").hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(
    () => {
      $("toast").hidden = true;
    },
    undo ? 8000 : 3000,
  );
}
async function save(id, data) {
  try {
    await B.save(id, data);
  } catch (e) {
    toast("Opslaan lukte niet. Probeer opnieuw.");
  }
}
async function resolveNames() {
  const ids = [
    ...new Set(items.flatMap((i) => [i.klaarDoor, i.gewijzigdDoor]).concat(me ? me.id : null)),
  ].filter((id) => id && !(id in names));
  if (!ids.length) return;
  try {
    const r = await B.names(ids);
    let ch = false;
    for (const id of ids) {
      if (r[id]) {
        names[id] = r[id];
        ch = true;
      }
    }
    if (me && names[me.id]) me.name = names[me.id];
    if (ch) render();
  } catch (e) {}
}

/* ---------- acties ---------- */
$("out").addEventListener("click", () => B.logout());
$("nav").addEventListener("click", () => go(view === "uitleg" ? "nodig" : "uitleg"));
$("dials").addEventListener("click", (e) => {
  const b = e.target.closest("[data-v]");
  if (b) go(b.dataset.v);
});
addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if (VIEWS.includes(h) && h !== view) {
    view = h;
    render();
  }
});
$("main").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (t.closest("#demo1")) {
    const w = $("demo1");
    w.classList.toggle("done");
    w.classList.add("pop");
    setTimeout(() => w.classList.remove("pop"), 400);
    $("demo1t").textContent = w.classList.contains("done")
      ? "Goed zo! Nog een keer tikken = weer open."
      : "Probeer maar, dit is een oefening.";
    return;
  }
  if (t.closest("#demo2")) {
    const w = $("demo2"),
      o = w.querySelector(".more");
    if (o) {
      o.remove();
      t.setAttribute("aria-expanded", "false");
      return;
    }
    t.setAttribute("aria-expanded", "true");
    w.insertAdjacentHTML(
      "beforeend",
      `<div class="more"><p class="tip">Hier staat een tip. Bijvoorbeeld: kijk naar de DOT-code op de zijkant van de band.</p><div class="acts"><span class="lnk" style="display:inline-flex;align-items:center">Aanpassen</span><span class="lnk warn" style="display:inline-flex;align-items:center">Weghalen</span></div></div>`,
    );
    return;
  }
  if (d.go) {
    go(d.go);
    return;
  }
  if (t.id === "logout") {
    B.logout();
    return;
  }
  if (t.id === "seed") {
    t.disabled = true;
    t.textContent = "Bezig…";
    seed();
    return;
  }
  if (d.chk) {
    const i = items.find((x) => x.id === d.chk);
    if (!i) return;
    const k = !i.klaar,
      now = Date.now();
    Object.assign(i, { klaar: k, klaarDoor: k && me ? me.id : null, klaarOp: k ? now : null });
    popId = k ? i.id : null;
    if (k) netKlaar.add(i.id), ruimOp(i.id);
    else netKlaar.delete(i.id);
    const { id, ...n } = i;
    render();
    save(id, n);
    if (k) {
      herstel = () => {
        netKlaar.delete(id);
        save(id, { ...n, klaar: false, klaarDoor: null, klaarOp: null });
      };
      toast("Klaar! Er hangt een vlaggetje bij in het dorp.", true);
    }
    return;
  }
  if (d.klaar) {
    if (!klaarOpen.delete(d.klaar)) klaarOpen.add(d.klaar);
    render();
    return;
  }
  if (d.open) {
    openId = openId === d.open ? null : d.open;
    confirmId = null;
    render();
    return;
  }
  if (d.edit) {
    openForm(d.edit);
    return;
  }
  if (d.del) {
    confirmId = d.del;
    render();
    return;
  }
  if ("delno" in d) {
    confirmId = null;
    render();
    return;
  }
  if (d.delok) {
    const i = items.find((x) => x.id === d.delok);
    if (!i) return;
    const { id, ...oud } = i;
    herstel = () => save(id, oud);
    confirmId = openId = null;
    B.remove(i.id)
      .then(() => toast("Klus weggehaald", true))
      .catch(() => toast("Weghalen lukte niet."));
  }
});
$("undo").addEventListener("click", () => {
  herstel?.();
  herstel = null;
  $("toast").hidden = true;
});
async function seed() {
  const now = Date.now();
  try {
    await Promise.all(
      SEED.map((s, i) =>
        B.save("k" + String(i + 1).padStart(2, "0"), {
          ...s,
          klaarDoor: null,
          klaarOp: null,
          volgorde: i + 1,
          gewijzigdDoor: null,
          gewijzigdOp: null,
        }),
      ),
    );
  } catch (e) {
    toast("Dat lukte niet. Probeer opnieuw.");
    render();
  }
}

/* ---------- formulier ---------- */
function schoon(u) {
  u = String(u || "").trim();
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try {
    const x = new URL(u);
    return /^https?:$/.test(x.protocol) ? x.href : "";
  } catch (e) {
    return "";
  }
}
function veilig(u) {
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch (e) {
    return "";
  }
}
function site(u) {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch (e) {
    return "";
  }
}
function segs() {
  $("f_prio").innerHTML = [1, 2, 3, 4]
    .map(
      (p) =>
        `<button type="button" data-p="${p}" aria-pressed="${fPrio === p}" style="--c:${PC[p]}"><i></i>${PRIO[p]}</button>`,
    )
    .join("");
  $("f_soort").innerHTML = SOORTEN.map(
    (s) => `<button type="button" data-s="${s}" aria-pressed="${fSoort === s}">${s}</button>`,
  ).join("");
  const w = [...new Set([...WIE, fWie].filter(Boolean))];
  $("f_wie").innerHTML = w
    .map(
      (x) =>
        `<button type="button" data-w="${esc(x)}" aria-pressed="${fWie === x}">${esc(x)}</button>`,
    )
    .join("");
}
$("form").addEventListener("click", (e) => {
  const b = e.target.closest(".seg button");
  if (!b) return;
  const d = b.dataset;
  if (d.p) fPrio = +d.p;
  if (d.s) fSoort = d.s;
  if (d.w != null) fWie = fWie === d.w ? "" : d.w;
  segs();
});
function openForm(id) {
  editId = id || null;
  const i = id ? items.find((x) => x.id === id) : null;
  $("ftitle").textContent = i ? "Klus aanpassen" : "Nieuwe klus";
  $("f_titel").value = i?.titel || "";
  $("f_kosten").value = i?.kosten || "";
  $("f_tip").value = i?.tip || "";
  $("f_link").value = i?.link || "";
  fPrio = i?.prio || 2;
  fSoort = i?.soort || SOORTEN.find((s) => s.toLowerCase() === view) || "Nodig";
  fWie = i ? i.wie || "" : "Zelf";
  segs();
  $("sheet").hidden = false;
  $("toast").classList.add("boven");
  if (!i) setTimeout(() => $("f_titel").focus(), 80);
}
const closeForm = () => {
  $("sheet").hidden = true;
  editId = null;
};
$("add").addEventListener("click", () => openForm(null));
$("fcancel").addEventListener("click", closeForm);
$("sheet").addEventListener("click", (e) => {
  if (e.target === $("sheet")) closeForm();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("sheet").hidden) closeForm();
});
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const titel = $("f_titel").value.trim();
  if (!titel) {
    $("f_titel").focus();
    return;
  }
  const old = editId ? items.find((x) => x.id === editId) : null,
    now = Date.now();
  const data = {
    titel,
    soort: fSoort,
    prio: fPrio,
    kosten: $("f_kosten").value.trim(),
    wie: fWie,
    tip: $("f_tip").value.trim(),
    link: schoon($("f_link").value),
    klaar: old?.klaar || false,
    klaarDoor: old?.klaarDoor || null,
    klaarOp: old?.klaarOp || null,
    volgorde: old?.volgorde ?? now,
    gewijzigdDoor: me ? me.id : null,
    gewijzigdOp: now,
  };
  const id = editId || "k" + now.toString(36) + Math.random().toString(36).slice(2, 6);
  save(id, data);
  closeForm();
  if (!old && fSoort.toLowerCase() !== view) {
    view = fSoort.toLowerCase();
    history.replaceState(null, "", "#" + view);
  }
  toast(old ? "Aangepast" : "Toegevoegd");
  render();
});

/* ---------- inloggen (alleen Firebase) ---------- */
const LERR = {
  "auth/invalid-credential": "Dat wachtwoord klopt niet.",
  "auth/wrong-password": "Dat wachtwoord klopt niet.",
  "auth/user-not-found": "Dit account bestaat (nog) niet in Firebase.",
  "auth/too-many-requests": "Te vaak geprobeerd. Wacht even en probeer het opnieuw.",
  "auth/network-request-failed": "Geen internet? Probeer het opnieuw.",
  "auth/missing-password": "Typ je wachtwoord.",
};
let lwie = null;
function renderWho() {
  const g = B.gebruikers || [];
  $("lwho").innerHTML = g
    .map(
      (u, i) =>
        `<button type="button" data-u="${i}" aria-pressed="${lwie === i}">${esc(u.naam)}</button>`,
    )
    .join("");
}
$("lwho").addEventListener("click", (e) => {
  const b = e.target.closest("[data-u]");
  if (!b) return;
  lwie = +b.dataset.u;
  renderWho();
  $("lpw").focus();
});
renderWho();
$("lform").addEventListener("submit", async (e) => {
  e.preventDefault();
  const p = $("lpw").value;
  if (lwie == null) {
    $("lerr").textContent = "Tik eerst op je naam.";
    return;
  }
  if (!p) {
    $("lerr").textContent = "Typ je wachtwoord.";
    return;
  }
  $("lbtn").disabled = true;
  $("lbtn").textContent = "Even geduld…";
  $("lerr").textContent = "";
  try {
    await B.login(B.gebruikers[lwie].email, p);
  } catch (err) {
    $("lerr").textContent = LERR[err.code] || "Inloggen lukte niet. Probeer het opnieuw.";
  }
  $("lbtn").disabled = false;
  $("lbtn").textContent = "Inloggen";
});

/* ---------- start ---------- */
render();
B.start({
  state(s, msg) {
    st = s;
    if (msg) errMsg = msg;
    if (s === "signedout") {
      items = [];
      swept = false;
    }
    render();
  },
  me(m) {
    me = m;
    resolveNames();
    render();
  },
  items(list, cache) {
    items = list;
    fromCache = !!cache;
    st = "ready";
    render();
    resolveNames();
  },
});
