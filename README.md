# Vice Horizon RP, le site

Accueil, règlement, boutique, nouveautés et mentions légales. HTML, CSS et JavaScript simples, sans bibliothèque. `construire.js` écrit les pages dans `sortie/`, `api/` lit le serveur de jeu et Tebex.

**Ce dépôt est public** : jamais de mot de passe, de clé secrète ni d'adresse du serveur dedans.

## Changer le site

- **Règlement** : `reglement.txt`. `# Chapitre`, `## Règle`, puis le texte.
- **Nouveautés** : `nouveautes.txt`, une ligne chacune, la plus récente en haut.
- **Discord, règlement complet, connexion, mentions légales** : `reglages.json`. Une ligne vide cache ce qui va avec. Les mentions légales s'affichent une fois `editeur` rempli.

Chaque push sur `main` publie le site.

## Vercel

Importer ce dépôt, ne rien changer, **Deploy**. Puis **Settings**, **Environment Variables**, et republier :

| Nom | Valeur |
|---|---|
| `TEBEX_JETON` | le jeton **public** de Tebex, jamais la clé secrète. Sans lui, la boutique dit que les packs arrivent bientôt |
| `SERVEUR` | adresse et port du serveur de jeu. Sans lui, le nombre de joueurs est caché |
| `EDITEUR`, `CONTACT` | pour les mentions légales, si on ne veut pas les écrire dans `reglages.json` |

Les packs et leurs prix viennent de Tebex, relus toutes les 5 minutes. Le paiement se fait chez Tebex, jamais sur le site.

## Essayer chez soi

`node construire.js`, avec Node 18 ou plus.
