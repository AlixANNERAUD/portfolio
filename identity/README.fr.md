# Identité visuelle

[English](./README.md)

L’identité visuelle d’Alix ANNERAUD et de [alix.anneraud.fr](https://alix.anneraud.fr). Tous les fichiers de ce dossier sont générés. Ne les modifiez pas à la main : modifiez les scripts, puis lancez :

```sh
npm run identity
```

La commande lance `scripts/generate-business-card.mjs` et `scripts/generate-identity.mjs`. Tout le texte est dessiné en tracés à partir des paquets de polices figés : les fichiers n’embarquent aucune police et sont identiques sur toutes les machines. Ce dossier n’est pas déployé avec le site.

![Planche d’identité](./board.png)

## Logo

Le logo est la ligature A∀ : la lettre « A » de Newsreader 700 et une copie tournée de 180°, « ∀ » (le symbole logique « pour tout »). Les initiales sont A A. La copie tournée est décalée vers la droite de 0,48 fois la largeur du glyphe, et les barres horizontales des deux lettres sont à la même hauteur, la moitié de la hauteur des capitales. Le « A » prend la couleur du texte, le « ∀ » la couleur d’accent, et le « ∀ » est dessiné par-dessus. Là où les deux jambages du milieu se chevauchent, le trait central montre une bande de chaque couleur.

`scripts/text-paths.mjs` (`ligaturePaths()`) dessine le logo à partir du contour de la police. Il lève une erreur si une mise à jour de la police change le contour du « A ».

| Fichier                                                   | Usage                                                                      |
| --------------------------------------------------------- | -------------------------------------------------------------------------- |
| `logo/logo-light.svg`                                     | Logo sur fond clair                                                        |
| `logo/logo-dark.svg`                                      | Logo sur fond sombre                                                       |
| `logo/logo-black.svg`, `logo/logo-white.svg`              | Une seule couleur, pour la gravure, les tampons et l’impression monochrome |
| `logo/lockup-light.svg`, `logo/lockup-dark.svg`           | Logo et nom sur une ligne                                                  |
| `logo/icon-square-light.svg`, `logo/icon-square-dark.svg` | Avatar carré, sur la couleur de fond                                       |
| `logo/icon-round-light.svg`, `logo/icon-round-dark.svg`   | Avatar rond, sur la couleur de fond                                        |

Chaque SVG a un PNG à côté : 1024 pixels de large, 2048 pixels pour les logos avec le nom. Les fichiers du logo et du logo avec le nom ont un fond transparent.

Règles :

- Gardez une marge libre d’au moins un dixième de la largeur du logo de chaque côté. Les fichiers du logo incluent cette marge.
- Sous 32 pixels ou 8 mm de large, la ligature perd ses traits fins. Pour une petite icône, utilisez le favicon (`public/images/favicon.svg`) : son logo remplit la tuile et a des traits plus épais.
- Ne déformez pas, ne tournez pas, ne détourez pas et ne recolorez pas le logo. Utilisez seulement les variantes de couleur ci-dessus.
- N’écartez pas les deux lettres et ne changez pas le décalage.

## Couleurs

Les couleurs sont les jetons de thème du site (`src/styles/tokens.css`), en sRGB. La planche montre seulement les trois premières lignes.

| Nom           | Thème clair | Thème sombre |
| ------------- | ----------- | ------------ |
| Accent        | `#334fb8`   | `#a1b1ff`    |
| Texte         | `#1e2f41`   | `#e3e4ea`    |
| Fond          | `#fdfdff`   | `#1a1a1e`    |
| Texte atténué | `#4d5969`   | `#adb1bb`    |
| Bordure       | `#dbdee5`   | `#2f3036`    |

## Polices

- **Newsreader** (titres) : noms et titres, graisse 500. Le logo utilise la graisse 700. L’italique sert aux accents, comme l’intitulé du poste.
- **JetBrains Mono** : étiquettes, adresses et coordonnées, en capitales avec un large interlettrage pour les étiquettes.

Ce sont deux polices libres (SIL Open Font License), installées depuis les paquets `@fontsource`.

## Carte de visite

`business-card/` contient les fichiers d’impression :

- `front.svg` et `back.svg` : chaque face, 91 × 61 mm (la carte et le fond perdu) ;
- `business-card.pdf` : la page 1 est le recto, la page 2 le verso.

Le recto montre le nom, l’intitulé, l’adresse du site et le logo en filigrane discret. Le verso montre les coordonnées, un QR code vers le site et un easter egg : une chaîne base64 qui se décode en `alix.anneraud.fr/flag`.

### Avant d’imprimer

- **Format :** 85 × 55 mm, le standard européen. Chaque fichier a un fond perdu de 3 mm de chaque côté. Le PDF définit la TrimBox sur la carte et la BleedBox sur la page entière. Le texte reste à au moins 5 mm à l’intérieur du trait de coupe.
- **Couleurs :** le PDF est en sRGB, sans profil CMJN. L’imprimeur convertit les couleurs. Les deux faces sont sombres : demandez une épreuve, car les aplats sombres peuvent sortir plus foncés ou avec une dominante de couleur.
- **Filigrane :** le logo du recto est une teinte très proche du fond (7 % et 12 % des couleurs du texte et de l’accent). Sur certaines presses, il peut disparaître. Vérifiez-le sur l’épreuve.
- **QR code :** modules de 0,7 mm avec une zone de silence de 4 modules, sur une tuile claire. Scannez l’épreuve avec un téléphone avant le tirage complet.
- **Taille minimale du texte :** 8 pt.
- **Papier :** un papier épais mat ou soft-touch (350 g/m² ou plus) convient au fond sombre. Le brillant marque les traces de doigts.
