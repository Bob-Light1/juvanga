# Copy audit — every learner-facing text (JUV-125)

Date: 2026-12-11. Author: Claude, at the owner's request of the same day: list every awkward wording, useless repetition, avoidable length, text that a reader less at ease with digital tools could misread, and text that can be removed without hiding what Juvanga offers.

Nothing is changed in the product by this document. The owner chooses which findings to apply. French text in quotes is product copy; current text is quoted exactly, proposals are marked **→**.

## Coverage

| Source | Covered | Note |
| --- | --- | --- |
| Interface catalogue `apps/web/src/i18n/fr.ts` | Yes, every key | Changes need no new course version |
| Rendered pages: home, catalogue, course, lessons 1 and 8, exercise, progress, help, privacy, feedback, N1 offer, not-found, offline | Yes | Read as displayed, to catch repetition across blocks |
| Published course `premiers-pas-ia` v1 (8 lessons, exercises, quizzes, demos, captions) | Yes, read in full | Published versions are immutable ([DEC-18](../product/DECISIONS.md#dec-18-n0-publication-and-withdrawal--2026-12-04)): findings C1–C11 need a version 2 |
| N1 offer copy and lesson bridges (`offer` keys) | Yes | App code, editable without a new course version |
| Brand workshop `/workshop` (`workshop`, `components` keys) | Out of scope | Internal test page; see S9 |
| Page titles and descriptions for search engines | Yes, with their pages | |

Reading target: an office or administrative worker who is not at ease with digital tools. The test for each sentence: can this person act on it at the first reading, without a technical word?

## Summary for the owner

1. **One factual error (priority 1):** the privacy page does not mention the lessons read and the study days that the browser keeps since JUV-119 (I40).
2. **Five vocabulary inconsistencies** confuse the reader: « étape » and « leçon » for the same thing (T1), three different durations (T2), « sans compte » although a ChatGPT or Claude account is needed (T3), « Revenir au parcours » and « Revenir aux parcours » one letter apart (T9), and « reprise » as a technical word (T6).
3. **Repetition:** « Gratuit » up to five times per screen (T4), six different « ce n'est pas un certificat » warnings (T5), four slogans for the same idea on the home page (T11), the same instruction three times next to each lesson image (C3).
4. **Jargon:** JavaScript, UTC, cache, navigateur, version, stockage, « Niveau 0 », « N1 » (T7, I8, I46).
5. **Removable without loss:** 11 texts or blocks (S1–S11).
6. **Decisions for the owner:** D1–D6 at the end.

Counts: 13 cross-cutting findings (T), 55 interface findings (I), 11 removals (S), 11 course findings for a version 2 (C).

## Cross-cutting findings

**T1 — « étape » and « leçon » name the same thing.** Priority 1.
- Now: « Étape 1 sur 8 » at the top of a lesson, « Leçon 1 sur 8 » at its end, « Voir les 8 étapes du parcours », « 8 leçons » on the home page, « Huit étapes courtes » in the course summary.
- Problem: the reader wonders whether a step is part of a lesson.
- Proposal: use « leçon » everywhere. `reader.step` **→** « Leçon {number} sur {total} »; `reader.outlineToggle` **→** « Voir les {total} leçons »; `reader.outlineHide` **→** « Masquer la liste des leçons ». Course text: C2.

**T2 — Three different durations.** Priority 1.
- Now: « environ 2 heures » (course summary, lesson 1), « environ 1 h 54 » (home facts), « Environ 1 h 54 de lecture » (course page and the end of every lesson).
- Problem: « environ » with a minute-precise figure looks odd, and « de lecture » under-sells the exercises. At the end of a lesson, the total course time reads as the length of that lesson.
- Proposal: round to the nearest quarter of an hour once above one hour (code change), giving « environ 2 h » everywhere. `progress.totalTime` **→** « Environ {duration} ». At the end of a lesson, show the time left instead (« Encore environ 1 h 45 ») or nothing (I14).

**T3 — « Sans compte » is misleading.** Priority 1.
- Now: `pages.level` « Niveau 0 · Sans compte obligatoire »; `catalogueDescription` « ne nécessite aucun compte ni outil payant »; help « accessibles sans compte ».
- Problem: lesson 1 asks the learner to create a ChatGPT or Claude account. Only a Juvanga account is not needed. `home.factNoAccount` « sans compte Juvanga » and the course prerequisites already say it correctly.
- Proposal: always « sans inscription sur Juvanga », or « sans compte Juvanga » where space is short.

**T4 — « Gratuit » repeated on the same screen.** Priority 2.
- Now: home page, featured course: eyebrow « GRATUIT », then the card badge « Gratuit », then « gratuit » in the facts row and in the summary. Course page: badge « Gratuit », « Aucun outil payant nécessaire. », prerequisite « Aucun compte Juvanga, aucun paiement… ».
- Proposal: one mention per screen. Home: the featured section eyebrow **→** « Pour commencer ». Course page: remove « Aucun outil payant nécessaire. » (S5); the prerequisite already says it.

**T5 — Six warnings that nothing is certified.** Priority 2. Owner decision D5.
- Now: home « sans certificat de compétence »; every lesson « La lecture seule ne valide aucune compétence. »; exercise « Cette auto-évaluation n’est ni une note, ni une validation humaine, ni un certificat. »; exercise end « …ne remplace pas une revue humaine et ne certifie aucune compétence. »; help « elle ne délivre ni note, ni certificat »; progress « sans valider une leçon ni une compétence ».
- Problem: DEC-16 requires honesty, not repetition. Said six times, the warning sounds defensive and buries the useful instruction.
- Proposal: keep it twice: once, short, on the exercise page, and once on the help page. Remove the other four (texts in I13, I22, I32 and the home card in S3).

**T6 — « Reprise » is a technical word.** Priority 2. Owner decision D1.
- Now: tab « Ma reprise », « Reprendre ma lecture », « reprise locale », « Effacer ma reprise sur cet appareil », « Gérer ou effacer ma reprise ».
- Problem: « reprise » is unusual in this sense. Since JUV-119, the feature also counts lessons read and study days, which is a « progression ».
- Proposal: « Ma progression » for the tab and page title; « Enregistrer ma progression sur cet appareil »; « Effacer ma progression ». The tab label was chosen by the owner on 2026-11-26, so this needs a decision.

**T7 — Technical words in learner text.** Priority 2.
- Now: « JavaScript » (help twice, exercise, progress, image notice, theme help), « UTC » (privacy), « cache » (privacy), « synchronisation » (privacy), « format de reprise », « stockage de ce navigateur », « copie publique de cette adresse » (offline page).
- Proposal: keep « JavaScript » only in messages that appear when JavaScript is off (those readers know the word). Elsewhere, describe the effect: « cette fonction ne marche pas si votre navigateur la bloque ». Replacements are given finding by finding below.

**T8 — Inclusive parentheses.** Priority 3.
- Now: « Être prévenu(e) de la prochaine session », « demandez à être prévenu(e) pour en être informé(e) », mail text « je souhaite être prévenu(e) ».
- Proposal: rephrase without gender: « Me prévenir de la prochaine session »; « …demandez à recevoir l’annonce avant tout le monde. »; mail « je souhaite recevoir l’annonce de la prochaine session N1. »

**T9 — Back links one letter apart.** Priority 1.
- Now: « Revenir aux parcours » (catalogue), « Revenir au parcours » (course), « Voir la présentation du parcours » (top of a lesson, same target as « Revenir au parcours »), « Revenir au parcours gratuit » (offer).
- Proposal: `pages.backToCatalogue` **→** « Voir tous les parcours »; `reader.backToCourse` **→** « Revenir au parcours ».

**T10 — « Point essentiel » under every criterion.** Priority 2.
- Now: lesson 1 shows « Point essentiel » four times under four criteria.
- Problem: when every criterion is essential, the label carries no information and doubles the length.
- Proposal: show the label only when a lesson mixes essential and other criteria (code change), or remove it.

**T11 — Four slogans for one idea on the home page.** Priority 2. Owner decision D4.
- Now: tagline « Apprendre. Pratiquer. Progresser. », eyebrow « Comprendre · Essayer · Améliorer », the loop « Une tâche utile / Des critères clairs / La pratique / Le corrigé », and the last section « Apprendre en faisant. » with the cards « Comprendre / Essayer / Améliorer ».
- Proposal: keep the loop (the owner-approved illustration) and the footer tagline. Replace the eyebrow with who the course is for (I1). Remove the last section (S3).

**T12 — Plural in parentheses.** Priority 3.
- Now: `reader.quizScore` « {found} bonne(s) réponse(s) sur {total}. Vous pouvez changer vos choix. »
- Proposal: real plural forms, as `progress.read` already does: « 1 bonne réponse sur 3 » / « 2 bonnes réponses sur 3 ». Code change.

**T13 — « assistant IA », « assistant », « IA ».** No change. Usage is consistent: « assistant IA » on first mention, « assistant » after.

## Interface findings, page by page

### Home

**I1 — Hero eyebrow and title.** Priority 2. Decision D3.
- Now: « COMPRENDRE · ESSAYER · AMÉLIORER » then « Des compétences qui prennent forme. »
- Problem: abstract. A visitor learns what Juvanga teaches only in the third line.
- Proposal: eyebrow **→** « Pour le travail de bureau »; title, if the owner wants a concrete promise **→** « Utilisez l’IA au bureau, sans vous tromper. » The current title is brand copy and can stay.

**I2 — Hero description.**
- Now: « Des parcours pratiques pour comprendre une idée, l’essayer et améliorer un résultat concret. Découvrez le premier parcours gratuit de Juvanga, sans compte obligatoire. »
- **→** « Des leçons courtes et de vrais exercices avec ChatGPT ou Claude. Le premier parcours est gratuit, sans inscription sur Juvanga. »

**I3 — Before/after introduction.** No change: « Un extrait de la leçon 3 : le même e-mail, demandé de deux façons à un assistant IA. » is clear.

**I4 — Challenge introduction.**
- Now: « Une question de la leçon 6. Votre choix reste dans cette page : il n’est ni enregistré ni noté. »
- **→** « Une question de la leçon 6. Votre réponse n’est ni enregistrée ni notée. »

**I5 — Featured course eyebrow.** See T4: « GRATUIT » **→** « Pour commencer ».

**I6 — Two demo buttons that look alike.** Priority 1. Also in every lesson.
- Now: « Voir la démo (20 s) » next to « Afficher la démo ».
- Problem: both say "show the demo". The first plays it, the second shows the whole text at once.
- Proposal: `reader.demoPlay` **→** « Lancer la démo ({seconds} s) »; `reader.demoShow` **→** « Lire la démo en entier »; `reader.demoHide` **→** « Masquer le texte de la démo ».

### Catalogue and course page

**I7 — Catalogue description.**
- Now: « Découvrez les objectifs, les prérequis et le programme des parcours Juvanga. Le premier parcours est gratuit et ne nécessite aucun compte ni outil payant. »
- **→** « Objectifs, prérequis et programme de chaque parcours. Le premier est gratuit : il suffit d’un compte gratuit sur ChatGPT ou Claude. »

**I8 — « Niveau 0 ».** Priority 2.
- Now: « Niveau 0 · Sans compte obligatoire ».
- Problem: « niveau 0 » can read as "worthless" or "for nobody". See also T3.
- **→** « Débutant · Sans inscription sur Juvanga ».

**I9 — « Aucun outil payant nécessaire. »** Duplicates the prerequisites: remove (S5).

**I10 — Course duration.** « Environ 1 h 54 de lecture » **→** « Environ 2 h » (T2).

### Lesson

**I11 — The save prompt at the top of every lesson.** Priority 1.
- Now: « Retrouver cette page la prochaine fois ? L’enregistrement reste sur cet appareil. » + « En savoir plus » + « La reprise locale est désactivée. » + « Enregistrer ma lecture sur cet appareil » + « Continuer sans enregistrer ».
- Problem: five lines before the lesson starts. « La reprise locale est désactivée. » reads like an error although the reader has not chosen anything yet.
- Proposal: `progress.compactTitle` **→** « Reprendre ici la prochaine fois ? »; buttons **→** « Oui, sur cet appareil » and « Non merci »; do not show the status line until the reader has chosen (code change). Keep « En savoir plus » with the shortened text from I27.

**I12 — Top link.** « Voir la présentation du parcours » **→** « Revenir au parcours » (T9).

**I13 — Practice call at the end of every lesson.**
- Now: « La lecture seule ne valide aucune compétence. L’exercice se fait dans votre assistant, puis vous comparez avec le corrigé. »
- **→** « Lire ne suffit pas : faites l’exercice dans votre assistant, puis comparez avec le corrigé. »

**I14 — Lesson recap.**
- Now: « Leçon 1 sur 8 » then « Environ 1 h 54 de lecture » (total course time).
- **→** « Leçon 1 sur 8 · encore environ 1 h 45 », or the position only (T2).

**I15 — Image loading error.**
- Now: « L’image n’a pas pu se charger, sans doute à cause de la connexion. Elle se rechargera dès le retour du réseau ; sa description reste ci-dessus. »
- **→** « L’image n’a pas pu se charger. Elle s’affichera dès le retour de la connexion. »
- `reader.imageRetry` « Réessayer d’afficher l’image » **→** « Réessayer ».

**I16 — Image loaded.** No change: « Image affichée. » is read only by screen readers.

**I17 — Missing lesson.**
- Now: « Vérifiez le lien ou retrouvez le parcours dans le catalogue. Cette leçon ou cette version n’est peut-être pas publiée ; aucun compte n’est nécessaire pour les leçons gratuites disponibles. »
- **→** « Le lien est peut-être incomplet, ou cette leçon n’existe plus. Retrouvez le parcours dans le catalogue. »

**I18 — Quiz score.** See T12.

### Exercise

**I19 — Introduction and its « En savoir plus ».**
- Now: « Faites l’exercice dans votre assistant, puis comparez avec les critères et le corrigé. » + « Cette auto-évaluation n’est ni une note, ni une validation humaine, ni un certificat. Aucun compte n’est nécessaire et rien n’est enregistré. »
- Proposal: keep the first sentence. « En savoir plus » **→** « Ces cases vous aident à vous relire ; ce n’est ni une note ni un certificat. Rien n’est enregistré. » This is one of the two warnings kept by T5.

**I20 — Draft field hint.**
- Now: « Un espace pour préparer votre demande avant de la copier dans ChatGPT ou Claude, puis pour y coller la réponse et la comparer aux critères. Rien n’est envoyé ni enregistré : recharger la page l’efface. »
- **→** « Préparez ici votre demande, puis copiez-la dans ChatGPT ou Claude. Vous pouvez aussi y coller la réponse pour la comparer. Rien n’est enregistré : ce texte s’efface si vous rechargez la page. »

**I21 — Criteria hint.**
- Now: « Lisez ces critères avant de comparer. Cochez seulement ceux que vous retrouvez dans votre travail ; vous pourrez modifier vos choix après lecture du corrigé. »
- **→** « Cochez seulement ce que vous retrouvez dans votre travail. Vous pourrez changer après avoir lu le corrigé. »

**I22 — Messages under the criteria.**
- Now: unreviewed « Votre auto-évaluation reste à faire. Comparez votre travail, puis vérifiez chaque critère. »; review-needed « Vous avez encore des critères à vérifier dans votre travail. Le corrigé peut vous aider à l’améliorer. »; declared « Vous avez déclaré retrouver tous les critères dans votre travail. Cette auto-évaluation ne remplace pas une revue humaine et ne certifie aucune compétence. »
- **→** « Cochez les critères que vous retrouvez dans votre travail. » / « Certains critères ne sont pas encore cochés. Le corrigé peut vous aider à améliorer votre travail. » / « Tous les critères sont cochés. » (after « Bravo, exercice terminé. »)

**I23 — Exercise page title.** « Exercice et auto-évaluation » **→** « Exercice ». « Auto-évaluation » is jargon.

**I24 — Instructions heading.**
- Now: « À vous d’essayer », while the lesson says « À vous de jouer » and lesson 8 « Essayez ».
- **→** « Consignes ».

**I25 — After a reset.**
- Now: « Brouillon et cases effacés. Le corrigé est refermé ; vous pouvez recommencer. »
- **→** « Tout est effacé. Vous pouvez recommencer. »

**I26 — No-JavaScript notice.** No change: only readers without JavaScript see it.

### Progress page and save prompt

**I27 — Privacy explanation (page and « En savoir plus »).** Priority 2.
- Now (81 words): « Sur un appareil personnel, vous pouvez enregistrer votre dernière leçon, sa version, une position approximative et la date de reprise, ainsi que les leçons lues et le nombre de jours où vous avez étudié. Vos essais et vos choix d’auto-évaluation ne sont jamais conservés. La reprise reste dans ce navigateur : elle ne se transfère pas sur un autre appareil et ne garantit pas une lecture hors ligne. Vous pouvez l’effacer ici à tout moment. Sur un appareil partagé, continuez sans enregistrer. »
- **→** (48 words) « Sur un appareil personnel, Juvanga peut retenir votre dernière leçon et l’endroit où vous étiez, les leçons lues et vos jours d’étude. Vos réponses aux exercices ne sont jamais gardées. Tout reste sur cet appareil et s’efface ici à tout moment. Sur un appareil partagé, continuez sans enregistrer. »

**I28 — Loading.** « La reprise locale sera vérifiée dans ce navigateur. » **→** « Vérification de votre progression… »

**I29 — Status after refusal.** « La reprise locale est désactivée. » **→** « Votre progression n’est pas enregistrée. » (shown only after a choice, I11).

**I30 — Saved date.**
- Now: « Position enregistrée le (heure de Douala) : » followed by the date.
- **→** « Enregistrée le {date}, heure de Douala ». Code change: one placeholder.

**I31 — Unreadable data.**
- Now: corrupt « Les données de reprise sont illisibles. Elles ne seront pas utilisées ni modifiées automatiquement. Vous pouvez les effacer et continuer à lire. »; incompatible « Ce format de reprise n’est pas compatible… ».
- **→** one text for both: « Votre progression enregistrée ne peut pas être lue. Effacez-la pour repartir de zéro ; les leçons restent accessibles. »

**I32 — Saving on.**
- Now: « La reprise est activée dans ce navigateur. Elle indique votre position et les leçons lues, sans valider une leçon ni une compétence. »
- **→** « Votre progression est enregistrée sur cet appareil. » (T5).

**I33 — Erased.**
- Now: « Votre reprise a été effacée. Aucun nouvel enregistrement ne sera effectué sans votre accord. »
- **→** « Votre progression est effacée. Rien ne sera enregistré sans votre accord. »

**I34 — Lesson no longer available.**
- Now: « Cette leçon ou cette version n’est plus disponible. Aucun autre contenu ne sera choisi à sa place. Vous pouvez effacer cette reprise et retrouver un parcours dans le catalogue. »
- **→** « Cette leçon n’est plus disponible. Effacez cette progression, puis choisissez un parcours dans le catalogue. »

### Help

**I35 — « Commencer un parcours ».** Remove « Les parcours marqués « Prochainement disponible » ne proposent pas encore de leçons. »: no course is marked that way today. Bring it back when one is.

**I36 — « Pratiquer à votre rythme ».**
- Now: « Lisez la leçon, essayez l’exercice puis comparez votre essai au corrigé. L’auto-évaluation exprime votre appréciation : elle ne délivre ni note, ni certificat. Votre texte disparaît quand vous quittez ou rechargez la page. »
- **→** « Lisez la leçon, faites l’exercice dans votre assistant, puis comparez avec le corrigé. Les cases à cocher vous aident à vous relire : ce n’est ni une note ni un certificat. Votre brouillon s’efface quand vous quittez la page. »

**I37 — « Retrouver ou effacer sa lecture ».** Priority 2.
- Now (64 words, mixing saving and offline reading): « La reprise est facultative. Activez-la uniquement sur un appareil personnel. La page de reprise permet de refuser, de consulter la dernière position et de l’effacer. Une lecture enregistrée ne garantit pas un accès hors ligne. Après un chargement réussi, ce navigateur peut préparer des pages publiques et les fichiers du site pour les consulter sans connexion. Les illustrations sont conservées seulement après leur chargement. »
- **→** two sections. « Retrouver sa progression » : « Sur un appareil personnel, vous pouvez enregistrer votre progression, puis la consulter ou l’effacer dans « Ma progression ». » « Lire sans connexion » : « Après une première visite, les leçons restent lisibles sans connexion. Une image ne s’affiche hors connexion que si vous l’avez déjà ouverte. »

**I38 — Appearance help.** Remove « Il nécessite JavaScript. » (T7).

**I39 — « En cas de difficulté ».**
- Now: « Si la connexion est interrompue, réessayez quand elle revient. Si une leçon est introuvable, revenez au catalogue. Sans JavaScript, les leçons et les corrigés restent consultables ; la reprise locale nécessite JavaScript. »
- **→** « Si la connexion est coupée, réessayez quand elle revient. Si une leçon est introuvable, revenez au catalogue. Si le problème continue, écrivez au support. »

### Privacy

The notice was validated by the owner (JUV-111). Content changes below keep every fact and need the owner's validation again. This is not a legal review.

**I40 — Missing data: factual error.** Priority 1.
- Now, « Reprise locale facultative »: « Après votre accord, ce navigateur conserve un seul enregistrement : votre choix, le parcours, sa version, la dernière leçon, une position approximative et la date en UTC, affichée à l’heure de Douala. […] »
- Problem: since JUV-119 ([DEC-19](../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10)), the record also holds the lessons read (up to 200) and a count of study days with the last study day. The progress page says so; the privacy page does not.
- **→** « Après votre accord, ce navigateur conserve un seul enregistrement : votre choix, le parcours et sa version, la dernière leçon et l’endroit où vous étiez, la date, la liste des leçons lues et le nombre de jours où vous avez étudié, avec le dernier. Aucune réponse d’exercice n’y figure. Rien n’est synchronisé avec un autre appareil, et rien n’expire tout seul : l’enregistrement reste jusqu’à ce que vous l’effaciez ou nettoyiez le navigateur. »

**I41 — A short summary at the top.** Decision D5 bis.
- Proposal: add before the sections: « En bref : pas de compte, pas de publicité, pas de mesure d’audience. Ce que vous choisissez d’enregistrer reste sur votre appareil, et vous pouvez l’effacer. »

**I42 — Retention sentence shown twice.** The 90-day sentence appears on both the privacy page and the feedback page. Keep it on the privacy page. On the feedback page **→** « Vos messages sont supprimés 90 jours après la fin de la demande. »

**I43 — « Copies publiques hors ligne ».**
- Now: « Ce navigateur peut conserver les fichiers du site, les pages publiques et les cours explicitement publiés. Ce cache ne contient ni votre position de lecture, ni vos réponses. […] »
- **→** « Pour la lecture sans connexion, ce navigateur garde une copie des pages et des cours publiés. Cette copie ne contient ni votre progression, ni vos réponses. […] » The rest of the section is unchanged.

### Feedback

**I44 — Instructions.**
- Now: « Indiquez seulement le titre de la leçon ou l’adresse de la page (sans paramètres personnels), l’action tentée, ce que vous attendiez et ce qui s’est passé. Le type de navigateur est facultatif. Une capture d’écran n’est pas nécessaire. »
- **→** « Indiquez le titre de la leçon ou de la page, ce que vous avez fait, ce que vous attendiez et ce qui s’est passé. »

**I45 — Mail button.**
- Now: « Ce bouton ouvre votre messagerie. Vous devez ensuite envoyer votre message depuis celle-ci. Si rien ne s’ouvre, copiez l’adresse ci-dessous dans votre messagerie. »
- **→** « Ce bouton ouvre votre messagerie : envoyez ensuite le message depuis celle-ci. Si rien ne s’ouvre, copiez l’adresse ci-dessous. »

### N1 offer and lesson bridges

**I46 — « N1 » as a name.** Decision D2.
- Now: « N1 » appears about ten times (« Le parcours N1 », « Ce que N1 ajoute », « N1 en présentiel », « Découvrir le parcours N1 »).
- Problem: an internal code. A visitor does not know what N1 means.
- Proposal: use the title « L’IA au bureau » as the name and keep « Niveau 1 » in the eyebrow: « Découvrir « L’IA au bureau » », « Ce que la formation ajoute au parcours gratuit ».

**I47 — Status.**
- Now: « Rien n’est encore en vente. Les inscriptions ouvriront avec la première session : demandez à être prévenu(e) pour en être informé(e) parmi les premiers. »
- **→** « Rien n’est encore en vente. Les inscriptions ouvriront avec la première session : demandez à recevoir l’annonce avant tout le monde. »

**I48 — Duplicated link word.**
- Now: « Votre message est traité comme une demande adressée au support, selon les règles de la page Confidentialité. Confidentialité ».
- **→** make « page Confidentialité » the link inside the sentence, and remove the separate link. Code change.

**I49 — Price labels.**
- Now: « N1 en présentiel, de 5 à 9 personnes d’une même organisation, par personne ».
- **→** « En présentiel, groupe de 5 à 9 collègues (prix par personne) ». The other three labels follow the same pattern: « En présentiel, inscription individuelle », « En présentiel, groupe de 10 collègues », « En autonomie : en ligne, 3 mois d’accès et séances de groupe ».

**I50 — Lesson bridges.** No change in substance. Rename « N1 » per I46.

### Connection and updates

**I51 — Offline banner.** « Hors connexion : les pages déjà préparées sur cet appareil restent lisibles. » **→** « Hors connexion : les pages déjà téléchargées sur cet appareil restent lisibles. »

**I52 — Offline details.**
- Now: « Votre appareil indique une connexion interrompue. Les autres pages et les illustrations jamais affichées nécessitent une connexion. Enregistrer votre lecture ne rend pas une leçon disponible hors ligne. »
- **→** « Les images jamais ouvertes et les autres pages s’afficheront au retour de la connexion. »

**I53 — Update message.**
- Now: « Vous pouvez poursuivre votre lecture et charger la mise à jour plus tard. Votre reprise enregistrée sera conservée. Terminez votre exercice avant de recharger : son texte n’est pas enregistré. Les autres onglets utiliseront la nouvelle version à leur prochaine ouverture. »
- **→** « Vous pouvez continuer et mettre à jour plus tard. Votre progression est conservée, mais terminez d’abord votre exercice : son texte s’effacera. »

**I54 — Offline page.**
- Now: « La connexion n’a pas permis de charger cette page et aucune copie publique de cette adresse n’est disponible sur cet appareil. Votre dernière position enregistrée ne garantit pas la disponibilité de la leçon. Réessayez avec une connexion ou retrouvez les parcours publics préparés sur cet appareil. »
- **→** « Cette page n’est pas disponible sans connexion sur cet appareil. Réessayez une fois connecté, ou ouvrez les parcours déjà téléchargés. »

**I55 — Not-found eyebrow.** « Erreur 404 » is technical but recognisable. Optional removal.

## Texts that can be removed

| ID | Text | Why it can go |
| --- | --- | --- |
| S1 | `reader.eyebrow` « Comprendre · Essayer · Améliorer » | Never displayed (dead key) |
| S2 | `progress.openCourse` « Voir le parcours » | Never displayed (dead key) |
| S3 | Home, last section « Apprendre en faisant. » and its three cards | Repeats the loop and the eyebrow (T11) |
| S4 | Home hero eyebrow « Comprendre · Essayer · Améliorer » | Replaced by the audience line (I1) |
| S5 | Course page « Aucun outil payant nécessaire. » | Repeats the prerequisites (T4) |
| S6 | Help: the sentence about « Prochainement disponible » | No such course today (I35) |
| S7 | Four of the six certification warnings | T5 |
| S8 | « La reprise locale est désactivée. » before any choice | Reads as an error (I11) |
| S9 | The public `/workshop` page | Internal brand test page, reachable by anyone who types the address. Removing it from the public build is a technical change; not copy |
| S10 | « Point essentiel » when every criterion is essential | T10 |
| S11 | Feedback: « Le type de navigateur est facultatif. Une capture d’écran n’est pas nécessaire. » | Says what is not needed (I44) |

The keys `comingSoon`, `comingSoonDetail`, `readerPending`, `emptyTitle` and `emptyDescription` are not shown today but serve future courses: keep them.

## Published course v1: findings for a version 2

Published versions are immutable. These findings need a version 2 of the course, a new review by the owner, and an update of the home excerpts, which point at version 1.

**C1 — Course summary (course page, catalogue, home card).**
- Now (43 words): « Découvrez ce qu’un assistant IA sait faire, créez votre compte gratuit, écrivez des demandes claires, donnez-lui le bon contexte, vérifiez ses réponses et protégez vos informations. Huit étapes courtes, environ 2 heures, avec de vrais exercices dans ChatGPT ou Claude, sans compte Juvanga. »
- **→** (28 words) « Apprenez à utiliser ChatGPT ou Claude au bureau : écrire une demande claire, vérifier la réponse, protéger vos informations. Huit leçons courtes, environ 2 h, avec de vrais exercices. »

**C2 — « étapes » in the course.** Module title « Huit étapes pour bien démarrer » **→** « Huit leçons pour bien démarrer »; lesson 1 « Le cours compte huit étapes courtes » **→** « huit leçons courtes » (T1).

**C3 — Lesson 1, privacy settings: the same instruction three times.** Priority 1 for version 2.
- Now: the bullet « ChatGPT : cliquez sur votre nom en bas à gauche, puis « Paramètres »… », then the image description « Capture du menu de compte de ChatGPT, ouvert en cliquant sur le nom en bas à gauche… », then the caption « ChatGPT : cliquez sur votre nom en bas à gauche, puis sur « Paramètres » (capture du 2 décembre 2026). »
- Proposal: keep the bullet. Captions **→** only what the image adds, for example « Interrupteur bleu : activé (capture du 2 décembre 2026). » The description stays for screen readers, but is no longer shown above the button before loading. That display is a code change, applicable now: it is a separate finding for the interface.

**C4 — Lesson 1 opening repeats the course page.** « Le cours compte huit étapes courtes, environ 2 heures au total ; vous pouvez vous arrêter entre deux leçons. » **→** « Vous pouvez vous arrêter entre deux leçons. »

**C5 — Lesson 2 title.** « Comprendre ce que fait un assistant IA, et ce qu’il ne fait pas » **→** « Ce qu’un assistant IA sait faire, et ses limites ».

**C6 — Lesson 7 title.** « Quand vous ne pouvez pas juger la réponse » **→** « Demander un second avis », which is what the lesson teaches.

**C7 — Course objective 7.** « Décider quand vous ne pouvez pas juger seul une réponse. » **→** « Savoir quoi faire quand vous ne pouvez pas juger seul une réponse. »

**C8 — Lesson 6: the file limit, said three times.** It appears in the card « Coller le texte », in the card « Joindre un fichier », and in the paragraph « Sur les offres gratuites, le nombre de fichiers… ». Keep the paragraph only.

**C9 — Lesson 8: duplicated blocks.**
- The checklist « Avant d’utiliser le résultat » repeats the five criteria of the exercise almost word for word. Keep it in the exercise only.
- « Un exemple pour comprendre » holds a reminder, not an example. Rename it **→** « Rappel ».
- « Essayez — Faites l’exercice dans votre assistant avant de lire le corrigé. » repeats the practice call just below. Remove it.

**C10 — Lesson 8 objective.** « Combiner demande claire, contexte, protection des informations et vérification sur une tâche complète. » **→** « Réaliser seul une tâche complète : demander, protéger, vérifier, relire. »

**C11 — Lesson 2 definition.** « il produit la suite la plus probable » **→** « il prédit les mots les plus probables ». Low priority.

The lessons are otherwise clear and short. The examples are concrete, set in Cameroonian offices, and the quizzes are well calibrated. No other awkward wording was found.

## Decisions for the owner

- **D1:** rename « Ma reprise » to « Ma progression » (T6)?
- **D2:** show « L’IA au bureau » instead of « N1 » (I46)?
- **D3:** keep « Des compétences qui prennent forme. » or use a concrete title (I1)?
- **D4:** remove the home section « Apprendre en faisant. » (S3)?
- **D5:** keep the certification warning in two places instead of six (T5)? And add the « En bref » summary to the privacy page (I41)?
- **D6:** prepare course version 2 now, or after the first observations of the real testers (JUV-113)? Recommendation: apply the interface findings now, and wait for the testers before version 2, so that both feed into one review.

## Applying the findings

- Interface findings (T, I, S) are applied in `fr.ts` and a few components. One follow-up ticket covers them, with browser tests updated where they quote the text.
- The code changes are T2 (rounding), T10, T12, I11, I30, I48 and the image description display in C3. They are small and covered by the existing suites.
- Course findings (C) need a version 2 through the editorial process ([FREE-COURSE.md](../product/FREE-COURSE.md)).
