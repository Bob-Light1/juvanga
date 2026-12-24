// What the eight course videos say (JUV-145). Every sentence restates course « premiers-pas-ia » v2: no new fact,
// fictional data only. Markup is described in engine/lesson.js: [repere], {montré|prononcé}, voices and silences.
// Voices: narrator (the guide), user (the learner's requests), bot (the assistant's answers).
const user = text => ({ voice: 'user', text });
const bot = text => ({ voice: 'bot', text });

export const course = { id: 'premiers-pas-ia', version: 2 };
export const lessons = [
  {
    number: 1, id: 'account-and-interface', short: 'Compte et interface',
    scenes: [
      { id: 'hello', palette: 'cream', say: ['[hi]Bonjour, et bienvenue !', 0.25, 'Dans ce cours, vous allez apprendre à travailler avec un [bot]assistant {IA|i a} : {ChatGPT|chatte-gépété}, ou Claude.', 'Votre [phone]téléphone suffit, et [free]c’est gratuit.'] },
      { id: 'address', palette: 'white', enter: 'slide', say: ['Premier réflexe : [bar]la bonne adresse.', '[one]{chatgpt.com|chatte-gépété point com}, ou [two]{claude.ai|claude point a i}.', 0.06, '[fakes]Des applications imitent ces noms, pour collecter vos données, ou [pay]vous faire payer.', '[stamp]Restez sur le site officiel, ou sur l’application officielle.'] },
      { id: 'account', palette: 'sky', enter: 'sun', say: ['Pour créer votre compte, il faut [mail]une adresse {e-mail|imèle}.', 'Vous recevez [code]un code, ou un lien : confirmez.', 'Puis choisissez [offer]l’offre gratuite.', '[zero]Aucun paiement n’est nécessaire pour ce cours.'] },
      { id: 'privacy', palette: 'night', enter: 'sun', say: ['Maintenant, [stop]un réglage à ne pas manquer.', 'Par défaut, [flow]vos conversations peuvent servir à entraîner les futurs modèles.', 'Pour un usage professionnel, [off]désactivez cette option.', '[path]Vous la trouverez dans les paramètres.'] },
      { id: 'tour', palette: 'cream', enter: 'slide', say: ['Voici [phone]votre tableau de bord.', 'En haut, [menu]le menu : il garde vos anciennes conversations.', '[model]Le nom du modèle : gardez celui proposé.', 'Et ici, [new]une nouvelle conversation.', 'Au milieu, [answers]les réponses.', 'En bas, [plus]le bouton plus, pour joindre un fichier ; [field]le champ, où vous écrivez ; et [send]le bouton d’envoi.'] },
      { id: 'habit', palette: 'mint', enter: 'rise', say: ['Une bonne habitude : [rule]un sujet, une conversation.', 'Nouveau sujet ? [new]Nouvelle conversation.', '[clean]Ainsi, rien ne se mélange.'] },
      { id: 'go', palette: 'gold', enter: 'sun', say: ['[go]À vous de jouer !', '[a]Créez votre compte, [b]réglez la confidentialité, et [c]dites bonjour à votre assistant.', 1.6] },
    ],
  },
  {
    number: 2, id: 'what-an-assistant-does', short: 'Ce que l’IA sait faire',
    scenes: [
      { id: 'hook', palette: 'night', say: [user('[q]Combien d’agents travaillent à l’Office fictif des archives du Littoral ?'), 0.35, bot('[a]Environ {45|quarante-cinq} agents, répartis en trois services : courrier, personnel et logistique.'), 0.3, 'Une réponse précise, et sûre d’elle.', '[but]Un seul problème : [none]cet office n’existe pas.', 0.3] },
      { id: 'predict', palette: 'sky', enter: 'sun', say: ['Que s’est-il passé ?', 'Un assistant {IA|i a} ne sait pas les choses [person]comme une personne.', 'Il a appris sur [texts]une très grande quantité de textes.', 'Et [words]mot après mot, [bars]il prédit la suite la plus probable.', 0.3] },
      { id: 'false', palette: 'blush', enter: 'slide', say: ['C’est [fast]rapide, c’est fluide.', 'Mais parfois, [false]c’est faux.', 'Et le ton [same]reste aussi assuré.', 'Cela porte un nom : [name]une hallucination.', 0.3] },
      { id: 'sort', palette: 'cream', enter: 'sun', say: ['Alors, que lui confier ?', '[good]Un premier jet, une reformulation, le résumé d’un texte que vous fournissez : [goodbin]c’est utile.', '[check]Un calcul, une date, un article de loi : [checkbin]utile, si vous vérifiez.', '[avoid]Décider d’une sanction, traiter des données confidentielles : [avoidbin]à éviter.', 0.3] },
      { id: 'rule', palette: 'white', enter: 'slide', say: ['La règle est simple.', '[up]Plus une erreur coûterait cher, [more]plus vous devez vérifier.', 0.3] },
      { id: 'intern', palette: 'mint', enter: 'rise', say: ['Voyez-le comme [intern]un stagiaire [quick]rapide et [learned]cultivé.', 'Très utile [draft]pour un premier jet.', 'Mais [sign]vous relisez tout, avant de signer.', 0.2] },
      { id: 'go', palette: 'gold', enter: 'sun', say: ['[go]À vous de jouer !', '[a]Posez-lui une question impossible.', 'Et {observez|observé} : [b]avoue-t-il, ou [c]invente-t-il ?', 1.6] },
    ],
  },
  {
    number: 3, id: 'write-a-clear-request', short: 'Écrire une demande claire',
    scenes: [
      { id: 'hook', palette: 'night', say: ['Une demande, [type]vite envoyée.', user('[ask]Écris un mail pour reporter la réunion.'), 0.3, bot('[reply]En raison d’un empêchement, la réunion est reportée [date]au jeudi {14|quatorze}, à {9 h|neuf heures}.'), 0.3, 'Jeudi {14|quatorze} ? [who]Personne n’a parlé de jeudi.', 0.3] },
      { id: 'gaps', palette: 'cream', enter: 'sun', say: ['Quand votre demande [holes]laisse des vides, [dice]l’assistant les comble au hasard.', '[fill]À vous de les remplir, [four]avec quatre éléments.', 0.2] },
      { id: 'four', palette: 'white', enter: 'slide', say: ['[c]Le contexte : qui vous êtes, et la situation.', '[d]La demande : ce que vous voulez, avec un verbe d’action.', '[f]Le format : la longueur, le ton, la présentation.', 'Et [l]les {limites|limite} : ce qu’il ne doit pas inventer.', 0.3] },
      { id: 'demo', palette: 'sky', enter: 'sun', say: ['Reprenons.', user('[c]Je travaille au secrétariat de direction d’un office public, à Douala.'), user('[d]Rédigez un {e-mail|imèle} aux chefs de service, pour reporter la réunion de lundi, car la salle n’est pas disponible.'), user('[f]Cinq phrases au maximum, ton courtois.'), user('[l]N’inventez pas de nouvelle date : écrivez « date à confirmer ».'), 0.3] },
      { id: 'result', palette: 'mint', enter: 'rise', say: ['[show]Cette fois, le ton est juste, la longueur aussi.', 'Et [mark]le repère entre crochets vous montre [todo]ce qu’il reste à compléter.', 0.3] },
      { id: 'again', palette: 'cream', enter: 'slide', say: ['Ce n’est pas parfait du premier coup ? [re]C’est normal.', '[chat]Précisez, comme dans une conversation.', 0.3] },
      { id: 'go', palette: 'gold', enter: 'sun', say: ['[go]À vous de jouer !', '[a]Envoyez la demande vague, [b]puis la demande claire.', '[c]Et {comparez|comparé}.', 1.6] },
    ],
  },
  {
    number: 4, id: 'check-and-improve', short: 'Vérifier la réponse',
    scenes: [
      { id: 'hook', palette: 'white', say: ['[text]Ce texte est bien écrit, bien présenté, [polite]bien poli.', 'Et pourtant, [err]il contient une erreur.', '[look]La voyez-vous ?', 2.6] },
      { id: 'reveal', palette: 'cream', enter: 'slide', say: ['[src]Comparons avec vos informations.', '[time]La réunion est à {15 h|quinze heures}. [wrong]Pas à {16 h|seize heures}.', 'Et la [added]présence obligatoire ? [never]Vous ne l’avez jamais demandée.', 0.3] },
      { id: 'rule', palette: 'night', enter: 'sun', say: ['[r]Un texte bien écrit n’est pas forcément exact.', 'Avant d’utiliser une réponse, [cmp]comparez-la à votre source.', 0.3] },
      { id: 'targets', palette: 'sky', enter: 'sun', say: ['Vérifiez d’abord [names]les noms et les fonctions.', '[dates]Les dates, les heures, les lieux.', '[nums]Les chiffres.', 'Et [adds]tout ce qui a été ajouté.', 0.3] },
      { id: 'fix', palette: 'cream', enter: 'slide', say: ['Une erreur ? [keep]Ne recommencez pas tout.', '[same]Répondez dans la même conversation, en citant le problème.', user('[ask]La réunion est à {15 h|quinze heures}, et la présence n’est pas obligatoire. Corrigez ces deux points.'), 0.2, '[fixed]Avec une relance précise, inutile de tout réécrire.', 0.3] },
      { id: 'sign', palette: 'mint', enter: 'rise', say: ['Puis [read]relisez tout, une dernière fois.', '[name]Le texte partira sous votre nom.', 0.3] },
      { id: 'go', palette: 'gold', enter: 'sun', say: ['[go]À vous de jouer !', '[a]Faites rédiger une note, [b]cherchez les erreurs, et [c]corrigez-les par une relance.', 1.6] },
    ],
  },
  {
    number: 5, id: 'protect-information', short: 'Protéger les informations',
    scenes: [
      { id: 'hook', palette: 'night', say: ['[copy]Copier.', '[paste]Coller.', '[send]Envoyer.', 'Quelques secondes, et [fly]votre texte a quitté votre appareil.', '[server]Il est traité par l’entreprise qui fournit l’assistant, souvent [far]hors du Cameroun.', 0.2] },
      { id: 'never', palette: 'blush', enter: 'sun', say: ['Voici ce qui [never]ne s’y colle jamais.', '[pw]Les mots de passe.', '[perso]Les données personnelles : noms, téléphones, salaires.', '[conf]Les documents confidentiels.', '[files]Les dossiers de vos usagers.', 0.3] },
      { id: 'gestures', palette: 'white', enter: 'slide', say: ['Faut-il renoncer ? [no]Non. [anon]Anonymisez, en trois gestes.', '[g1]Un : repérez ce qui identifie une personne.', '[g2]Deux : remplacez-le par un repère entre crochets.', '[g3]Trois : relisez.', '[who]Quelqu’un pourrait-il encore reconnaître la personne ? [again]Si oui, continuez.', 0.3] },
      { id: 'back', palette: 'mint', enter: 'rise', say: ['[draft]L’assistant rédige avec les repères.', 'Et [you]vous remettez les vraies informations vous-même, [doc]dans votre document.', 0.3] },
      { id: 'rule', palette: 'cream', enter: 'slide', say: ['Votre organisation a [rule]une règle sur l’{IA|i a} ? Elle passe avant ce cours.', '[doubt]Un doute sur un document ? [dont]Ne le collez pas.', 0.3] },
      { id: 'go', palette: 'gold', enter: 'sun', say: ['[go]À vous de jouer !', '[a]Anonymisez le texte de l’exercice, [b]vérifiez-le, [c]puis envoyez-le.', 1.6] },
    ],
  },
  {
    number: 6, id: 'give-context', short: 'Donner du contexte',
    scenes: [
      { id: 'hook', palette: 'cream', say: [user('[ask]Quelles sont les dates importantes de ce courrier ?'), 0.3, bot('[what]Quel courrier ?'), 0.3, 'L’assistant [blind]ne voit pas votre bureau.', '[guess]Sans document, il devine.', 'Et [read]s’il lisait, au lieu de deviner ?', 0.2] },
      { id: 'ways', palette: 'sky', enter: 'sun', say: ['Vous avez trois façons de lui montrer.', '[w1]Coller le texte : cela fonctionne partout.', '[w2]Joindre un fichier, avec le bouton plus.', '[w3]Ou prendre une photo, bien nette, de la page.', 0.3] },
      { id: 'ask', palette: 'white', enter: 'slide', say: ['Puis, dites-lui trois choses.', '[t1]Ce qu’est le document.', '[t2]Ce que vous voulez en faire.', 'Et surtout :', user('[t3]N’utilisez que ce document, et citez la phrase d’origine.'), 0.3] },
      { id: 'proof', palette: 'mint', enter: 'rise', say: ['Pourquoi [why]la phrase d’origine ? Parce qu’elle permet de vérifier [fast]en quelques secondes.', '[d1]Le {15|quinze} {mars|marsse}, retourner le bon de commande : [ok1]c’est dans le courrier.', '[d2]Le {2|deux} avril, la livraison : [ok2]c’est dans le courrier.', 0.3] },
      { id: 'crop', palette: 'blush', enter: 'slide', say: ['Attention aux captures d’écran : [shot]elles montrent souvent plus que prévu.', '[name]Un nom, [num]un numéro, [tab]un autre onglet.', '[crop]Recadrez avant d’envoyer.', 'Et [conf]jamais de document confidentiel.', 0.3] },
      { id: 'go', palette: 'gold', enter: 'sun', say: ['[go]À vous de jouer !', '[a]Donnez un document fictif à votre assistant, [b]posez votre question, et [c]demandez-lui ses preuves.', 1.6] },
    ],
  },
  {
    number: 7, id: 'second-opinion', short: 'Demander un second avis',
    scenes: [
      { id: 'hook', palette: 'sky', say: ['[five]Cinq slogans, pour accueillir les usagers.', '[all]Tous semblent bons.', '[which]Lequel choisir, quand ce n’est pas votre métier ?', 0.3] },
      { id: 'method', palette: 'cream', enter: 'sun', say: ['[second]Demandez un second avis.', '[copy]Collez les réponses dans un autre assistant, ou dans [new]une nouvelle conversation.', 'Puis demandez :', user('[ask]Classez-les, et expliquez vos critères.'), 0.2] },
      { id: 'criteria', palette: 'white', enter: 'slide', say: ['[k1]Clarté. [k2]Longueur. [k3]Ton.', '[learn]En quelques minutes, vous découvrez ce qui fait un bon slogan.', 'Et [trap]un piège : [jargon]« Optimisons l’expérience usager », c’est du jargon.', 0.3] },
      { id: 'choose', palette: 'mint', enter: 'rise', say: ['[you]Vous choisissez : [win]« Ici, chaque usager compte. »', 'Et [why]vous savez dire pourquoi.', 0.3] },
      { id: 'limit', palette: 'night', enter: 'sun', say: ['Mais attention.', '[two]Deux assistants d’accord [proof]ne prouvent rien.', 'Ils ont appris sur des textes semblables, et [same]peuvent se tromper de la même façon.', 0.3] },
      { id: 'source', palette: 'cream', enter: 'slide', say: ['[facts]Une loi, un montant, une question de santé ?', '[source]Il faut une source fiable : [off]un texte officiel, ou [expert]une personne compétente.', 0.3] },
      { id: 'go', palette: 'gold', enter: 'sun', say: ['[go]À vous de jouer !', '[a]Faites critiquer vos titres, [b]notez les critères, et [c]décidez vous-même.', 1.6] },
    ],
  },
  {
    number: 8, id: 'final-exercise', short: 'Exercice final',
    scenes: [
      { id: 'hook', palette: 'cream', say: ['[memo]Jeudi après-midi, le bureau courrier ferme pour inventaire.', '[chief]Votre chef vous demande de prévenir tout le personnel.', '[ready]Vous avez un assistant, et une méthode.', 0.2] },
      { id: 'ask', palette: 'sky', enter: 'sun', say: ['[one]Un : demandez clairement.', '[c]Contexte, [d]demande, [f]format, [l]limites.', 0.4] },
      { id: 'protect', palette: 'blush', enter: 'slide', say: ['[two]Deux : protégez.', '[n]Aucun vrai nom, [s]aucune donnée sensible.', 0.3] },
      { id: 'check', palette: 'white', enter: 'slide', say: ['[three]{Trois|Troi} : vérifiez.', '[j]Le jour, [h]la demi-journée, [p]l’endroit où déposer les plis urgents, [r]l’heure de reprise.', 0.3] },
      { id: 'traps', palette: 'night', enter: 'sun', say: ['Attention aux pièges !', '[t1]Une heure de fermeture inventée. [t2]Un nom de responsable ajouté. [t3]Une fermeture étendue à toute la journée.', '[four]Quatre : corrigez par une relance, et [read]relisez vous-même.', 0.3] },
      { id: 'note', palette: 'mint', enter: 'rise', say: ['[note]Et voici votre note : [ok]claire, exacte, [post]prête à diffuser.', 0.4] },
      { id: 'end', palette: 'gold', enter: 'sun', say: ['Au début du cours, [page]vous aviez une page vide.', 'Aujourd’hui, vous savez [ask]demander, [check]vérifier, et [protect]protéger.', '[sun]Le reste, c’est de la pratique.', '[go]À vous de jouer !', 2] },
    ],
  },
];
