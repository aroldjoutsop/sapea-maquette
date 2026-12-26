/* Éléments communs : en-tête, menus, tiroir, pied de page, cartes, recherche */
"use strict";
const nbSac = () => S.sac.filter(id => art(id) && !S.vendus[id]).length;
const nonLus = () => S.convs.filter(c => c.nonlu).length + S.offres.filter(o => o.neuf).length;
const logo = () => `<a class="logo" href="#/" aria-label="${esc(C.marque.nom)}, accueil">${esc(C.marque.nom.toLowerCase())}</a>`;
const pastille = n => `<b class="compte" ${n ? "" : "hidden"}>${n}</b>`;

function entete(ch) {
  const m = page.classe, interieur = ch !== "/";
  return `<header class="haut${interieur ? " interieur" : ""}">
  <div class="barre">
    <button class="rond burger" data-a="tiroir" aria-label="Ouvrir le menu">${ic("menu")}</button>
    ${logo()}
    ${champRecherche()}
    <nav class="outils" aria-label="Raccourcis">
      <a class="rond loupe-m" href="#/recherche" aria-label="Rechercher">${ic("loupe")}</a>
      ${S.connecte ? `<a class="btn vendre-h" href="#/vendre">Vendre</a>` : ""}
      ${S.connecte ? `<a class="rond ordi" href="#/messages" aria-label="Messages">${ic("courrier")}<i class="point" data-nonlus ${nonLus() ? "" : "hidden"}></i></a>` : ""}
      <a class="rond coeur-h" href="${S.connecte ? "#/boutique/moi/jaime" : "#/connexion"}" aria-label="J'aime">${ic("coeur")}</a>
      <a class="rond" href="#/sac" aria-label="Sac">${ic("sac")}<span data-nbsac>${pastille(nbSac())}</span></a>
      ${S.connecte ? "" : `<a class="btn vendre-h" href="#/commencer-a-vendre">Vendre</a>`}
      ${S.connecte ? `<button class="menu-moi ordi" data-a="menuMoi" aria-haspopup="true" aria-expanded="false" aria-label="Mon compte">${avatar("moi", 32)}${ic("bas", 16)}</button>` : `<a class="btn clair inscrire" href="#/connexion?mode=inscription">S'inscrire</a><a class="connect ordi" href="#/connexion">Se connecter</a>`}
    </nav>
    <div class="menu-compte" id="menuMoi" hidden>${[["Mon profil", "#/boutique/moi"], ["Espace vendeur", "#/espace-vendeur"], ["Achats", "#/achats"], ["Réglages", "#/reglages"], ["Centre de litiges", "#/litiges"]].map(l => `<a href="${l[1]}">${l[0]}</a>`).join("")}<button data-a="deconnexion">Se déconnecter</button></div>
  </div>
  ${page.sansNav ? "" : `<nav class="rayons" aria-label="Rayons"><ul>${C.menus.map(x => `<li><a href="${x.href}" data-menu="${x.id}" aria-haspopup="true" aria-expanded="false" class="${x.promo ? "promo" : ""}">${x.nom}</a></li>`).join("")}</ul></nav><div class="mega" id="mega" hidden></div>`}
  </header><div class="voile-menu" id="voile" hidden></div>`;
}
const entetNu = () => `<header class="haut sobre${page.aide ? " aide-b" : ""}"><div class="barre">${logo()}${page.aide ? `<a class="aide-n" href="#/aide">Centre d'aide</a>` : ""}</div></header>`;

function champRecherche(v) {
  const q = v != null ? v : (lire().q.q && !lire().q.nom ? lire().q.q : "");
  return `<form class="recherche" data-f="recherche" role="search"><span>${ic("loupe", 20)}</span><input name="q" value="${esc(q)}" placeholder=" " autocomplete="off" aria-label="Rechercher un article, une marque ou un style" data-i="suggere" data-focus="suggere"><i class="faux" aria-hidden="true"></i><button type="button" class="rond" data-a="photoRecherche" aria-label="Rechercher avec une photo">${ic("photo", 18)}</button><div class="suggestions" hidden></div></form>`;
}
/* texte tapé dans la recherche */
let tape = { i: 0, n: 0, sens: 1 };
setInterval(() => {
  const els = $$(".recherche .faux"); if (!els.length || matchMedia("(prefers-reduced-motion:reduce)").matches) { els.forEach(f => f.textContent = "Rechercher un article, une marque…"); return; }
  if (innerWidth < 960) { els.forEach(f => f.textContent = "Cherche ce que tu veux"); return; }
  const mot = C.textes.recherche[tape.i]; tape.n += tape.sens;
  if (tape.n > mot.length + 14) tape.sens = -2; if (tape.n <= 0) { tape = { i: (tape.i + 1) % C.textes.recherche.length, n: 0, sens: 1 }; }
  const n = Math.max(0, Math.min(tape.n, mot.length)); els.forEach(f => f.textContent = `Cherche « ${mot.slice(0, n)}${n === mot.length ? " »" : ""}`);
}, 90);

/* ---- suggestions ---- */
function suggestions(q) {
  const s = sansAccent(q).trim(); let h = "";
  if (!s) {
    if (S.recents.length) h += `<div class="sg-t">Récentes <button type="button" data-a="videRecents">Effacer</button></div>` + S.recents.slice(0, 5).map(r => `<a href="${lien("#/catalogue", { q: r })}">${ic("rafraichir", 18)}${esc(r)}</a>`).join("");
    h += `<div class="sg-t">Populaires</div>` + C.textes.recherche.slice(0, 6).map(r => `<a href="${lien("#/catalogue", { q: r })}">${ic("loupe", 18)}${esc(r)}</a>`).join("");
    return h;
  }
  const cats = []; Object.entries(C.rayons).forEach(([g, r]) => Object.entries(r.cats).forEach(([c, x]) => Object.entries(x.sous).forEach(([k, n]) => { if (sansAccent(n).split(" ").some(w => w.startsWith(s))) cats.push([`${n}, ${r.nom.toLowerCase()}`, cat(`genre=${g}&sous=${k}`)]); })));
  const mq = marques().filter(m => sansAccent(m).includes(s)).slice(0, 3), bt = C.vendeurs.filter(v => v.id.includes(s)).slice(0, 3);
  h += `<a href="${lien("#/catalogue", { q })}">${ic("loupe", 18)}<span>${esc(q)}</span></a>`;
  h += cats.slice(0, 4).map(c => `<a href="${c[1]}">${ic("etiquette", 18)}${esc(c[0])}</a>`).join("");
  if (mq.length) h += `<div class="sg-t">Marques</div>` + mq.map(m => `<a href="${lien("#/marque/" + encodeURIComponent(m), {})}">${ic("tshirt", 18)}${esc(m)}</a>`).join("");
  if (bt.length) h += `<div class="sg-t">Boutiques</div>` + bt.map(v => `<a href="#/boutique/${v.id}">${avatar(v.id, 24)}${esc(v.id)}</a>`).join("");
  return h;
}
Ch.suggere = el => { const z = $(".suggestions", el.closest("form")); z.innerHTML = suggestions(el.value); z.hidden = false; };
document.addEventListener("focusin", e => { if (e.target.dataset && e.target.dataset.focus === "suggere") Ch.suggere(e.target); else if (!e.target.closest || !e.target.closest(".recherche")) $$(".suggestions").forEach(z => z.hidden = true); });
A.videRecents = () => { S.recents = []; garder(); $$(".suggestions").forEach(z => z.innerHTML = suggestions("")); };
F.recherche = (f, d) => { const q = d.q.trim(); $(".suggestions", f).hidden = true; $("input", f).blur(); if (!q) return aller("#/recherche"); S.recents = [q, ...S.recents.filter(r => r !== q)].slice(0, 8); garder(); aller(lien("#/catalogue", { q })); };

