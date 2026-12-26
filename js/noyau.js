/* Noyau : données, mémoire du navigateur, routes, icônes, fenêtres */
"use strict";
const C = window.CONFIG, CLE = "maquette-friperie-v1";
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const J = 864e5, H = 36e5;

/* ---- mémoire ---- */
const VIDE = () => ({
  connecte: false, moi: { pseudo: "ma_boutique", prenom: "", bio: "Je trie mon dressing, petit à petit.", ville: C.villes[0], couleur: C.couleurs.principale },
  aime: {}, garde: {}, collections: [], sac: [], suivis: {}, vus: [], recents: [], articles: [], modifs: {}, supprimes: {}, vendus: {},
  brouillons: [], modeles: [], offres: [], convs: [], commandes: [], ventes: [], notifs: [], tenues: [], tenuesAimees: {}, afaire: [], litiges: [], bloques: {}, boosts: {},
  reglages: { lots: null, auto: null, vacances: false, boostBoutique: false, retire: 0, alertes: { messages: true, offres: true, baisses: true, nouveautes: false }, code2: false },
  gouts: { rayons: [], tailles: [], marques: [] }, adresses: [], fermes: {}, cookies: null, seme: false
});
let S, memoireOk = true;
function charger() { try { S = Object.assign(VIDE(), JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { S = VIDE(); memoireOk = false; } const v = VIDE(); S.reglages = Object.assign(v.reglages, S.reglages); S.moi = Object.assign(v.moi, S.moi); }
function garder() { try { localStorage.setItem(CLE, JSON.stringify(S)); return true; } catch (e) { if (memoireOk && e && /quota/i.test(e.name + e.message)) toast("Mémoire du navigateur pleine : retire quelques photos"); memoireOk = false; return false; } }
charger();
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/* ---- couleurs de la marque ---- */
(() => { const r = document.documentElement.style, k = C.couleurs; r.setProperty("--p", k.principale); r.setProperty("--pf", k.principaleFonce); r.setProperty("--sp", k.surPrincipale); r.setProperty("--promo", k.promo); r.setProperty("--encre", k.encre); r.setProperty("--doux", k.doux); r.setProperty("--da", k.degradeA); r.setProperty("--db", k.degradeB); })();

/* ---- formats ---- */
const nb = n => Number(n || 0).toLocaleString(C.monnaie.locale).replace(/\u202f/g, "\u00a0");
const prix = n => C.monnaie.apres ? nb(n) + "\u00a0" + C.monnaie.symbole : C.monnaie.symbole + nb(n);
const pl = (n, s, p) => nb(n) + " " + (n > 1 ? (p || s + "s") : s);
const arrondi = n => Math.max(100, Math.round(n / 100) * 100);
function quand(t) { const d = Date.now() - t; if (d < 6e4) return "à l'instant"; if (d < H) return "il y a " + Math.floor(d / 6e4) + " min"; if (d < J) return "il y a " + Math.floor(d / H) + " h"; if (d < 2 * J) return "hier"; if (d < 30 * J) return "il y a " + Math.floor(d / J) + " jours"; return new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); }
const date = t => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
const sansAccent = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");

/* ---- accès aux données ---- */
const IMG = f => /^(data:|blob:|https?:)/.test(f) ? f : "img/" + f + ".webp";
const tousArticles = () => [...S.articles, ...C.articles].filter(a => !S.supprimes[a.id]).map(a => S.modifs[a.id] ? Object.assign({}, a, S.modifs[a.id]) : a);
const art = id => { const a = S.articles.find(x => x.id === id) || C.articles.find(x => x.id === id); return a && (S.modifs[id] ? Object.assign({}, a, S.modifs[id]) : a); };
const enVente = () => tousArticles().filter(a => !S.vendus[a.id] && !S.bloques[a.vendeur] && !(a.vendeur === "moi" && S.reglages.vacances));
const MOI = () => ({ id: "moi", nom: S.moi.prenom, ville: S.moi.ville, bio: S.moi.bio, note: 4.9, avis: 12, vendus: 23 + S.ventes.length, abonnes: 48, abonnements: Object.keys(S.suivis).length, couleur: S.moi.couleur, envoi: 2, actif: "en ligne", lots: S.reglages.lots });
const vend = id => id === "moi" ? MOI() : C.vendeurs.find(v => v.id === id) || { id, nom: id, ville: "", bio: "", note: 0, avis: 0, vendus: 0, abonnes: 0, abonnements: 0, couleur: "#777", envoi: 3, actif: "hier" };
const pseudo = id => id === "moi" ? S.moi.pseudo : id;
const nomCat = a => { const r = C.rayons[a.genre], c = r && r.cats[a.cat]; return c ? c.nom : ""; };
const nomSous = a => { const r = C.rayons[a.genre], c = r && r.cats[a.cat]; return c ? c.sous[a.sous] || c.nom : ""; };
const tailleTxt = a => a.taille === "Taille unique" ? "Taille unique" : "Taille " + esc(a.taille);
const publie = a => a.t || Date.now() - a.jours * J;
const photos = a => a.photos && a.photos.length ? a.photos.map(p => ({ src: p })) : [{ src: IMG(a.f) }, { src: IMG(a.f), z: 1.9, o: "50% 34%" }, { src: IMG(a.f), z: 2.3, o: "42% 72%" }];
const image = (p, alt, cls) => `<img src="${p.src}" alt="${esc(alt || "")}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ""}${p.z ? ` style="transform:scale(${p.z});transform-origin:${p.o}"` : ""}>`;

/* ---- recherche ---- */
const MOTS_VIDES = new Set("de du des la le les en et pour un une a au aux avec sur l d".split(" "));
const foin = a => sansAccent([a.titre, a.marque, a.desc, (a.tags || []).join(" "), nomCat(a), nomSous(a), C.rayons[a.genre].nom, a.source, (a.couleurs || []).map(c => C.palette[c] ? C.palette[c][0] : c).join(" "), (a.styles || []).map(s => C.stylesListe[s] || s).join(" ")].join(" ")).split(/[^a-z0-9]+/);
const cacheFoin = {};
function correspond(a, q) { const f = cacheFoin[a.id] && !S.modifs[a.id] ? cacheFoin[a.id] : (cacheFoin[a.id] = foin(a)); return sansAccent(q).split(/[^a-z0-9]+/).filter(m => m && !MOTS_VIDES.has(m)).every(m => { const r = m.length > 3 ? m.replace(/[sx]$/, "") : m; return f.some(w => w.startsWith(r)); }); }

/* ---- routes ---- */
const routes = [], apresRendu = [];
const route = (motif, fn) => routes.push([new RegExp("^" + motif.replace(/:(\w+)/g, "([^/]+)") + "$"), fn]);
/* l'adresse courante vit dans ICI : la démo marche même si le navigateur refuse de changer l'adresse */
let ICI = location.hash || "#/";
const aller = h => { if (h !== ICI) { try { history.pushState(null, "", h); } catch (e) { } } ICI = h; rendre(); };
const lire = () => { const h = ICI.replace(/^#/, "") || "/", i = h.indexOf("?"); const q = {}; if (i > -1) new URLSearchParams(h.slice(i + 1)).forEach((v, k) => q[k] = v); return { chemin: decodeURIComponent(i > -1 ? h.slice(0, i) : h) || "/", q }; };
const lien = (base, q) => { const p = new URLSearchParams(); Object.entries(q).forEach(([k, v]) => { if (v !== "" && v != null && v !== false) p.set(k, v); }); const s = p.toString(); return base + (s ? "?" + s : ""); };
const cat = (q, nom) => { const o = {}; new URLSearchParams(q).forEach((v, k) => o[k] = v); if (nom) o.nom = nom; return lien("#/catalogue", o); };
let page = {}, retours = {}, dernier = null, enArriere = false, gel = 0;
try { history.scrollRestoration = "manual"; } catch (e) { }
["popstate", "hashchange"].forEach(t => addEventListener(t, () => { const h = location.hash || "#/"; if (h === ICI) return; ICI = h; enArriere = true; rendre(); }));
document.addEventListener("click", e => { const a = e.target.closest("a[href^='#']"); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); if (a.getAttribute("href").length > 1) aller(a.getAttribute("href")); });
function rendre() {
  if (dernier) retours[dernier] = scrollY;
  const { chemin, q } = lire(); fermerTout();
  gel = Date.now(); if (page.quitter) page.quitter();
  let p = null; for (const [r, fn] of routes) { const m = chemin.match(r); if (m) { p = fn(q, ...m.slice(1)); break; } }
  if (p === false) return;
  page = p || perdu();
  document.title = (page.titre ? page.titre + " | " : "") + C.marque.nom + (page.titre ? "" : " : " + C.marque.slogan);
  document.body.className = "p-" + (page.classe || "page") + (S.connecte ? " connecte" : " visiteur") + (page.nu ? " sobre" : "") + (page.sansPied ? " sans-pied" : "");
  $("#entete").innerHTML = page.nu ? entetNu() : entete(chemin); $("#contenu").innerHTML = page.html; $("#pied").innerHTML = page.aide ? piedAide() : page.nu || page.sansPied ? "" : pied(); $("#onglets").innerHTML = S.connecte && !page.nu ? onglets(chemin) : ""; $("#flottant").innerHTML = flottant(chemin);
  if (page.apres) page.apres(); apresRendu.forEach(f => f());
  const cle = ICI; const y = enArriere ? retours[cle] || 0 : 0; dernier = cle; enArriere = false;
  if (!page.garderPosition) scrollTo(0, y);
  if (document.activeElement === document.body && dernier) $("#contenu").focus({ preventScroll: true });
}
const perdu = () => ({ titre: "Page introuvable", html: `<div class="vide grand">${ic("loupe", 40)}<h1>Cette page n'existe pas</h1><p>Le lien est peut-être ancien. On repart de l'accueil ?</p><a class="btn" href="#/">Retour à l'accueil</a></div>` });

/* ---- actions déléguées ---- */
const A = {}, F = {}, Ch = {};
document.addEventListener("click", e => { const el = e.target.closest("[data-a]"); if (!el || el.disabled) return; const f = A[el.dataset.a]; if (!f) return; if (el.tagName !== "INPUT" && el.tagName !== "LABEL") e.preventDefault(); e.stopPropagation(); f(el, e); });
document.addEventListener("submit", e => { const f = e.target.closest("form[data-f]"); if (!f) return; e.preventDefault(); if (F[f.dataset.f]) F[f.dataset.f](f, Object.fromEntries(new FormData(f))); });
["input", "change"].forEach(t => document.addEventListener(t, e => { const el = e.target.closest("[data-" + (t === "input" ? "i" : "c") + "]"); if (el) { const f = Ch[t === "input" ? el.dataset.i : el.dataset.c]; if (f) f(el, e); } }));
const exige = () => { if (S.connecte) return true; aller("#/connexion?retour=" + encodeURIComponent(ICI)); return false; };

/* ---- fenêtres ---- */
function fenetre(titre, corps, o) {
  o = o || {}; const d = document.createElement("dialog"); d.className = "fen " + (o.classe || ""); d.setAttribute("aria-label", titre || o.label || "Fenêtre");
  d.innerHTML = `<div class="fen-boite">${titre ? `<header><h2>${titre}</h2><button class="rond" data-a="fermer" aria-label="Fermer">${ic("croix")}</button></header>` : `<button class="rond fen-x" data-a="fermer" aria-label="Fermer">${ic("croix")}</button>`}<div class="fen-corps">${corps}</div>${o.bas ? `<footer>${o.bas}</footer>` : ""}</div>`;
  document.body.append(d); d.addEventListener("close", () => { if (d.contains($("#toasts"))) document.body.append($("#toasts")); d.remove(); if (o.fermeture) o.fermeture(); }); d.addEventListener("click", e => { if (e.target === d) d.close(); });
  if (d.showModal) d.showModal(); else d.setAttribute("open", ""); if (o.apres) o.apres(d); return d;
}
A.fermer = el => { const d = el.closest("dialog"); if (d) d.close(); };
const fermerTout = () => { $$("dialog.fen").forEach(d => d.close()); fermerMenus(); };
function toast(t, lienTexte, href) { const z = $("#toasts"), o = $$("dialog.fen[open]").pop(); (o || document.body).append(z); const d = document.createElement("div"); d.className = "toast"; d.innerHTML = `<span>${esc(t)}</span>${lienTexte ? `<a href="${href}">${esc(lienTexte)}</a>` : ""}`; z.append(d); setTimeout(() => d.classList.add("sort"), 3600); setTimeout(() => d.remove(), 4000); }
const confirmer = (t, txt, bouton, fn) => { const d = fenetre(t, `<p>${txt}</p>`, { classe: "petite", bas: `<button class="btn clair" data-a="fermer">Annuler</button><button class="btn" id="oui">${bouton}</button>` }); $("#oui", d).onclick = () => { d.close(); fn(); }; };

/* ---- file d'événements simulés (réponses, colis, offres) ---- */
const plusTard = (sec, type, o) => { S.afaire.push(Object.assign({ quand: Date.now() + sec * 1000, type }, o)); garder(); };
const EV = {};
setInterval(() => { const n = Date.now(), prets = S.afaire.filter(x => x.quand <= n); if (!prets.length) return; S.afaire = S.afaire.filter(x => x.quand > n); prets.forEach(x => EV[x.type] && EV[x.type](x)); garder(); if (page.vivant) page.vivant(); majCompteurs(); }, 700);
function notifier(ic, texte, href) { S.notifs.unshift({ id: uid("n"), ic, texte, href, t: Date.now(), lu: false }); S.notifs = S.notifs.slice(0, 40); toast(texte, "Voir", href); }

/* ---- icônes : contours fins, dessinés pour cette maquette ---- */
const D = {
  loupe: '<circle cx="10.300" cy="10.300" r="8.300"/><path d="m16.200 16.200 5.300 5.300"/>', photo: '<path d="M2.500 7.300h5l1.400-2.800h6.200l1.400 2.800h5V20h-19z"/><circle cx="12" cy="13.400" r="3"/>', coeur: '<path d="M12 21 3 11.900a5.700 5.700 0 0 1 8.060-8.060l.940.940.940-.940A5.700 5.700 0 0 1 21 11.900Z"/>', signet: '<path d="M5.500 2.500h13v19L12 16.500l-6.500 5z"/>', sac: '<path d="M3.800 6h16.400a.8.8 0 0 1 .8.8V18.200a3.800 3.800 0 0 1-3.800 3.800H6.800A3.800 3.800 0 0 1 3 18.200V6.800A.8.8 0 0 1 3.800 6Z"/><path d="M8.700 8.300V3a1 1 0 0 1 1-1h4.600a1 1 0 0 1 1 1v5.300"/>', courrier: '<path d="M2.500 5h19v14.500h-19z"/><path d="m2.700 5.700 9.300 7.600 9.300-7.600"/>', croix: '<path d="m4.500 4.500 15 15m0-15-15 15"/>', menu: '<path d="M1.500 5h21m-21 7h21m-21 7h21"/>', bas: '<path d="m4 8 8 8 8-8"/>', droite: '<path d="m8 4 8 8-8 8"/>', gauche: '<path d="m16 4-8 8 8 8"/>', fleche: '<path d="M2.500 12H21m-8-8 8 8-8 8"/>', flecheg: '<path d="M21.500 12H3m8-8-8 8 8 8"/>', plus: '<path d="M12 4.500v15M4.500 12h15"/>', moins: '<path d="M4.500 12h15"/>', maison: '<path d="M4 11 12 4l8 7v9h-5.500v-5.500h-5V20H4z"/>', personne: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500c.8-4 3.800-5.800 7.500-5.800s6.700 1.800 7.500 5.800"/>', bouclier: '<path d="M12 2.200c2.300 1.800 4.900 2.700 8.200 2.900v6.300c0 5-3 8.400-8.200 10.600-5.200-2.200-8.200-5.600-8.200-10.600V5.100c3.300-.2 5.900-1.100 8.200-2.900Z"/><path d="m8.400 12 2.500 2.500 4.700-4.700"/>', camion: '<path d="M2 5.500h12v12H2zM14 9.500h4.500l3.500 4v4h-8z"/><circle cx="6.500" cy="18" r="2" fill="var(--fond-ic,#fff)"/><circle cx="17.500" cy="18" r="2" fill="var(--fond-ic,#fff)"/>', etincelle: '<path d="M9.500 6.500c.9 4.700 3.100 6.900 7.500 7.700-4.400.900-6.600 3.100-7.500 7.800-.9-4.700-3.100-6.900-7.500-7.800 4.400-.8 6.600-3 7.500-7.700Z"/><path d="M18.300 2c.400 2.200 1.500 3.300 3.700 3.700-2.200.4-3.300 1.500-3.700 3.700-.4-2.200-1.500-3.300-3.700-3.700 2.200-.4 3.300-1.500 3.700-3.700Z"/>', tshirt: '<path d="M8.300 3.300 2 6.300l2 5.200 2.700-.8V21h10.600V10.700l2.700.8 2-5.200-6.300-3c-.6 1.500-2 2.300-3.700 2.300s-3.100-.8-3.700-2.300Z"/>', image: '<path d="M4 5h16v14H4z"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 18 5-5 3.5 3.500 2.500-2.500 4.500 4.500"/>', billet: '<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.500"/><path d="M6 9.500v5m12-5v5"/>', curseur: '<path d="m7 7 11 4.500-4.700 1.800L11.500 18z"/><path d="M4 4v0m0 5v0m5-5v0"/>', cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', telephone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10.500 18h3"/>', etiquette: '<path d="M4 4h8l8.500 8.500-8 8L4 12z"/><circle cx="8.500" cy="8.500" r="1.200"/>', document: '<path d="M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6m-6 4h6"/>', reglages: '<path d="M2 7h5.200m4 0H22M2 17h10.800m4 0H22"/><rect x="7.200" y="4" width="4" height="6" rx=".4"/><rect x="12.800" y="14" width="4" height="6" rx=".4"/>', tri: '<path d="M7 9.500V21m-4.500-4.500L7 21l4.500-4.500M17 14.500V3m-4.500 4.500L17 3l4.500 4.500"/>', points: '<circle cx="12" cy="5" r="1.200" fill="currentColor"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/><circle cx="12" cy="19" r="1.200" fill="currentColor"/>', ciseaux: '<circle cx="6.500" cy="7" r="2.700"/><circle cx="6.500" cy="17" r="2.700"/><path d="M9 8.500 20 16M9 15.500 20 8"/>', partage: '<path d="M12 15V3M8 7l4-4 4 4M4.500 12v9h15v-9"/>', drapeau: '<path d="M5.500 21V4h12l-2.500 4.500 2.500 4.500h-12"/>', crayon: '<path d="m4 20 1-4.500L16 4.500 19.500 8 8.500 19z"/>', corbeille: '<path d="M4.500 7h15M9 7V4.500h6V7m-8.500 0 1 13h9l1-13M10 10.500v6m4-6v6"/>', copie: '<path d="M8 8h12v12H8zM16 8V4H4v12h4"/>', dossier: '<path d="M3.500 6h6l2 2.500h9V19h-17z"/>', eclair: '<path d="M13 3 5.500 13.500H12L11 21l7.500-10.500H12z"/>', graphe: '<path d="M4 20h16M7 20v-7m5 7V6m5 14v-10"/>', cloche: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/>', boite: '<path d="m12 3.500 8 4v9l-8 4-8-4v-9zM4 7.500l8 4 8-4M12 11.500v9"/>', recu: '<path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6"/>', rafraichir: '<path d="M5 12a7 7 0 1 1 2 5M5 5.500V9.500h4"/>', pause: '<path d="M9 6v12m6-12v12" stroke-width="2.600"/>', lire: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', envoyer: '<path d="M4 12 20.500 4 15 20l-3.500-6.500z"/>', oeil: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/>', coche: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.5"/>', sortie: '<path d="M10 4H4.500v16H10M9 12h11m-4-4 4 4-4 4"/>', balance: '<path d="M12 4v16m-4 0h8M5 7h14M5 7l-2.500 6a2.800 2.800 0 0 0 5 0zm14 0-2.500 6a2.800 2.800 0 0 0 5 0z"/>', cadeau: '<path d="M4 9h16v4H4zM5.500 13h13v7.500h-13zM12 9v11.500M12 9S7 9 7 6.500 11 4 12 9c1-5 5-5 5-2.500S12 9 12 9Z"/>', pin: '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11Z"/><circle cx="12" cy="10" r="2.300"/>', tourner: '<path d="M19 12a7 7 0 1 1-2-5M19 5v4.500h-4.500"/>', megaphone: '<g transform="rotate(-30 11 13)"><path d="M2.500 10.500h3.300v6H2.500zM5.800 10.500 15 6v15l-9.200-4.500zM7.500 17.400v.8a2.300 2.300 0 0 0 4.600.5v-.4"/></g><path d="m16.500 5.300.9-2.300m1.600 5 2.200-1.300m-1.700 4.800 2.500.3"/>', avant: '<path d="M8 8h12v12H8z"/><path d="M4 16V4h12" opacity=".45"/>', etoile: '<path d="m12 2 2.900 6.500 7.100.7-5.300 4.700L18.200 21 12 17.300 5.800 21l1.500-7.100L2 9.200l7.100-.7z" fill="currentColor" stroke="none"/>'
};
const ic = (n, t, plein) => `<svg class="ic${plein ? " plein" : ""}" width="${t || 24}" height="${t || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${D[n] || ""}</svg>`;
/* deux pictogrammes en couleur, sur la fiche article */
const icBouclier = `<svg class="ic" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500c2.500 1.900 5.300 2.800 9 3v6.700c0 5.300-3.200 9-9 11.300-5.800-2.300-9-6-9-11.300V4.500c3.700-.2 6.500-1.100 9-3Z" fill="var(--p)"/><path d="M12 1.500c2.500 1.900 5.300 2.800 9 3v6.700c0 5.300-3.200 9-9 11.300Z" fill="var(--pf)"/><path d="m8 11.800 2.900 2.900 5.300-5.400" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const icColis = `<svg class="ic" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500 12 13v10l-9-3.800z" fill="#c98a4b"/><path d="M21 9.500 12 13v10l9-3.800z" fill="#a96d33"/><path d="M3 9.500 12 6l9 3.500-9 3.500z" fill="#7a4a1e"/><path d="M3 9.500 1 13l9 3.500 2-3.500zM21 9.500l2 3.500-9 3.500-2-3.500z" fill="#e0a868"/><path d="M8.500 7.500 12 2l3.500 5.500L12 10z" fill="var(--p)"/></svg>`;
const etoiles = (n, avis) => `<span class="etoiles" aria-label="${String(n).replace(".", ",")} sur 5"><span class="jauge" style="--n:${n / 5 * 100}%">${(ic("etoile", 16)).repeat(5)}<i>${(ic("etoile", 16)).repeat(5)}</i></span>${avis != null ? `<small>(${nb(avis)})</small>` : ""}</span>`;
const avatar = (id, t) => { const v = vend(id); return `<span class="avatar" style="--c:${v.couleur};--t:${t || 44}px" aria-hidden="true">${esc(pseudo(id).replace(/[^a-z0-9]/gi, "").slice(0, 1).toUpperCase())}</span>`; };
const vide = (icone, t, p, b) => `<div class="vide">${ic(icone, 28)}<h3>${t}</h3>${p ? `<p>${p}</p>` : ""}${b || ""}</div>`;
