// Aquí se cambian las preguntas. Si agregas, quitas o cambias de tipo una ronda, las salas ya creadas dejan de abrir.
// tipo: elige  escoges una opción y adivinas la del otro
//       texto  campo abierto; los dos ven lo que escribió el otro
//       quemar se escribe y se quema; no se guarda ni se envía a nadie
// abre: cómo se descubre lo del otro (sobre | uvas).
export const REACCIONES = [['❤️', 'Me encanta'], ['😂', 'Me da risa'], ['🥹', 'Me conmueve'], ['🔥', 'Qué fuego']];
export const RONDAS = [
  { tipo: 'elige', abre: 'sobre', escena: 'maleta', h: '¿A dónde iríamos este año nuevo?', q: 'Escoge el viaje que más quieres para los dos.',
    opciones: ['A la playa', 'A la montaña', 'A otro país', 'A un pueblito', 'A una cabaña, solos', 'Sofá y cobijas'],
    igual: 'Quieren lo mismo: a empacar.', distinto: 'Salen dos viajes, entonces.', resumen: 'El viaje' },
  { tipo: 'elige', abre: 'sobre', escena: 'corazones', h: '¿Qué mejorarías a nivel personal?', q: 'Lo que más quieres trabajar en ti este año.',
    opciones: ['Hacer deporte', 'Comer mejor', 'Dormir bien', 'Ahorrar', 'Estudiar algo', 'Menos celular', 'Más paciencia', 'Tiempo para mí'],
    igual: 'Van por lo mismo: se hacen barra.', distinto: 'Cada uno con lo suyo, y el otro apoya.', resumen: 'Vamos a mejorar' },
  { tipo: 'elige', abre: 'sobre', escena: 'complices', h: 'La pregunta caliente', q: '¿Cuántas veces a la semana lo haríamos?',
    opciones: ['Una, pero bien hecha', 'Dos o tres', 'Cuatro o cinco', 'Todos los días', 'Más de una al día', 'Hasta que el cuerpo aguante'],
    igual: 'Hay acuerdo. Que conste en acta.', distinto: 'Toca negociar, y hoy mismo.', resumen: 'Veces por semana' },
  { tipo: 'texto', abre: 'uvas', escena: 'copas', h: '¿Cuál es tu propósito para este nuevo año?', q: 'Uno que sí vas a cumplir.',
    fin: '¡Salud! Ahora hay testigo.', resumen: 'Propósitos',
    ideas: ['Cuidarme más', 'Aprender algo nuevo', 'Ahorrar para un sueño', 'Descansar sin culpa'] },
  { tipo: 'texto', abre: 'sobre', escena: 'faroles', h: 'Lo que quieras decir', q: 'Campo abierto: un recuerdo, un deseo, un gracias o una locura.',
    fin: 'Eso también se va para 2027.', resumen: 'Lo que nos dijimos', ideas: [] },
  { tipo: 'quemar', escena: 'fuego', h: '¿Qué vas a quemar de este año?', q: 'Escribe lo que no quieres llevarte a 2027. Solo lo lees tú: no se guarda ni se envía.',
    fin: 'Ya es ceniza. No pasa a 2027.' }
];