/* ---- recherche par photo : comparaison des couleurs dominantes ---- */
A.photoRecherche = () => fenetre("Rechercher avec une photo", `<p>Choisis une image : on montre les articles dont les couleurs sont les plus proches. Elle reste sur ton appareil.</p><label class="depot">${ic("photo", 32)}<b>Choisir une photo</b><input type="file" accept="image/*" data-c="photoCherche"></label><p class="petit">Pas d'image sous la main ? Essaie avec :</p><div class="essais">${["art-012", "art-037", "art-023", "art-059"].map(f => `<a href="${lien("#/catalogue", { couleur: C.articles.find(a => a.f === f).couleurs.slice(0, 2).join(","), nom: "Articles proches de ta photo" })}"><img src="${IMG(f)}" alt="Exemple"></a>`).join("")}</div>`, { classe: "petite" });
const RVB = { noir: [22, 22, 22], gris: [140, 140, 140], blanc: [245, 245, 245], marron: [107, 66, 38], camel: [195, 154, 107], creme: [240, 230, 208], jaune: [240, 200, 45], rouge: [205, 35, 30], bordeaux: [110, 20, 35], orange: [235, 120, 45], rose: [240, 150, 180], violet: [140, 105, 190], bleu: [80, 130, 200], marine: [27, 42, 78], vert: [100, 165, 120], kaki: [122, 121, 75] };
async function couleursDe(fichier) {
  const im = await chargerImage(fichier), c = document.createElement("canvas"); c.width = c.height = 48; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 48, 48); const d = x.getImageData(0, 0, 48, 48).data, t = {};
  for (let i = 0; i < 48 * 48; i++) { const px = i % 48, py = i / 48 | 0, centre = 1.4 - Math.hypot(px - 24, py - 24) / 24; if (centre <= .35) continue; let best = null, bd = 1e9; for (const k in RVB) { const r = RVB[k], e = (r[0] - d[i * 4]) ** 2 * .9 + (r[1] - d[i * 4 + 1]) ** 2 * 1.3 + (r[2] - d[i * 4 + 2]) ** 2; if (e < bd) { bd = e; best = k; } } t[best] = (t[best] || 0) + centre * (["blanc", "gris", "creme"].includes(best) ? .55 : 1); }
  return Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]);
}
const chargerImage = f => new Promise((ok, ko) => { const r = new FileReader(); r.onerror = ko; r.onload = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = r.result; }; r.readAsDataURL(f); });
Ch.photoCherche = async el => { if (!el.files[0]) return; try { const c = await couleursDe(el.files[0]); aller(lien("#/catalogue", { couleur: c.join(","), nom: "Articles proches de ta photo" })); } catch (e) { toast("Cette image n'a pas pu être lue"); } };

