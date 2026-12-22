/* Courses shown in the Courses list, ordered by id from highest to lowest as in the BO. Add one entry per course folder (courses/<id>/course.js).
   Internal name and change date come from the Courses-list screenshots ("Imagenes 2321/1.png" and "Simulador BO\image\1.png, 2.png", 2026-12-19).
   Courses that are not in those screenshots keep both columns empty. */
window.BO_COURSES = [
  /* Pixel Art (English: ENG 2350, USA 2351, APAC 2326): not in the Courses-list screenshots */
  { id: 2351, title: '[2351]🦹‍♀️ Pixel Art[2026][8-17][60 min][5 L][EN][in progress]', branch: 'USA', internalName: '', active: true, lessons: 5, changeDate: '',
    language: 'en', year: 2026, global: false, folder: 'courses/2351/' },
  { id: 2350, title: '[2350]🦹‍♀️ Pixel Art[2026][8-17][60 min][5 L][EN][in progress]', branch: 'ENG', internalName: '', active: true, lessons: 5, changeDate: '',
    language: 'en', year: 2026, global: false, folder: 'courses/2350/' },
  /* Sound Design (English: ENG 2343, USA 2344, APAC 2325) */
  { id: 2344, title: '[2344]🎶 Sound Design[2026][8-17][60 min][5 L][test][in progress]', branch: 'test', internalName: 'Sound Design Minor PL', active: true, lessons: 5, changeDate: '05:10 17.12.2026',
    language: 'en', year: 2026, global: false, folder: 'courses/2344/' },
  { id: 2343, title: '[2343]🎶 Sound Design[2026][8-17][60 min][5 L][test][in progress]', branch: 'test', internalName: 'Sound Design Minor PL', active: true, lessons: 5, changeDate: '05:10 17.12.2026',
    language: 'en', year: 2026, global: false, folder: 'courses/2343/' },
  /* Vibe Coding (2323 is not in the screenshots) */
  { id: 2331, title: '[2331]✳️ Vibe Coding[2026][8-17][60 min][5 L][Poland][actual]', branch: 'Poland', internalName: 'Vibe Coding Minor PL', active: true, lessons: 5, changeDate: '06:06 10.12.2026',
    language: 'pl', year: 2026, global: false, folder: 'courses/2331/' },
  { id: 2330, title: '[2330]✳️ Vibe Coding[2026][8-17][60 min][5 L][Italy][actual]', branch: 'Italy', internalName: 'Vibe Coding Minor PL', active: true, lessons: 5, changeDate: '06:05 10.12.2026',
    language: 'it', year: 2026, global: false, folder: 'courses/2330/' },
  { id: 2329, title: '[2329]✳️ Vibe Coding[2026][8-17][60 min][5 L][test][in progress]', branch: 'test', internalName: 'Vibe Coding Minor PL', active: true, lessons: 5, changeDate: '15:00 11.12.2026',
    language: 'en', year: 2026, global: false, folder: 'courses/2329/' },
  { id: 2328, title: '[2328]✳️ Vibe Coding[2026][8-17][60 min][5 L][test][in progress]', branch: 'test', internalName: 'Vibe Coding Minor PL', active: true, lessons: 5, changeDate: '15:00 11.12.2026',
    language: 'en', year: 2026, global: false, folder: 'courses/2328/' },
  { id: 2326, title: '[2326]🦹‍♀️ Pixel Art[2026][8-17][60 min][5 L][EN][in progress]', branch: 'APAC', internalName: '', active: true, lessons: 5, changeDate: '',
    language: 'en', year: 2026, global: false, folder: 'courses/2326/' },
  { id: 2325, title: '[2325]🎶 Sound Design[2026][8-17][60 min][5 L][test][in progress]', branch: 'test', internalName: 'Sound Design Minor PL', active: true, lessons: 5, changeDate: '15:04 11.12.2026',
    language: 'en', year: 2026, global: false, folder: 'courses/2325/' },
  { id: 2323, title: '[2323]✳️ Vibe Coding[2026][8-17][60 min][5 L][test][in progress]', branch: 'test', internalName: '', active: true, lessons: 5, changeDate: '',
    language: 'en', year: 2026, global: false, folder: 'courses/2323/' },
  { id: 2321, title: '[2321]Kodland Game Studio Camp[2026][10-14][50 min][9 L][LatAm][actual]', branch: 'LatAm', internalName: 'Kodland Game Studio Camp', active: true, lessons: 9, changeDate: '03:13 18.12.2026',
    language: 'es', year: 2026, global: false, folder: 'courses/2321/' },
  { id: 2238, title: '[2238]Code & Game lvl 1[2026][8-9][60 min][40 L][LatAm][actual]', branch: 'LatAm', internalName: 'Code & Game lvl 1', active: true, lessons: 40, changeDate: '03:54 10.11.2026',
    language: 'es', year: 2026, global: false, folder: 'courses/2238/' },
  { id: 2237, title: '[2237]Code & Game lvl 2[2026][10-12][90 min][40 L][LatAm][actual]', branch: 'LatAm', internalName: 'Code & Game lvl 2', active: true, lessons: 40, changeDate: '03:56 10.11.2026',
    language: 'es', year: 2026, global: false, folder: 'courses/2237/' },
  { id: 2236, title: '[2236]Code & Game lvl 3[2026][13-17][90 min][40 L][LatAm][actual]', branch: 'LatAm', internalName: 'Code & Game lvl 3', active: true, lessons: 40, changeDate: '03:56 10.11.2026',
    language: 'es', year: 2026, global: false, folder: 'courses/2236/' },
  /* 3D Modelling: not in the screenshots */
  { id: 2216, title: '[2216]3D Modelling[2026][13-17][90 min][40 L][LatAm][actual]', branch: 'LatAm', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'es', year: 2026, global: false, folder: 'courses/2216/' },
  /* Digital Creativity: 2199 is in the screenshot; 2208, 2202 and 2200 are not */
  { id: 2208, title: '[2208]Creatividad Digital lvl 2[2026][10-12][60 min][40 L][LatAm][actual]', branch: 'LatAm', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'es', year: 2026, global: false, folder: 'courses/2208/' },
  { id: 2203, title: '[2203]3D modeling[2026][13-17][90 min][40 L][Brazil][in progress]', branch: 'Brazil', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'pt', year: 2026, global: false, folder: 'courses/2203/' },
  { id: 2202, title: '[2202]Criatividade Digital Nível 2[2026][10-12][60 min][40 L][Brazil][in progress]', branch: 'Brazil', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'pt', year: 2026, global: false, folder: 'courses/2202/' },
  { id: 2200, title: '[2200]Criatividade Digital Nível 1[2026][8-9][60 min][40 L][Brazil][in progress]', branch: 'Brazil', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'pt', year: 2026, global: false, folder: 'courses/2200/' },
  { id: 2199, title: '[2199]Creatividad Digital lvl 1[2026][8-9][60 min][40 L][LatAm][in progress]', branch: 'LatAm', internalName: 'Digital Creativity lvl 1 new EM', active: true, lessons: 40, changeDate: '05:36 18.11.2026',
    language: 'es', year: 2026, global: false, folder: 'courses/2199/' },
  /* Code & Game (Brazil): not in the screenshots */
  { id: 2198, title: '[2198]Code & Game lvl 3[2026][13-17][90 min][40 L][Brazil][actual]', branch: 'Brazil', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'pt', year: 2026, global: false, folder: 'courses/2198/' },
  { id: 2197, title: '[2197]Code & Game lvl 2[2026][10-12][90 min][40 L][Brazil][actual]', branch: 'Brazil', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'pt', year: 2026, global: false, folder: 'courses/2197/' },
  { id: 2196, title: '[2196]Code & Game lvl 1[2026][8-9][60 min][40 L][Brazil][actual]', branch: 'Brazil', internalName: '', active: true, lessons: 40, changeDate: '',
    language: 'pt', year: 2026, global: false, folder: 'courses/2196/' }
];
