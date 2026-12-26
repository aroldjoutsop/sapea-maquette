# Sapéa, maquette de place de marché de seconde main

Maquette cliquable d'une place de marché de vêtements d'occasion, en français, avec des prix en francs CFA. Marque, boutiques, articles, prix et avis sont fictifs. Rien n'est vendu et aucun paiement n'a lieu.

## Ouvrir
Double-clique sur `index.html`. Rien à installer. Pour entrer dans le compte : « Se connecter », puis un pseudo. Aucun mot de passe.

## Mettre en ligne
Le site est statique : l'héberger tel quel suffit, y compris dans un sous-dossier. La balise `noindex` d'`index.html` le garde hors des moteurs de recherche ; la retirer pour un vrai lancement.

## Changer la marque, les couleurs, les textes, les articles
Tout est dans `config.js` :
1. marque, slogan, texte de démo
2. couleurs
3. monnaie, villes, livraisons, moyens de paiement, frais
4. textes de l'accueil et de la page de vente
5. et 6. rayons et menus
7. valeurs des filtres et du formulaire
8. à 11. aide, pages, blog, avis
12. à 14. boutiques, articles, tenues

Les photos sont dans `img/`. Un article utilise le nom du fichier sans `.webp`.
La couleur du petit logo d'onglet est dans `index.html`, ligne « icon ».

## Ce que la démo fait vraiment
Les données restent dans le navigateur (localStorage). Les réponses des boutiques, les offres, les ventes, le paiement et le suivi de colis sont simulés. Réglages > Mes données remet tout à zéro.

## Pour en faire un vrai service
Un serveur et une base de données, de vrais comptes, un prestataire de paiement Mobile Money, le stockage des photos, une messagerie, la modération, les conditions légales, puis les applications iOS et Android.

## Photos et police
Voir `CREDITS.md` (Pexels) et `fonts/OFL.txt` (Archivo, réglée et renommée).
Pour mettre une autre police, remplace les fichiers du dossier `fonts/` et les trois lignes `@font-face` en haut de `css/mesures.css`.
