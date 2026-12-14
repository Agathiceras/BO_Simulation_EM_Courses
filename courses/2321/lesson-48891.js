/* Course 2321 · Lesson 48891 · assignment table (BO screenshots 8-9) + quiz settings.
   The task HTML, chat messages and Quiz 1 questions are in lesson-48891.raw.js (generated).
   Prompt Challenge QUIZ questions were not in the HTML capture: copied from screenshots 39-46. */
window.BO_LESSON_DATA = window.BO_LESSON_DATA || {};
window.BO_LESSON_DATA[48891] = {
  id: 48891,
  course: 2321,
  title: '1. Kodland Lab L1 First Launch: introducción al desarrollo web y al vibe coding con IA',
  raw: 'lesson-48891.raw.js',
  rawVar: 'BO_RAW_48891',
  inClass: [
    { n: 1, id: 234969, title: 'Introducción al vibe coding con IA y al objetivo del curso', type: 'UNIVERSAL', theory: true,  project: false, add: false, final: false, max: 10,  date: '3/12/2026' },
    { n: 2, id: 234970, title: 'Quiz: ¿Estás listo para la IA?',                              type: 'QUIZ',      theory: false, project: false, add: false, final: false, max: 6,   date: '3/12/2026',
      /* keys: used only to compute the result screen (XP, % Bien); never shown. Confirmed by the course team 2026-12-12. */
      quiz: { timeLimit: 5, attempts: 3, keys: [1, 2, [0, 1, 2], 2, [3, 0, 1, 2], 2] } },
    { n: 3, id: 234971, title: 'Laboratorio de Creadores con IA',                              type: 'CHAT',      theory: false, project: false, add: false, final: false, max: 20,  date: '3/12/2026' },
    { n: 4, id: 234972, title: 'Fundamentos de AI Engineering',                                type: 'CHAT',      theory: false, project: false, add: false, final: false, max: 20,  date: '3/12/2026' },
    { n: 5, id: 234973, title: 'Práctica de AI Engineering',                                   type: 'CHAT',      theory: false, project: false, add: false, final: false, max: 20,  date: '3/12/2026' },
    { n: 6, id: 234974, title: 'Prompt Challenge QUIZ',                                        type: 'QUIZ',      theory: true,  project: false, add: false, final: false, max: 8,   date: '3/12/2026',
      quiz: {
        timeLimit: 0, attempts: 3,
        /* keys: see Quiz 1. Option order of questions 3 and 4 as shown in screenshots 63-64. */
        keys: [3, [0, 1, 2, 4], [1, 3, 0, 2], [2, 1, 0, 3], 1, [0, 1, 2, 4], 3, ['limitacion']],
        questions: [
          { type: 'single', desc: '"Crea un sitio web bonito"', q: '¿Por qué este prompt se considera poco claro?',
            options: ['La IA no sabe crear sitios web', 'La IA no entiende la palabra «bonito»', 'Los prompts deben escribirse únicamente en inglés', 'El prompt contiene muy poca información'] },
          { type: 'multi', q: '¿Qué suele incluir un buen prompt?',
            options: ['Rol', 'Limitaciones', 'Estilo', 'Palabras al azar', 'Formato del resultado'] },
          { type: 'sort', q: 'Ordena correctamente las etapas de trabajo de un AI Engineer:',
            options: ['Comprobar el resultado', 'Darle una tarea a la IA', 'Mejorar el prompt', 'Añadir limitaciones'] },
          { type: 'connect', q: 'Relaciona cada parte del prompt con su función',
            left: ['Rol', 'Tarea', 'Limitaciones', 'Formato del resultado'],
            options: ['Qué no debe hacer la IA', 'Qué debe hacer la IA', 'Quién debe ser la IA', 'Cómo debe verse la respuesta'] },
          { type: 'single', q: '¿Qué es la descomposición?',
            options: ['Eliminar código', 'Dividir una tarea grande en pasos', 'Un error de la IA', 'Crear un diseño'] },
          { type: 'multi', q: '¿Por qué la IA puede empezar a cometer errores o «alucinar»?',
            options: ['La instrucción es demasiado general', 'El prompt no incluye limitaciones', 'La tarea es demasiado grande', 'La IA está cansada', 'Falta contexto'] },
          { type: 'single', q: '¿Por qué los AI Engineers rara vez le dan a la IA una sola tarea enorme?',
            options: ['La IA no sabe crear proyectos grandes', 'La IA solo puede trabajar con textos cortos', 'La IA no puede crear sitios web y juegos al mismo tiempo', 'Las instrucciones demasiado grandes pueden confundir a la IA'] },
          { type: 'text', q: '¿Cómo se llama la parte del prompt en la que explicamos lo que la IA no debe hacer?' }
        ]
      } },
    { n: 7, id: 234975, title: 'Creamos el juego Runner V1',                                   type: 'CHAT',      theory: false, project: false, add: false, final: false, max: 100, date: '3/12/2026' },
    { n: 8, id: 234976, title: 'Publicación del proyecto en el sitio web del portafolio',      type: 'CHAT',      theory: false, project: false, add: false, final: false, max: 100, date: '3/12/2026' },
    { n: 9, id: 234977, title: '¡Final de la clase!',                                          type: 'UNIVERSAL', theory: true,  project: false, add: false, final: false, max: 10,  date: '3/12/2026' }
  ],
  homework: [],
  guides: []
};
