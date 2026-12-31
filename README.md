# Vice Horizon RP, le site

Accueil, règlement, boutique et mentions légales. HTML, CSS et JavaScript simples, sans bibliothèque. `construire.js` écrit les pages dans `sortie/`, `accueil.js` contient l'accueil, `api/` lit Tebex.

**Ce dépôt est public** : jamais de mot de passe, de clé secrète ni d'adresse du serveur dedans.

## Changer le site

- **Règlement** : `reglement.txt`, le texte complet. `# Chapitre`, `## 1.1 Règle`, puis le texte ; `- ` liste, `| a | b` ligne de tableau (la première est le titre), `! ` phrase mise en avant.
- **Règlement illégal** : `illegal.txt`. `# Chapitre`, `- ` règle, `-- ` détail, `! ` phrase mise en avant.
- **Discord, connexion** : `reglages.json`. Une ligne vide cache ce qui va avec.
- **Mentions légales, conditions, confidentialité, cookies** : le dossier `legal/`. `# Titre`, `- ` pour une liste.

- **Accueil** : `accueil.js`. N'y écrire que ce qui existe sur le serveur.
- **Actualités** : `actualites.txt`, `JJ/MM/AAAA | Titre | Détail`. Les six premières s'affichent.
- **Photos** : dans `img/`, en deux tailles, `nom-900.webp` et `nom-1600.webp`.
- **Cinématique d'ouverture** : `ouverture.js`, une fois par visite. Elle se passe d'un clic et ne se joue pas si le visiteur a demandé moins d'animations.

Chaque push sur `main` publie le site.

## Vercel

Importer ce dépôt, ne rien changer, **Deploy**. Puis **Settings**, **Environment Variables**, et republier :

| Nom | Valeur |
|---|---|
| `TEBEX_JETON` | le jeton **public** de Tebex, jamais la clé secrète. Sans lui, la boutique dit que les packs arrivent bientôt |

Les packs et leurs prix viennent de Tebex, relus toutes les 5 minutes. Le paiement se fait chez Tebex, jamais sur le site.

## Essayer chez soi

`node construire.js`, avec Node 18 ou plus.
