# Confidentialité

Trombine est fait pour photographier des gens pendant une fête. Voici où vont leurs photos, qui peut les voir, et ce que doit
faire la personne qui organise.

## En bref

- **Les photos restent sur le PC et le téléphone.** Aucun compte, aucun serveur à nous, aucune statistique, aucun cookie.
- **Personne d'autre ne les reçoit**, sauf si tu choisis toi-même « Par Internet » : elles passent alors par Cloudflare,
  qui pourrait techniquement les voir.
- **« Retirer » efface vraiment.** Pour tout effacer, vide le dossier des photos : le programme ne le fait jamais de lui-même.
- **C'est toi qui organises, donc toi qui demandes l'accord des gens.** L'auteur du programme ne voit rien et ne reçoit rien.

## Ce qui est gardé, où, et combien de temps

| Quoi                                  | Où                                      | Jusqu'à quand                                                |
| ------------------------------------- | --------------------------------------- | ------------------------------------------------------------ |
| Les photos envoyées à l'écran         | sur le PC, dossier `Trombine/photos`    | « Retirer », ou le jour où tu vides ce dossier               |
| Celles des invités, avant ton accord  | sur le PC, dossier `Trombine/attente`   | ton accord, ton refus, ou la fin de soirée                   |
| Une photo qui n'a pas pu partir       | dans la page du téléphone qui l'a prise | son envoi, son retrait, ou la page rouverte après un jour    |
| Le petit mot, le logo, le Wi-Fi saisi | sur le PC, dossier `Trombine`           | la désinstallation, si tu demandes d'effacer les photos      |
| Un journal de dépannage               | sur le PC, `Trombine/journal.log`       | pareil. Des heures, des tailles et des pannes ; aucune photo |

Le dossier `Trombine` est dans ton dossier personnel : les autres comptes du PC ne le voient pas, et OneDrive ne le copie pas.

L'appareil photo de certains téléphones garde aussi la photo d'origine dans sa galerie, et Google Photos peut alors l'envoyer en
ligne. Coupe cette sauvegarde avant la fête, et regarde la galerie à la fin.

## Comment ça marche

- **Les visages sont cherchés dans le téléphone**, seulement pour poser un bonnet au bon endroit. Le programme ne reconnaît personne
  et ne garde rien des visages, sauf leur place dans l'image, pour bien cadrer la photo sur l'écran.
- **La photo envoyée est redessinée** : ni position GPS, ni modèle du téléphone. Son nom dit seulement le jour et l'heure de l'envoi.
- **Le grand écran et les photos ne s'ouvrent que sur le PC.** Un téléphone entre avec le code secret du QR code.
- **Les pages n'ont pas le droit d'appeler Internet** : le navigateur le leur interdit. Seules l'installation et la mise à jour
  vont sur GitHub, quand tu les demandes.

## « Par Internet » : ce que Cloudflare peut voir

Cette voie de secours est coupée au départ. Si tu la choisis, les photos passent par un
[tunnel gratuit et sans compte](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) de Cloudflare, une entreprise
américaine, avant d'arriver sur le PC. Le tunnel se ferme avec le programme.

**Ce n'est pas un simple tuyau : Cloudflare pourrait techniquement voir les photos.** Le trajet est chiffré du téléphone à
Cloudflare, puis de Cloudflare au PC, mais pas d'un bout à l'autre. Entre les deux, c'est Cloudflare qui ouvre le chiffrement : le
certificat de l'adresse est le sien, au nom de `trycloudflare.com`. Trombine, de son côté, demande qu'aucune photo ne soit gardée en
chemin (`no-store`).

Voici ce que disent ses textes, lus le **14 décembre 2026** et résumés en français :

