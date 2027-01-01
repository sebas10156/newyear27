// Aquí se cambian las preguntas. Si agregas o quitas rondas, las salas ya creadas dejan de abrir.
// tipo: texto | quien | viaje. abre: cómo se descubre lo del otro (sobre | fuego | uvas).
export const VIAJES = ['Al mar', 'A la montaña', 'A otro país', 'Sofá y cobijas'];
export const QUIEN = [
  '¿Quién se duerme primero viendo una película?',
  '¿Quién pide perdón primero?',
  '¿Quién se demora más en salir?',
  '¿Quién se come lo último que queda en la nevera?',
  '¿Quién extraña más rápido?',
  '¿Quién canta peor en el carro?'
];
export const REACCIONES = [['❤️', 'Me encanta'], ['😂', 'Me da risa'], ['🥹', 'Me conmueve'], ['🔥', 'Qué fuego']];
export const RONDAS = [
  { tipo: 'texto', abre: 'sobre', escena: 'corazones', h: 'El recuerdo que se queda', q: '¿Qué momento de los dos guardas de este año?',
    fin: 'Dos corazones más en el árbol.', resumen: 'Nos quedamos con',
    ideas: ['El día que más nos reímos', 'Un viaje juntos', 'Un abrazo en un día difícil'] },
  { tipo: 'quien', abre: 'sobre', escena: 'complices', h: '¿Quién de los dos?', q: 'Seis rápidas, sin pensarlo mucho.' },
  { tipo: 'texto', abre: 'fuego', escena: 'fuego', h: 'Que se queme', q: '¿Qué quieres soltar con el año viejo?',
    fin: 'Ya es ceniza. No pasa a 2027.',
    ideas: ['Preocuparme de más', 'Una pelea tonta', 'Dejar todo para después', 'El celular en la mesa'] },
  { tipo: 'viaje', abre: 'sobre', escena: 'maleta', h: 'La maleta', q: '¿A dónde quieres ir en 2027?', resumen: 'La maleta va' },
  { tipo: 'texto', abre: 'uvas', escena: 'copas', h: 'Mi propósito', q: 'Una cosa que sí vas a hacer en 2027.',
    fin: '¡Salud! Ahora hay testigo.', resumen: 'Propósitos',
    ideas: ['Cuidarme más', 'Aprender algo nuevo', 'Ahorrar para un sueño', 'Descansar sin culpa'] },
  { tipo: 'texto', abre: 'sobre', escena: 'faroles', h: 'Un plan para los dos', q: '¿Qué quieres que hagamos juntos?',
    fin: 'Los faroles ya van subiendo.', resumen: 'Planes juntos',
    ideas: ['Una cita al mes sin celular', 'Cocinar algo nuevo', 'Ver un amanecer', 'Bailar más'] }
];