/* ---- grands menus ---- */
const tuilesMenu = m => `<div class="mtuiles${m.promo ? " prix-t" : ""}">${m.tuiles.map(t => m.promo ? `<a href="${cat(t[1], t[0])}"><em>${t[0].replace(/ ([\d\s]+)/, "</em><strong>$1")}</strong></a>` : `<a href="${cat(t[1], t[0])}"><img src="${IMG(t[2])}" alt="" loading="lazy"><b>${t[0]}</b></a>`).join("")}</div>`;
function ouvrirMenu(id) {
  const m = C.menus.find(x => x.id === id), z = $("#mega"); if (!m || !z) return;
  $$("[data-menu]").forEach(a => { const o = a.dataset.menu === id; a.classList.toggle("ouvert", o); a.setAttribute("aria-expanded", o); });
  z.innerHTML = `<div class="mega-in n${m.marques ? "m" : m.colonnes.length}">${m.marques ? megaMarques() : m.colonnes.map(c => `<div class="mcol${c.double ? " double" : ""}"><h3>${c.titre}</h3><ul>${c.liens.map(l => `<li><a href="${cat(l[1], l[0])}" class="${l[0] === "Tout voir" ? "tout" : ""}${l[2] ? " promo" : ""}">${l[0]}</a></li>`).join("")}</ul></div>`).join("") + (m.tuiles.length ? tuilesMenu(m) : "")}</div>`;
  z.hidden = false; $("#voile").hidden = false;
}
const marques = () => [...new Set(tousArticles().map(a => a.marque))].filter(m => m && m !== "Sans marque").sort((a, b) => a.localeCompare(b, "fr"));
const megaMarques = () => { const m = marques().slice(0, 18), t = C.textes.marquesPhares; return `<div class="mcol triple"><h3>Marques populaires</h3><ul>${m.map(x => `<li><a href="#/marque/${encodeURIComponent(x)}">${esc(x)}</a></li>`).join("")}<li><a class="tout" href="#/marques">Voir toutes les marques</a></li></ul></div><div class="mtuiles hautes">${t.slice(0, 2).map(x => { const a = enVente().find(y => y.marque === x); return `<a href="#/marque/${encodeURIComponent(x)}">${a ? image(photos(a)[0]) : ""}<b>${esc(x)}</b></a>`; }).join("")}</div>`; };
function fermerMenus() { const z = $("#mega"); if (z) z.hidden = true; const v = $("#voile"); if (v) v.hidden = true; $$("[data-menu]").forEach(a => { a.classList.remove("ouvert"); a.setAttribute("aria-expanded", "false"); }); const m = $("#menuMoi"); if (m) m.hidden = true; const t = $("#tiroir"); if (t) t.remove(); document.documentElement.classList.remove("bloque"); $$(".pop").forEach(p => p.hidden = true); }
let minuteur;
document.addEventListener("pointerover", e => { if (e.pointerType !== "mouse" || Date.now() - gel < 600) return; const a = e.target.closest("[data-menu]"); if (a) { clearTimeout(minuteur); minuteur = setTimeout(() => ouvrirMenu(a.dataset.menu), 130); return; } if (!e.target.closest(".mega,.rayons") && $("#mega") && !$("#mega").hidden) { clearTimeout(minuteur); minuteur = setTimeout(() => { const z = $("#mega"); if (z) { z.hidden = true; $("#voile").hidden = true; $$("[data-menu]").forEach(x => x.classList.remove("ouvert")); } }, 180); } else if (e.target.closest(".mega")) clearTimeout(minuteur); });
document.addEventListener("click", e => { const a = e.target.closest("[data-menu]"); if (a && !matchMedia("(hover:hover)").matches && !a.classList.contains("ouvert")) { e.preventDefault(); ouvrirMenu(a.dataset.menu); return; } if (e.target.id === "voile") fermerMenus(); if (!e.target.closest(".menu-moi,.menu-compte")) { const m = $("#menuMoi"); if (m) m.hidden = true; } if (!e.target.closest(".filtre")) $$(".pop").forEach(p => p.hidden = true); if (e.target.closest("a[href^='#']") && e.target.closest("a").getAttribute("href") === ICI) fermerTout(); }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") { fermerMenus(); $$(".suggestions").forEach(z => z.hidden = true); } const a = e.target.closest && e.target.closest("[data-menu]"); if (a && (e.key === "ArrowDown" || e.key === " ")) { e.preventDefault(); ouvrirMenu(a.dataset.menu); const l = $("#mega a"); if (l) l.focus(); } if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[role=button][data-a]")) { e.preventDefault(); e.target.click(); } });
A.menuMoi = el => { const m = $("#menuMoi"); m.hidden = !m.hidden; el.setAttribute("aria-expanded", !m.hidden); };
A.saut = () => $("#contenu").focus();

/* ---- tiroir mobile ---- */
A.tiroir = () => { fermerMenus(); const d = document.createElement("div"); d.id = "tiroir"; d.innerHTML = `<div class="tir-fond" data-a="fermerTiroir"></div><div class="tir" role="dialog" aria-label="Menu">${tiroirRacine()}</div>`; document.body.append(d); document.documentElement.classList.add("bloque"); $(".tir button", d).focus(); };
A.fermerTiroir = () => fermerMenus();
const magasins = `<span class="magasins"><i>${ic("telephone", 22)}<span><small>Bientôt sur</small>iPhone</span></i><i>${ic("telephone", 22)}<span><small>Bientôt sur</small>Android</span></i></span>`;
const paysTiroir = () => `<label class="pays-t"><span class="sr">Pays</span><select data-c="pays">${["Cameroun", "Gabon", "Côte d'Ivoire", "Sénégal", "France"].map(p => `<option${S.pays === p ? " selected" : ""}>${p}</option>`).join("")}</select></label>`;
const tiroirRacine = () => `<div class="tir-h">${logo()}<button class="rond" data-a="fermerTiroir" aria-label="Fermer">${ic("croix")}</button></div>
  <div class="tir-b">${S.connecte ? `<a class="btn" href="#/vendre">Vendre</a><a class="btn clair" href="#/compte">Mon compte</a>` : `<a class="btn" href="#/commencer-a-vendre">Vendre</a><a class="btn clair" href="#/connexion?mode=inscription">S'inscrire</a><a class="btn clair" href="#/connexion">Se connecter</a>`}</div>
  <ul class="tir-l">${C.menus.map(m => `<li><button data-a="tiroirMenu" data-id="${m.id}" class="${m.promo ? "promo" : ""}">${m.nom}${ic("fleche", 22)}</button></li>`).join("")}</ul>
  <a class="tir-app" href="${S.connecte ? "#/decouvrir" : "#/connexion"}"><span class="app-ico">${C.marque.initiale}</span><span>Achète, vends et découvre partout${magasins}</span></a>
  <h4>Plus de ${esc(C.marque.nom)}</h4><ul class="tir-p">${[["Blog", "blog"], ["Aide", "aide"], ["À propos", "page/a-propos"], ["Conditions", "page/conditions"], ["Livraison", "page/livraison"], ["Confidentialité", "page/confidentialite"], ["Sécurité", "page/securite"], ["Plan du site", "plan-du-site"]].map(l => `<li><a href="#/${l[1]}">${l[0]}</a></li>`).join("")}</ul><div class="tir-f">${reseaux()}${paysTiroir()}</div>`;
A.tiroirMenu = el => { const m = C.menus.find(x => x.id === el.dataset.id); $(".tir").innerHTML = `<div class="tir-h"><button class="rond" data-a="tiroirRetour" aria-label="Retour">${ic("flecheg")}</button><button class="rond" data-a="fermerTiroir" aria-label="Fermer">${ic("croix")}</button></div><h2>${m.nom}</h2>${m.marques ? `<h4>Marques populaires</h4><ul class="tir-l fin">${marques().map(x => `<li><a href="#/marque/${encodeURIComponent(x)}">${esc(x)}</a></li>`).join("")}<li><a href="#/marques"><b>Voir toutes les marques</b></a></li></ul>` : m.colonnes.map(c => `<h4>${c.titre}</h4><ul class="tir-l fin">${c.liens.map(l => `<li><a href="${cat(l[1], l[0])}" class="${l[2] ? "promo" : ""}">${l[0] === "Tout voir" ? "<b>Tout voir</b>" : l[0]}</a></li>`).join("")}</ul>`).join("") + (m.tuiles.length ? tuilesMenu(m) : "")}`; $(".tir").scrollTop = 0; $(".tir button").focus(); };
A.tiroirRetour = () => { $(".tir").innerHTML = tiroirRacine(); };

/* ---- onglets de l'app (téléphone, connecté) ---- */
const onglets = ch => `<nav class="tabs" aria-label="Navigation de l'app">${[["Accueil", "maison", "#/", ch === "/"], ["Découvrir", "loupe", "#/decouvrir", /^\/(decouvrir|recherche|selections)/.test(ch)], ["Vendre", "plus", "#/vendre", /^\/vendre/.test(ch)], ["Messages", "courrier", "#/messages", /^\/messages/.test(ch)], ["Mon compte", "personne", "#/compte", /^\/(compte|boutique\/moi|achats|espace)/.test(ch)]].map((t, i) => `<a href="${t[2]}" class="${t[3] ? "actif" : ""}${i === 2 ? " centre" : ""}"${t[3] ? ' aria-current="page"' : ""}><span>${ic(t[1])}${i === 3 ? `<i class="point" data-nonlus ${nonLus() ? "" : "hidden"}></i>` : ""}</span>${t[0]}</a>`).join("")}</nav>`;
const flottant = ch => S.connecte || page.nu || page.classe === "fiche" ? "" : `<div class="flot"><a href="#/connexion"><span class="app-ico">${C.marque.initiale}</span><b>Essayer la version app</b></a></div>`;
function majCompteurs() { $$("[data-nbsac]").forEach(e => e.innerHTML = pastille(nbSac())); $$("[data-nonlus]").forEach(e => e.hidden = !nonLus()); }

/* ---- pied de page ---- */
const QR = () => { let r = ""; const n = 21, a = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); let g = 7; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g = (g * 1103515245 + 12345) & 0x7fffffff; let on; if (a(x, y)) { const u = x > 13 ? x - 14 : x, v = y > 13 ? y - 14 : y; on = u === 0 || v === 0 || u === 6 || v === 6 || (u > 1 && u < 5 && v > 1 && v < 5); } else on = (g >> 16) & 1; if (on) r += `<rect x="${x}" y="${y}" width="1.050" height="1.050"/>`; } return `<svg viewBox="0 0 21 21" role="img" aria-label="Code décoratif, sans lien">${r}</svg>`; };
const reseaux = () => `<div class="reseaux">${["X", "Instagram", "TikTok"].map(r => `<button data-a="reseau" data-n="${r}" aria-label="${r}">${{ X: '<svg viewBox="0 0 24 24" width="20"><path d="M4 3.500h3.600L20 20.500h-3.600zM19 3.500 13.300 10M10.500 14 5 20.500" stroke="currentColor" stroke-width="1.700" fill="none"/></svg>', Instagram: '<svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="1.800"><rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.700"/><circle cx="16.500" cy="7.500" r=".6" fill="currentColor"/></svg>', TikTok: '<svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="2.200"><path d="M13 4v11.500a3.500 3.500 0 1 1-3.500-3.500M13 4c.3 2.800 2 4.500 5 4.800"/></svg>' }[r]}</button>`).join("")}</div>`;
const piedAide = () => `<footer class="aide-pied"><span>© ${C.marque.annee} ${esc(C.marque.nom)}</span><a href="#/page/confidentialite">Confidentialité</a></footer>`;
const liensBas = nu => [`<a href="#/plan-du-site">Plan du site</a>`, `<a href="#/page/conditions">Conditions</a>`, `<a href="#/page/confidentialite">Confidentialité</a>`, `<button data-a="cookies">Cookies</button>`].map(l => nu ? l : `<li>${l}</li>`).join("");
function pied() {
  const cols = [[C.marque.nom, [["À propos", "#/page/a-propos"], ["Nous rejoindre", "#/page/carrieres"], ["Blog", "#/blog"], ["Actualités", "#/page/presse"], ["Engagement", "#/page/engagement"]]], ["Vendre", [["Vendre sur " + C.marque.nom, "#/pourquoi-vendre"], ["Livraison", "#/page/livraison"], ["Affiliation", "#/page/affiliation"], ["Top vendeurs", "#/page/top-vendeurs"]]], ["Aide", [["Centre d'aide", "#/aide"], ["Centre de sécurité", "#/page/securite"], ["État du service", "#/etat"]]]];
  return `<footer class="pied"><div class="pied-in">${cols.map(c => `<details open><summary><h3>${esc(c[0])}</h3>${ic("bas", 18)}</summary><ul>${c[1].map(l => `<li><a href="${l[1]}">${esc(l[0])}</a></li>`).join("")}</ul></details>`).join("")}
  <details class="tel-d"><summary><h3>Informations du site</h3>${ic("bas", 18)}</summary><ul>${liensBas()}</ul></details>
  <div class="pied-app"><h3>Télécharge l'app ${esc(C.marque.nom)}</h3><div><span class="qr">${QR()}</span><p>Publie plus vite, suis tes commandes et ne rate rien. Bientôt sur iPhone et Android.</p></div>${magasins}${reseaux()}</div></div>
  <div class="aussi"><b>À voir aussi</b>${C.blog.slice(0, 4).map(b => `<a href="#/blog/${b.id}">${b.titre}</a>`).join("")}</div>
  <div class="bas"><label><span class="sr">Pays</span><select data-c="pays"><option>Cameroun</option><option>Gabon</option><option>Côte d'Ivoire</option><option>Sénégal</option><option>France</option></select></label><nav>${liensBas(1)}</nav></div><p class="demo-note">${esc(C.marque.demo)}</p></footer>`;
}
apresRendu.push(() => { if (innerWidth < 960) $$(".pied details").forEach(d => d.open = false); const s = $(".bas select"); if (s && S.pays) s.value = S.pays; });
Ch.pays = el => { S.pays = el.value; garder(); toast("Pays enregistré : " + el.value); };
A.reseau = el => toast("Le lien " + el.dataset.n + " du client viendra ici");
A.cookies = () => fenetre("Tes choix sur les cookies", `<p>Cette démo n'utilise aucun cookie de suivi. Voici à quoi ressemblera la fenêtre.</p><form data-f="cookies" class="liste-choix"><label><span><b>Nécessaires</b><small>Panier, connexion, sécurité</small></span><input type="checkbox" class="inter" checked disabled></label><label><span><b>Mesure d'audience</b><small>Comprendre ce qui sert vraiment</small></span><input type="checkbox" class="inter" name="mesure" ${S.cookies && S.cookies.mesure ? "checked" : ""}></label><label><span><b>Publicité</b><small>Annonces adaptées à tes goûts</small></span><input type="checkbox" class="inter" name="pub" ${S.cookies && S.cookies.pub ? "checked" : ""}></label><button class="btn">Enregistrer mes choix</button></form>`, { classe: "petite" });
F.cookies = (f, d) => { S.cookies = d; garder(); f.closest("dialog").close(); toast("Choix enregistrés"); };