| La question                                     | Ce qu'en dit Cloudflare                                                                                                                                                                                                                                     | Où                                                                                                 |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Garde-t-il les photos ?                         | Pour ses services principaux, il « does not store customer content » (« ne stocke pas le contenu des clients »). Il parle de ses clients : rien ne précise que le tunnel sans compte en fait partie.                                                        | [Page RGPD](https://www.cloudflare.com/trust-hub/gdpr/)                                            |
| Que note-t-il ?                                 | Des données sur le trafic, comme les adresses IP, pour une durée limitée, sans dire laquelle.                                                                                                                                                               | [Page RGPD](https://www.cloudflare.com/trust-hub/gdpr/)                                            |
| Vend-il des données ?                           | Il s'engage à ne pas vendre ni louer les données personnelles. Il peut partager des statistiques anonymes.                                                                                                                                                  | [Politique de confidentialité](https://www.cloudflare.com/privacypolicy/), du 4 novembre 2025      |
| Et les autorités ?                              | Il dit n'avoir jamais donné à la police un accès continu à ce qui passe par son réseau. Il répond aux demandes légales.                                                                                                                                     | [Rapport de transparence](https://www.cloudflare.com/transparency/)                                |
| Est-ce nous, le produit ?                       | **Ce n'est pas exclu par écrit.** Les conditions du tunnel sans compte lui donnent un droit d'usage très large, gratuit et sans fin, sur ce qu'on envoie ou publie sur ses services. Elles ne disent pas si une photo qui ne fait que passer est concernée. | [Conditions d'utilisation](https://www.cloudflare.com/website-terms/), article 2, du 1er août 2025 |
| Y a-t-il un contrat de protection des données ? | Pas sans compte : le sien complète un abonnement.                                                                                                                                                                                                           | [Accord sur les données](https://www.cloudflare.com/cloudflare-customer-dpa/), du 3 avril 2026     |

**Ce que nous en retenons.** Nous n'avons rien trouvé qui dise que Cloudflare regarde ou garde ces photos. Mais aucun de ces textes
ne le garantit pour le tunnel gratuit. Donc :

- **Préfère le partage de connexion du téléphone, ou « Le Wi-Fi de ce PC ».** Les photos ne sortent pas de la salle.
- **Garde « Par Internet » pour le dépannage**, et dis-le avant aux personnes photographiées. L'affichette a une case pour cela.
- **Association, école, entreprise :** le RGPD demande en principe un contrat avec un tel prestataire. Ici, il n'y en a pas : mieux vaut
  éviter cette voie.

## Ce que tu dois faire, si tu organises

Pour une association, une école ou une entreprise, le RGPD s'applique, et c'est la structure qui est responsable des photos. En
famille, il ne s'applique pas ; le droit à l'image, si.

1. **Préviens avant.** Une [affichette à imprimer](AFFICHETTE.pdf) le fait pour toi, à mettre près de l'appareil.
2. **Demande l'accord de chaque personne**, de préférence par écrit : pour quoi, où la photo sera montrée, combien de temps tu la
   gardes. Pour un mineur ou une personne protégée, demande à son représentant légal.
3. **Montre l'aperçu avant d'envoyer** : « On l'affiche à l'écran ? » Non, c'est non, et sans se justifier.
4. **Choisis quand effacer**, et fais-le : touche E, « Ouvrir le dossier des photos », supprime-les, puis vide la corbeille. Sans cela,
   elles repasseront à l'écran à la fête suivante.
5. **Ne publie rien ensuite sans un accord pour cela** : être montré à l'écran pendant la fête n'autorise ni Facebook, ni le journal.
6. **Quelqu'un change d'avis ?** « Retirer cette photo » sur le téléphone, ou la touche `Suppr` sur le PC.

Deux réglages sont à voir avec ta structure avant de les allumer, touche R : « Les invités prennent aussi des photos » et « Chacun peut
garder sa photo sur son téléphone ».

Pour aller plus loin : le [guide de la CNIL pour les associations](https://www.cnil.fr/sites/cnil/files/atoms/files/cnil-guide_association.pdf)
et [le droit à l'image, par le ministère chargé de la vie associative](https://associations.gouv.fr/le-droit-limage). Cette page
explique le programme ; elle ne remplace pas un conseil juridique.

## Une question, une erreur ?

Ouvre un [ticket](https://github.com/jls42/trombine/issues), sans photo ni nom de personne. Pour une faille de sécurité, voir
[SECURITY.md](SECURITY.md).
