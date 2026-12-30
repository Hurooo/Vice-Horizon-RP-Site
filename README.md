# Vice Horizon RP, le site

Accueil, règlement, boutique et mentions légales. HTML, CSS et JavaScript simples, sans bibliothèque. `construire.js` écrit les pages dans `sortie/`, `api/` lit le serveur de jeu et Tebex.

**Ce dépôt est public** : jamais de mot de passe, de clé secrète ni d'adresse du serveur dedans.

## Changer le site

- **Règlement** : `reglement.txt`. `# Chapitre`, `## Règle`, puis le texte.
- **Règlement illégal** : `illegal.txt`. `# Chapitre`, `- ` règle, `-- ` détail, `! ` phrase mise en avant.
- **Discord, règlement complet, connexion** : `reglages.json`. Une ligne vide cache ce qui va avec.
- **Mentions légales, conditions, confidentialité, cookies** : le dossier `legal/`. `# Titre`, `- ` pour une liste.

Chaque push sur `main` publie le site.

## Vercel

Importer ce dépôt, ne rien changer, **Deploy**. Puis **Settings**, **Environment Variables**, et republier :

| Nom | Valeur |
|---|---|
| `TEBEX_JETON` | le jeton **public** de Tebex, jamais la clé secrète. Sans lui, la boutique dit que les packs arrivent bientôt |
| `SERVEUR` | adresse et port du serveur de jeu. Sans lui, le nombre de joueurs est caché |

Les packs et leurs prix viennent de Tebex, relus toutes les 5 minutes. Le paiement se fait chez Tebex, jamais sur le site.

## Essayer chez soi

`node construire.js`, avec Node 18 ou plus.