/* ---- cartes ---- */
function carte(a, o) {
  o = o || {}; const p = photos(a)[0], v = S.vendus[a.id];
  return `<article class="carte${v ? " vendue" : ""}"><a href="#/article/${a.id}" aria-label="${esc(a.titre)}, ${prix(a.prix)}"><span class="ph">${image(p, "")}${v ? "<em>Vendu</em>" : ""}${S.boosts[a.id] && !v ? `<em class="sp">Sponsorisé</em>` : ""}</span></a>${o.sansCoeur ? "" : coeur(a)}<div class="ct">${o.titre ? `<b class="cn">${esc(a.titre)}</b>` : `<span>${esc(a.marque)}</span>`}<span>${esc(a.taille)}</span><p>${a.ancien ? `<b class="solde">${prix(a.prix)}</b> <s>${prix(a.ancien)}</s>` : `<b>${prix(a.prix)}</b>`}</p></div></article>`;
}
const coeur = a => a.vendeur === "moi" ? "" : `<button class="coeur${S.aime[a.id] ? " on" : ""}" data-a="aimer" data-id="${a.id}" aria-pressed="${!!S.aime[a.id]}" aria-label="J'aime ${esc(a.titre)}">${ic("coeur", 20)}</button>`;
A.aimer = el => { if (!exige()) return; const id = el.dataset.id, on = !S.aime[id]; if (on) S.aime[id] = Date.now(); else delete S.aime[id]; garder(); $$(`[data-a=aimer][data-id="${id}"]`).forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); const c = $("small", b); if (c) c.textContent = art(id).aime + (on ? 1 : 0); }); };
A.garder = el => { if (!exige()) return; const id = el.dataset.id, on = !S.garde[id]; if (on) S.garde[id] = Date.now(); else delete S.garde[id]; garder(); $$(`[data-a=garder][data-id="${id}"]`).forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); toast(on ? "Enregistré, visible par toi seul" : "Retiré des enregistrés"); };
const grille = (l, o) => `<div class="grille${o && o.classe ? " " + o.classe : ""}">${l.map(a => carte(a, o)).join("")}</div>`;
const fleches = () => `<span class="fl"><button class="rond" data-a="glisse" data-d="-1" aria-label="Précédent" disabled>${ic("flecheg", 16)}</button><button class="rond" data-a="glisse" data-d="1" aria-label="Suivant">${ic("fleche", 16)}</button></span>`;
const titreB = (t, href) => `<div class="titre"><h2>${t}</h2>${href ? `<a class="plus" href="${href}">Voir plus</a>` : ""}</div>`;
const rail = (titre, l, href, o) => l.length ? `<section class="bloc rail-b"><div class="titre"><h2>${titre}</h2>${href ? `<a class="plus" href="${href}">Voir plus</a>` : l.length > 4 ? fleches() : ""}</div><div class="rail">${l.map(a => typeof a === "string" ? a : carte(a, o)).join("")}</div></section>` : "";
document.addEventListener("scroll", e => { const z = e.target; if (!z.classList || !z.classList.contains("rail")) return; const f = $$(".fl button", z.closest("section")); if (f.length) { f[0].disabled = z.scrollLeft < 8; f[1].disabled = z.scrollLeft + z.clientWidth > z.scrollWidth - 8; } }, true);
A.glisse = el => { const r = $(".rail", el.closest("section")); r.scrollBy({ left: el.dataset.d * r.clientWidth * .8, behavior: "smooth" }); };
const fil = l => `<nav class="fil" aria-label="Fil d'Ariane">${l.map((x, i) => i < l.length - 1 ? `<a href="${x[1]}">${esc(x[0])}</a>${ic("droite", 12)}` : `<b>${esc(x[0])}</b>`).join("")}</nav>`;
const suivre = id => id === "moi" ? "" : `<button class="btn ${S.suivis[id] ? "clair" : ""} mini suivre" data-a="suivre" data-id="${id}">${S.suivis[id] ? "Abonné" : "Suivre"}</button>`;
A.suivre = el => { if (!exige()) return; const id = el.dataset.id; if (S.suivis[id]) delete S.suivis[id]; else S.suivis[id] = Date.now(); garder(); $$(`[data-a=suivre][data-id="${id}"]`).forEach(b => { b.textContent = S.suivis[id] ? "Abonné" : "Suivre"; b.classList.toggle("clair", !!S.suivis[id]); }); $$(`[data-abonnes="${id}"]`).forEach(e => e.textContent = nb(vend(id).abonnes + (S.suivis[id] ? 1 : 0))); };
const partager = (titre, chemin) => { const u = location.href.split("#")[0] + chemin; fenetre("Partager", `<p>${esc(titre)}</p><div class="copier"><input readonly value="${esc(u)}" aria-label="Lien"><button class="btn mini" data-a="copier" data-t="${esc(u)}">Copier</button></div><p class="petit">Le lien marche sur cet appareil. Une fois le site en ligne, il marchera partout.</p>`, { classe: "petite" }); };
A.copier = el => { const t = el.dataset.t; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copié"), () => { const i = $("input", el.parentNode); if (i) { i.select(); try { document.execCommand("copy"); toast("Copié"); } catch (e) { toast("Sélectionne le lien pour le copier"); } } }); };
const lignePied = t => `<p class="petit gris">${t}</p>`;
