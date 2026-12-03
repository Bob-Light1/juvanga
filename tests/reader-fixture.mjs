import fs from 'node:fs';

// Synthetic publication metadata is test data, never a real course release.
export function readerFixtures() {
  const base = JSON.parse(fs.readFileSync(new URL('./fixtures/content/valid-course.json', import.meta.url), 'utf8'));
  base.schemaVersion = 3;
  base.locale = 'fr';
  base.version = 2;
  base.title = 'Parcours synthétique de lecture';
  base.summary = 'Un parcours fictif réservé aux tests du lecteur.';
  const template = base.modules[0].lessons[0];
  base.modules = [
    { id: 'fixture-module', title: 'Comprendre et essayer', lessons: [] },
    { id: 'fixture-module-review', title: 'Améliorer', lessons: [] },
  ];
  for (const [index, title] of ['Lire les notes', 'Préparer une action', 'Vérifier le résultat'].entries()) {
    const suffix = `-${index + 1}`;
    const lesson = JSON.parse(JSON.stringify(template), (key, value) => key === 'id' ? value + suffix : value);
    lesson.title = title;
    lesson.example[0].text = 'Le facilitateur vérifie l’invitation.';
    lesson.exercise.prompt = 'Retrouvez la tâche et la personne responsable dans la note fictive.';
    lesson.exercise.instructions = ['Appuyez-vous seulement sur la note.', 'Laissez les informations inconnues explicites.'];
    lesson.exercise.rubric.criteria = [
      { id: `fixture-criterion${suffix}`, description: 'La tâche et la personne correspondent à la note.', critical: true },
      { id: `fixture-secondary-criterion${suffix}`, description: 'Les informations manquantes ne sont pas inventées.', critical: false },
    ];
    lesson.exercise.workedSolution[0].text = 'Tâche : vérifier l’invitation. Responsable : le facilitateur.';
    lesson.objectives = ['Retrouver une action dans un exemple fictif.'];
    lesson.blocks = [
      { type: 'paragraph', id: `reader-paragraph${suffix}`, text: 'Une note fictive à lire.\nLes informations manquantes restent explicites.' },
      { type: 'heading', id: `reader-heading${suffix}`, level: 2, text: 'Observer une action' },
      { type: 'heading', id: `reader-subheading${suffix}`, level: 3, text: 'Les détails utiles' },
      { type: 'list', id: `reader-list${suffix}`, ordered: false, items: ['Repérer la tâche.', 'Repérer la personne responsable.'] },
      { type: 'list', id: `reader-steps${suffix}`, ordered: true, items: ['Lire.', 'Vérifier.'] },
      { type: 'note', id: `reader-information${suffix}`, tone: 'information', text: 'Le scénario est fictif.' },
      { type: 'note', id: `reader-warning${suffix}`, tone: 'warning', text: 'Ne pas inventer un responsable.' },
      { type: 'link', id: `reader-external${suffix}`, text: 'Consulter la référence fictive', url: 'https://example.com/reference' },
      { type: 'lesson-link', id: `reader-internal${suffix}`, text: 'Revoir la première leçon de cette version', courseId: base.id, courseVersion: 2, lessonId: 'fixture-lesson-1' },
    ];
    if (index === 0) lesson.blocks.push(
      { type: 'image', id: 'reader-illustration', src: '/media/reader-fixture.png', alt: 'Schéma fictif : une note mène à une action.', width: 640, height: 360, caption: 'Illustration synthétique de test.' },
      // ADR-015: a lightweight automatic image and the two icon callouts.
      { type: 'image', id: 'reader-auto-illustration', src: '/media/reader-auto.png', alt: 'Schéma fictif affiché automatiquement.', width: 1, height: 1, display: 'auto' },
      { type: 'note', id: 'reader-tip', tone: 'tip', text: 'Gardez une copie de la note.' },
      { type: 'note', id: 'reader-try', tone: 'try', text: 'Retrouvez la tâche dans votre propre note fictive.' },
      // ADR-016: an inline diagram and an immediate-feedback quiz.
      { type: 'diagram', id: 'reader-diagram', title: 'Schéma intégré', figure: { layout: 'steps', steps: [{ label: 'Lire la note' }, { label: 'Vérifier', detail: 'Avec la source.' }, { label: 'Agir' }], branch: { after: 1, label: 'Une erreur ?', detail: 'Corrigez-la.' } } },
      { type: 'diagram', id: 'reader-interface', title: 'Interface intégrée', figure: { layout: 'interface', markers: [{ label: 'Zone 1', detail: 'Une explication assez longue pour vérifier que le texte reste lisible sur grand écran.' }, { label: 'Zone 2', detail: 'Une explication assez longue pour vérifier que le texte reste lisible sur grand écran.' }, { label: 'Zone 3', detail: 'Une explication assez longue pour vérifier que le texte reste lisible sur grand écran.' }, { label: 'Zone 4', detail: 'Une explication assez longue pour vérifier que le texte reste lisible sur grand écran.' }, { label: 'Zone 5', detail: 'Une explication assez longue pour vérifier que le texte reste lisible sur grand écran.' }, { label: 'Zone 6', detail: 'Une explication assez longue pour vérifier que le texte reste lisible sur grand écran.' }, { label: 'Zone 7', detail: 'Une explication assez longue pour vérifier que le texte reste lisible sur grand écran.' }] } },
      { type: 'demo', id: 'reader-demo', title: 'Démo intégrée', steps: [
        { kind: 'source', label: 'La note', text: 'Réunion jeudi à 15 h.' },
        { kind: 'user', text: 'Résumez la note.', attachments: ['note-fictive.pdf'] },
        { kind: 'assistant', text: 'Réunion jeudi à 16 h.', marks: [{ quote: '16 h', tone: 'avoid', note: 'Heure fausse.', sourceQuote: '15 h' }] },
        { kind: 'note', text: 'Relancez en citant la note.' },
        { kind: 'new-chat' },
        { kind: 'assistant', text: 'Réunion jeudi à 15 h.', second: true },
      ] },
      { type: 'quiz', id: 'reader-quiz', question: 'Vérifiez votre lecture', options: ['Oui', 'Non'], items: [
        { id: 'reader-quiz-a', text: 'Le responsable est-il connu ?', answer: 0, explanation: 'La note le nomme.' },
        { id: 'reader-quiz-b', text: 'Faut-il inventer une date ?', answer: 1, explanation: 'Une date inconnue reste explicite.' },
      ] },
    );
    lesson.minutes = 10;
    if (index > 0) lesson.hook = `Accroche de la leçon ${index + 1}.`;
    if (index === 0) lesson.exercise.activity = [{ type: 'quiz', id: 'reader-activity', options: ['Utile', 'À éviter'], items: [{ id: 'reader-activity-a', text: 'Résumer la note fournie.', answer: 0, explanation: 'Il travaille sur votre texte.' }] }];
    base.modules[index === 2 ? 1 : 0].lessons.push(lesson);
  }
  const older = structuredClone(base);
  older.schemaVersion = 1;
  older.version = 1;
  older.title += ' — version conservée';
  for (const module of older.modules) for (const lesson of module.lessons) {
    lesson.blocks = lesson.blocks.filter(block => !['image', 'diagram', 'quiz', 'demo'].includes(block.type) && !(block.type === 'note' && ['tip', 'try'].includes(block.tone)));
    delete lesson.minutes; delete lesson.hook; delete lesson.exercise.activity;
    for (const block of lesson.blocks) if (block.type === 'lesson-link') block.courseVersion = 1;
  }
  return [older, base];
}
