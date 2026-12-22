export const AUTHOR_STORAGE_KEY = 'viaje_2027_author_name';
export const DARK_MODE_STORAGE_KEY = 'viaje_2027_dark_mode';
export const TRIP_STORAGE_KEY = 'viaje_2027_trip_draft';

export const STOPS = [
  {
    id: 'madrid-start',
    order: 1,
    name: 'Madrid (Inicio)',
    short: 'MAD',
    country: 'España',
    coords: [-3.7038, 40.4168],
    dates: '30 abr – 2 may',
    nights: 2,
    focus: 'Llegada de CDMX (vuelo 30 abr 23:00 → MAD 1 may ~17:00), Gran Vía (Casa del Libro, Primark), opción nocturna y Paseo del Prado.',
    coffee: 'HanSo Café · Hola Coffee Lagasca',
    fitness: 'Revive (sauna finlandesa + fuerza) · Basic-Fit',
    luggage: 'Llegada vespertina directa a check-in el 1 de mayo.'
  },
  {
    id: 'milan',
    order: 2,
    name: 'Milán',
    short: 'MIL',
    country: 'Italia',
    coords: [9.1882, 45.4637],
    dates: '2 – 4 may',
    nights: 2,
    focus: 'Estación Central monumental, Piazza San Sepolcro (1919), Plaza de Loreto (1945) y Navigli.',
    coffee: 'Cafezal Porta Venezia · Orsonero Coffee',
    fitness: "Gold's Gym / Plus1 Fitness · QC Termemilano (sauna en tranvía)",
    luggage: 'Check-in 15:00 / Check-out 11:00.'
  },
  {
    id: 'roma',
    order: 3,
    name: 'Roma',
    short: 'ROM',
    country: 'Italia',
    coords: [12.4942, 41.8905],
    dates: '4 – 7 may',
    nights: 3,
    focus: 'Coliseo, Foro Romano, Museo Storico della Liberazione (Via Tasso), Distrito EUR y Museos Capitolinos.',
    coffee: 'Faro – Caffè Specialty · Luna by Faro',
    fitness: 'Easy Fit Trastevere (pase diario sin certificado médico)',
    luggage: 'Kipoint Roma Termini si el tren llega antes de las 15:00.'
  },
  {
    id: 'napoles',
    order: 4,
    name: 'Nápoles',
    short: 'NAP',
    country: 'Italia',
    coords: [14.2681, 40.8518],
    dates: '7 – 9 may',
    nights: 2,
    focus: 'Spaccanapoli, Museo Arqueológico Nacional (MANN), Piazza del Plebiscito y Vomero.',
    coffee: 'Espresso napolitano tradicional / barras locales',
    fitness: 'Gimnasios con pase diario en centro/Vomero',
    luggage: 'Check-in 15:00 / Check-out 11:00.'
  },
  {
    id: 'pompeya',
    order: 5,
    name: 'Pompeya (Tránsito)',
    short: 'POM',
    country: 'Italia',
    coords: [14.4869, 40.7508],
    dates: '9 may (AM–PM)',
    nights: 0,
    focus: 'Inmersión arqueológica en el Parque Arqueológico de Pompeya (09:00–13:30) rumbo a Sorrento.',
    coffee: 'Parada breve junto a estación Pompei Scavi',
    fitness: 'Caminata intensa (~6–8 km sobre calzada romana)',
    luggage: 'Depósito gratuito oficial en entrada Porta Marina / consigna en estación.'
  },
  {
    id: 'sorrento',
    order: 6,
    name: 'Sorrento',
    short: 'SOR',
    country: 'Italia',
    coords: [14.3758, 40.6263],
    dates: '9 – 11 may',
    nights: 2,
    focus: 'Acantilados, Marina Piccola, Vallone dei Mulini y día completo de recuperación.',
    coffee: 'Terrazas locales del centro histórico',
    fitness: 'Natación y caminata costera hacia Punta del Capo',
    luggage: 'Check-in 15:00 / Check-out 11:00.'
  },
  {
    id: 'oporto',
    order: 7,
    name: 'Oporto',
    short: 'OPO',
    country: 'Portugal',
    coords: [-8.6110, 41.1496],
    dates: '11 – 14 may',
    nights: 3,
    focus: 'Fundación Serralves (Siza Vieira), Casa da Música (Koolhaas), Palácio da Bolsa y Ribeira.',
    coffee: "Senzu Coffee Roasters · C'alma Coffee Room · 7g Roaster",
    fitness: 'Fitness Hut (TrainAway) · El Spa Meliá Porto (sauna finlandesa)',
    luggage: 'Llegada vespertina directa a habitación; check-out 11:00 el 14 may.'
  },
  {
    id: 'vigo',
    order: 8,
    name: 'Vigo (Transbordo)',
    short: 'VGO',
    country: 'España',
    coords: [-8.7226, 42.2328],
    dates: '14 may (escala)',
    nights: 0,
    focus: 'Enlace ferroviario entre Tren Celta (Vigo Guixar) y AVE/Alvia (Vigo Urzáiz).',
    coffee: 'Pausa rápida entre estaciones (45–60 min margen)',
    fitness: 'Caminata de 15 min entre Guixar y Urzáiz (o 5 min en taxi)',
    luggage: 'Equipaje contigo durante el transbordo.'
  },
  {
    id: 'madrid-end',
    order: 9,
    name: 'Madrid (Cierre)',
    short: 'MAD',
    country: 'España',
    coords: [-3.7038, 40.4168],
    dates: '14 – 15 may',
    nights: 1,
    focus: 'Noche colchón junto a Chamartín / Línea 8 antes del vuelo transatlántico del sábado 15 a las 13:00.',
    coffee: 'Desayuno temprano antes de ir a MAD (~09:00)',
    fitness: 'Descanso pre-vuelo intercontinental',
    luggage: 'Traslado a MAD a las 09:00–09:30 (3 h antes del vuelo de las 13:00).'
  }
];

export const LEGS = [
  {
    id: 'leg-1',
    index: 1,
    from: 'madrid-start',
    to: 'milan',
    date: 'Dom 2 may',
    mode: 'flight',
    modeLabel: 'Vuelo directo (MAD → LIN/MXP)',
    transitTime: '2 h 10 min',
    doorToDoor: '5 h – 5 h 30 min',
    cost: '€62 – €109',
    transitMinutes: 130,
    notes: 'Opciones vuelo (Liz): 12:30 PM (~$1,193 MXN, mejor tarifa), 09:55 AM (~$1,770 MXN) o 08:50 AM (~$2,108 MXN). Air Europa / Iberia. Incluye traslado a MAD (35 min), 2 h de seguridad y traslado en Milán.'
  },
  {
    id: 'leg-2',
    index: 2,
    from: 'milan',
    to: 'roma',
    date: 'Mar 4 may',
    mode: 'highspeed',
    modeLabel: 'Tren AV Frecciarossa No Stop',
    transitTime: '2 h 50 min',
    doorToDoor: '3 h 45 min',
    cost: '€30 – €55',
    transitMinutes: 170,
    notes: 'Milano Centrale → Roma Termini directo. Tarifas anticipadas en Italo / Trenitalia.'
  },
  {
    id: 'leg-3',
    index: 3,
    from: 'roma',
    to: 'napoles',
    date: 'Vie 7 may',
    mode: 'highspeed',
    modeLabel: 'Tren AV Frecciarossa / Italo',
    transitTime: '1 h 08 min',
    doorToDoor: '1 h 50 min',
    cost: '€15 – €25',
    transitMinutes: 68,
    notes: 'Roma Termini → Napoli Centrale. Sin controles aeroportuarios.'
  },
  {
    id: 'leg-4',
    index: 4,
    from: 'napoles',
    to: 'pompeya',
    date: 'Dom 9 may',
    mode: 'regional',
    modeLabel: 'Tren Circumvesuviana / Campania Exp.',
    transitTime: '40 min',
    doorToDoor: '1 h 00 min',
    cost: '€3.30 – €8',
    transitMinutes: 40,
    notes: 'Salida desde Porta Nolana / Garibaldi hasta Pompei Scavi (junto a Porta Marina).'
  },
  {
    id: 'leg-5',
    index: 5,
    from: 'pompeya',
    to: 'sorrento',
    date: 'Dom 9 may',
    mode: 'regional',
    modeLabel: 'Tren Circumvesuviana / Campania Exp.',
    transitTime: '30 min',
    doorToDoor: '45 min',
    cost: '€4.60 – €7',
    transitMinutes: 30,
    notes: 'Trayecto costero tras recoger el equipaje en la consigna de Pompeya.'
  },
  {
    id: 'leg-6',
    index: 6,
    from: 'sorrento',
    to: 'roma',
    date: 'Mar 11 may',
    mode: 'highspeed',
    modeLabel: 'Trenes Sorrento → Nápoles → Roma FCO',
    transitTime: '2 h 50 min',
    doorToDoor: '3 h 45 min',
    cost: '€34 – €44',
    transitMinutes: 170,
    notes: 'Circumvesuviana a Nápoles (€4.60, 1 h 10 min) + Frecciarossa/Italo a Roma Termini (€15–€25, 1 h 08 min) + Leonardo Express a FCO (€14, 32 min).'
  },
  {
    id: 'leg-7',
    index: 7,
    from: 'roma',
    to: 'oporto',
    date: 'Mar 11 may',
    mode: 'flight',
    modeLabel: 'Vuelo directo (FCO → OPO)',
    transitTime: '3 h 05 min',
    doorToDoor: '5 h 35 min',
    cost: '€50 – €68',
    transitMinutes: 185,
    notes: 'Vuelo directo diario desde Roma Fiumicino con Wizz Air (€50) o Ryanair (€68). Incluye 2 h de seguridad y -1 h de huso horario al llegar a Oporto.'
  },
  {
    id: 'leg-8',
    index: 8,
    from: 'oporto',
    to: 'vigo',
    date: 'Vie 14 may',
    mode: 'regional',
    modeLabel: 'Tren Celta (Campanhã → Vigo Guixar)',
    transitTime: '2 h 20 min',
    doorToDoor: '3 h 15 min',
    cost: '€15 – €25',
    transitMinutes: 140,
    notes: 'Cruce fronterizo por el Miño (+1 h huso al entrar a España) + 15 min a pie o 5 min en taxi a Vigo Urzáiz.'
  },
  {
    id: 'leg-9',
    index: 9,
    from: 'vigo',
    to: 'madrid-end',
    date: 'Vie 14 may',
    mode: 'highspeed',
    modeLabel: 'Tren AVE / Alvia (Vigo → Chamartín)',
    transitTime: '4 h 30 min',
    doorToDoor: '5 h 15 min',
    cost: '€35 – €65',
    transitMinutes: 270,
    notes: 'Tramo de alta velocidad Galicia–Madrid (desde €35.30 anticipado) llegando directo a Chamartín.'
  }
];

function blk(start, end, category, title, detail) {
  return { start, end, category, title, detail };
}

export const DAYS = [
  {
    id: 'd1', num: 1, date: 'Vie 30 abr', city: 'CDMX → Vuelo nocturno a Madrid', stopId: 'madrid-start', legId: null,
    am: 'Día de cierre en Ciudad de México y revisión final de equipaje/documentos.',
    pm: 'Traslado al AICM (19:30), documentación y despegue a Madrid a las 23:00.',
    transit: 'AICM → MAD (vuelo directo nocturno, salida 23:00).', notes: 'Dormir en el avión (~10.5 h de vuelo, +8 h huso horario).',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en CDMX', 'Última noche completa antes de viajar.'),
      blk('07:30', '09:00', 'meal', 'Desayuno tranquilo en CDMX', 'Hidratación y comida ligera.'),
      blk('09:00', '14:00', 'rest', 'Cierre de pendientes y empaque final', 'Verificar pasaporte, tarjetas, adaptador europeo y reservas.'),
      blk('14:00', '15:30', 'meal', 'Comida previa al viaje', 'Comida balanceada antes de ir al aeropuerto.'),
      blk('15:30', '19:30', 'rest', 'Descanso y ducha antes de salir', 'Reposar antes de la noche en avión.'),
      blk('19:30', '23:00', 'transit', 'Traslado a AICM, seguridad y abordaje', 'Llegar 3 h antes para vuelo internacional de las 23:00.'),
      blk('23:00', '24:00', 'sleep', 'Despegue CDMX → Madrid (23:00)', 'Cena ligera a bordo y preparar antifaz/tapones para dormir.')
    ]
  },
  {
    id: 'd2', num: 2, date: 'Sáb 1 may', city: 'Madrid (Llegada ~17:00)', stopId: 'madrid-start', legId: null,
    am: 'Vuelo nocturno CDMX → MAD (descanso y desayuno a bordo).',
    pm: 'Aterrizaje ~17:00, check-in, Gran Vía (Casa del Libro + Primark), cena y antrito nocturno opcional (Lalo).',
    transit: 'MAD → Centro (35–45 min en taxi o Metro L8).', notes: '1 de mayo festivo: El Escorial y bibliotecas públicas pasan al sábado 15 de mayo (si se ajusta horario o en visita previa).',
    timeline: [
      blk('00:00', '08:00', 'sleep', 'Sueño a bordo (CDMX → MAD)', 'Descanso nocturno durante el cruce atlántico.'),
      blk('08:00', '16:30', 'transit', 'Tramo diurno en vuelo y llegada', 'Desayuno en avión, lectura/películas y descenso a Madrid.'),
      blk('16:30', '18:30', 'transit', 'Aterrizaje MAD (~17:00) y traslado al hotel', 'Migración, equipaje y check-in directo en centro/Gran Vía.'),
      blk('18:30', '20:30', 'activity', 'Gran Vía: Casa del Libro + Primark', 'Compras rápidas (Lalo) y parada literaria (Liz) en horario vespertino.'),
      blk('20:30', '22:00', 'meal', 'Cena en Madrid centro', 'Tapas o cena tranquila para celebrar la llegada.'),
      blk('22:00', '24:00', 'rest', 'Antrito nocturno opcional (Lalo) / Descanso', 'Quien quiera sale de fiesta por Madrid; opción de dormir temprano.')
    ]
  },
  {
    id: 'd3', num: 3, date: 'Dom 2 may', city: 'Madrid → Milán', stopId: 'milan', legId: 'leg-1',
    am: 'Desayuno y traslado a MAD para vuelo directo 12:30 PM (~$1,193 MXN, opción Liz).',
    pm: 'Llegada a Milán (~14:40), check-in, Café y caminata por los canales de Navigli.',
    transit: 'Vuelo 12:30 PM (2 h 10 min) | P2P: 5 h – 5 h 30 min.', notes: 'Opciones Liz: 12:30 PM ($1,193), 9:55 AM ($1,770) o 8:50 AM ($2,108). Con 12:30 PM se duerme mejor tras la noche en Madrid.',
    timeline: [
      blk('00:00', '08:00', 'sleep', 'Sueño nocturno en Madrid', '8 horas de descanso (clave si hubo salida nocturna).'),
      blk('08:00', '09:30', 'meal', 'Desayuno y check-out', 'Café en HanSo / hotel y cierre de maletas.'),
      blk('09:30', '15:00', 'transit', 'Traslado a MAD + Vuelo 12:30 PM → Milán', 'Seguridad en MAD (10:15) y vuelo directo 12:30–14:40.'),
      blk('15:00', '16:30', 'meal', 'Traslado en Milán y comida ligera', 'Llegada al centro/hotel y almuerzo rápido.'),
      blk('16:30', '18:00', 'rest', 'Check-in y descanso post-vuelo', 'Ducha y reposo de 60–90 min.'),
      blk('18:00', '20:00', 'activity', 'Caminata por canales de Navigli', 'Paseo vespertino arquitectónico y ambiente local.'),
      blk('20:00', '21:30', 'meal', 'Cena en Navigli', 'Cena estilo lombardo.'),
      blk('21:30', '23:00', 'rest', 'Regreso y descanso nocturno', 'Paseo de vuelta y preparación del lunes.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Milán', 'Primera noche en Italia.')
    ]
  },
  {
    id: 'd4', num: 4, date: 'Lun 3 may', city: 'Milán', stopId: 'milan', legId: null,
    am: 'Estación Central, Piazza San Sepolcro (1919) y Plaza de Loreto (1945).',
    pm: "Cafezal Porta Venezia + fuerza en Gold's Gym/Plus1 + sauna en QC Termemilano.",
    transit: 'Metro M1/M3 (20 min).', notes: 'Reservar QC Termemilano con antelación.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Milán', 'Descanso completo de 8 h 30 min.'),
      blk('07:30', '08:30', 'meal', 'Desayuno en Milán', 'Desayuno energético antes de caminar.'),
      blk('08:30', '13:00', 'activity', 'Circuito histórico-arquitectónico', 'Estación Central, Piazza San Sepolcro y Plaza de Loreto.'),
      blk('13:00', '14:30', 'meal', 'Comida en Porta Venezia', 'Pausa de almuerzo sentado.'),
      blk('14:30', '16:00', 'rest', 'Café en Cafezal y reposo', 'Tiempo de lectura y descanso de pies.'),
      blk('16:00', '18:00', 'rest', "Gimnasio (Gold's Gym / Plus1)", 'Sesión de fuerza en Milán.'),
      blk('18:00', '20:30', 'rest', 'QC Termemilano (Sauna en tranvía)', 'Circuito termal y relajación profunda.'),
      blk('20:30', '22:00', 'meal', 'Cena post-termas', 'Cena ligera cerca de Porta Romana.'),
      blk('22:00', '23:00', 'rest', 'Empaque ligero para tren a Roma', 'Dejar maleta lista.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Milán', 'Descanso reparador.')
    ]
  },
  {
    id: 'd5', num: 5, date: 'Mar 4 may', city: 'Milán → Roma', stopId: 'roma', legId: 'leg-2',
    am: 'Café en Orsonero Coffee, check-out y Frecciarossa No Stop a Roma.',
    pm: 'Check-in en Roma y caminata: Panteón, Piazza Navona y Largo Argentina.',
    transit: 'Tren AV 2 h 50 min | P2P: 3 h 45 min.', notes: 'Consigna en Kipoint Termini si llegas antes de las 15:00.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Milán', 'Descanso previo al tren a Roma.'),
      blk('07:30', '09:00', 'meal', 'Desayuno y Orsonero Coffee', 'Café de especialidad y check-out.'),
      blk('09:00', '13:00', 'transit', 'Frecciarossa No Stop (MIL → ROM)', 'Tren de alta velocidad directo (2 h 50 min + traslados).'),
      blk('13:00', '14:30', 'meal', 'Comida cerca de Roma Termini / Centro', 'Almuerzo al llegar a Roma.'),
      blk('14:30', '16:30', 'rest', 'Check-in y descanso en hotel', 'Acomodo en habitación y pausa de hidratación.'),
      blk('16:30', '19:30', 'activity', 'Panteón, Piazza Navona y Largo Argentina', 'Caminata arquitectónica al atardecer.'),
      blk('19:30', '21:30', 'meal', 'Cena romana', 'Pasta clásica en centro histórico o Trastevere.'),
      blk('21:30', '23:00', 'rest', 'Regreso tranquilo al hotel', 'Preparar entradas del Coliseo para mañana.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Roma', 'Dormir bien antes del bloque arqueológico.')
    ]
  },
  {
    id: 'd6', num: 6, date: 'Mié 5 may', city: 'Roma', stopId: 'roma', legId: null,
    am: 'Coliseo, Foro Romano, Palatino (08:30) y Museo Storico della Liberazione.',
    pm: 'Café en Faro + fuerza en Easy Fit Trastevere (sin certificado) y cena.',
    transit: 'Metro B + Tranvía 8 (18–20 min).', notes: 'Reservar Coliseo exactamente 30 días antes.',
    timeline: [
      blk('00:00', '07:00', 'sleep', 'Sueño nocturno en Roma', 'Descanso antes de entrada temprana al Coliseo.'),
      blk('07:00', '08:00', 'meal', 'Desayuno temprano', 'Desayuno sólido para caminata intensa.'),
      blk('08:00', '12:30', 'activity', 'Coliseo, Foro Romano y Palatino', 'Visita principal de arqueología clásica.'),
      blk('12:30', '14:00', 'meal', 'Comida cerca de Monti / San Giovanni', 'Pausa para comer y descansar piernas.'),
      blk('14:00', '15:30', 'activity', 'Museo Storico della Liberazione', 'Visita en Via Tasso.'),
      blk('15:30', '17:00', 'rest', 'Café en Faro y descanso', 'Café de especialidad y pausa de media tarde.'),
      blk('17:00', '19:00', 'rest', 'Fuerza en Easy Fit Trastevere', 'Entrenamiento sin certificado médico + ducha.'),
      blk('19:00', '21:00', 'meal', 'Cena en Trastevere', 'Cena relajada tras el entrenamiento.'),
      blk('21:00', '23:00', 'rest', 'Paseo nocturno y descanso', 'Regreso al hotel y reposo.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Roma', 'Recuperación muscular.')
    ]
  },
  {
    id: 'd7', num: 7, date: 'Jue 6 may', city: 'Roma', stopId: 'roma', legId: null,
    am: 'Distrito racionalista EUR (Palazzo della Civiltà Italiana y ejes).',
    pm: 'Museos Capitolinos (hasta 19:30), Ara Pacis y café en Luna by Faro.',
    transit: 'Metro B a EUR Palasport (20 min).', notes: 'Capitolinos abren todos los días.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Roma', '8.5 horas de sueño.'),
      blk('07:30', '08:30', 'meal', 'Desayuno en Roma', 'Desayuno tranquilo.'),
      blk('08:30', '12:30', 'activity', 'Distrito racionalista EUR', 'Metro B a EUR Palasport y recorrido arquitectónico.'),
      blk('12:30', '14:00', 'meal', 'Comida de regreso al centro', 'Almuerzo ligero antes de museos.'),
      blk('14:00', '15:30', 'rest', 'Siesta / descanso de mediodía', 'Pausa para evitar fatiga de museo.'),
      blk('15:30', '19:00', 'activity', 'Museos Capitolinos y Ara Pacis', 'Visita vespertina sin prisas.'),
      blk('19:00', '20:00', 'meal', 'Café en Luna by Faro', 'Pausa de tarde-noche.'),
      blk('20:00', '21:30', 'meal', 'Cena en Roma', 'Última cena en Roma.'),
      blk('21:30', '23:00', 'rest', 'Preparar equipaje para Nápoles', 'Empaque rápido.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Roma', 'Descanso nocturno.')
    ]
  },
  {
    id: 'd8', num: 8, date: 'Vie 7 may', city: 'Roma → Nápoles', stopId: 'napoles', legId: 'leg-3',
    am: 'Mañana ligera (Testaccio / Caracalla), check-out y tren AV a Nápoles.',
    pm: 'Check-in, Spaccanapoli, Capilla Sansevero, Chiaia y pizza napolitana.',
    transit: 'Tren AV 1 h 08 min | P2P: 1 h 50 min.', notes: 'Consigna en hotel si llegas al mediodía.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Roma', 'Descanso completo.'),
      blk('07:30', '08:30', 'meal', 'Desayuno y check-out', 'Dejar maletas listas.'),
      blk('08:30', '11:00', 'activity', 'Mañana ligera: Testaccio / Caracalla', 'Paseo sin sobrecarga.'),
      blk('11:00', '13:00', 'transit', 'Tren AV a Nápoles (1 h 08 min)', 'Roma Termini → Napoli Centrale.'),
      blk('13:00', '14:30', 'meal', 'Comida en Nápoles', 'Primer espresso y almuerzo napolitano.'),
      blk('14:30', '16:30', 'rest', 'Check-in y descanso en hotel', 'Instalación y reposo.'),
      blk('16:30', '19:30', 'activity', 'Spaccanapoli, Sansevero y Chiaia', 'Recorrido por el centro histórico.'),
      blk('19:30', '21:30', 'meal', 'Pizza napolitana auténtica', 'Cena tradicional en centro histórico.'),
      blk('21:30', '23:00', 'rest', 'Regreso y descanso', 'Bajar ritmo nocturno.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Nápoles', 'Primera noche en Campania.')
    ]
  },
  {
    id: 'd9', num: 9, date: 'Sáb 8 may', city: 'Nápoles', stopId: 'napoles', legId: null,
    am: 'Museo Arqueológico Nacional (MANN) y Piazza del Plebiscito.',
    pm: 'Fuerza en gimnasio local (pase diario) y atardecer en Vomero / Sant’Elmo.',
    transit: 'Metro Línea 1 (15–20 min).', notes: 'MANN abre con horario completo en sábado.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Nápoles', 'Descanso reparador.'),
      blk('07:30', '08:30', 'meal', 'Desayuno + espresso napolitano', 'Arranque de mañana.'),
      blk('08:30', '13:00', 'activity', 'MANN y Piazza del Plebiscito', 'Colección arqueológica clave previa a Pompeya.'),
      blk('13:00', '14:30', 'meal', 'Comida en centro / Toledo', 'Almuerzo pausado.'),
      blk('14:30', '16:30', 'rest', 'Descanso de mediodía', 'Pausa en hotel para recargar energía.'),
      blk('16:30', '18:00', 'rest', 'Gimnasio local (pase diario)', 'Sesión de fuerza en centro o Vomero.'),
      blk('18:00', '20:00', 'activity', 'Atardecer en Vomero / Castel Sant’Elmo', 'Vistas panorámicas de la bahía y Vesubio.'),
      blk('20:00', '22:00', 'meal', 'Cena en Vomero o Chiaia', 'Cena tranquila de sábado.'),
      blk('22:00', '23:00', 'rest', 'Empaque para Pompeya y Sorrento', 'Dejar todo listo para salir temprano.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Nápoles', 'Dormir bien antes de Pompeya.')
    ]
  },
  {
    id: 'd10', num: 10, date: 'Dom 9 may', city: 'Nápoles → Pompeya → Sorrento', stopId: 'pompeya', legId: 'leg-4',
    am: 'Tren a Pompeya e inmersión arqueológica total (09:00–13:30).',
    pm: 'Tren a Sorrento, check-in, acantilados y atardecer en Marina Piccola.',
    transit: 'Tren 40 min + 30 min | P2P total: ~1 h 45 min.', notes: 'Guardar maletas en depósito Porta Marina.',
    timeline: [
      blk('00:00', '07:00', 'sleep', 'Sueño nocturno en Nápoles', '7 horas de descanso.'),
      blk('07:00', '08:00', 'meal', 'Desayuno y check-out', 'Llevar agua y calzado cómodo.'),
      blk('08:00', '09:00', 'transit', 'Tren a Pompei Scavi (40 min)', 'Incluye dejar equipaje en depósito Porta Marina.'),
      blk('09:00', '13:30', 'activity', 'Parque Arqueológico de Pompeya', 'Inmersión de 4.5 h (~6–8 km de caminata).'),
      blk('13:30', '14:30', 'meal', 'Comida rápida junto a estación', 'Almuerzo e hidratación tras Pompeya.'),
      blk('14:30', '15:30', 'transit', 'Tren a Sorrento (30 min)', 'Recoger equipaje y trayecto costero.'),
      blk('15:30', '17:30', 'rest', 'Check-in y descanso profundo', 'Ducha y reposo obligatorio tras caminata.'),
      blk('17:30', '19:30', 'activity', 'Acantilados y Marina Piccola', 'Paseo suave al atardecer.'),
      blk('19:30', '21:30', 'meal', 'Cena costera en Sorrento', 'Cena relajada con vista al mar.'),
      blk('21:30', '23:00', 'rest', 'Tiempo libre nocturno', 'Bajar pulsaciones.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Sorrento', 'Descanso sin despertador temprano.')
    ]
  },
  {
    id: 'd11', num: 11, date: 'Lun 10 may', city: 'Sorrento', stopId: 'sorrento', legId: null,
    am: 'Mañana sin prisas: centro histórico, Vallone dei Mulini y miradores.',
    pm: 'Descanso activo: natación, caminata costera a Punta del Capo y cena.',
    transit: 'A pie o bus SITA local (10–20 min).', notes: 'Día colchón para bajar fatiga.',
    timeline: [
      blk('00:00', '08:30', 'sleep', 'Sueño largo en Sorrento', 'Día de recuperación: 9+ horas de descanso.'),
      blk('08:30', '09:30', 'meal', 'Desayuno sin prisas', 'Café en terraza local.'),
      blk('09:30', '12:30', 'activity', 'Centro histórico y Vallone dei Mulini', 'Paseo ligero por miradores.'),
      blk('12:30', '14:30', 'meal', 'Comida mediterránea pausada', 'Sobremesa tranquila.'),
      blk('14:30', '16:30', 'rest', 'Siesta / lectura en hotel', 'Recuperación total del sistema nervioso.'),
      blk('16:30', '19:00', 'rest', 'Natación y caminata a Punta del Capo', 'Descanso activo en la costa.'),
      blk('19:00', '21:00', 'meal', 'Cena temprana en Sorrento', 'Preparar energía para el traslado a Oporto.'),
      blk('21:00', '22:30', 'rest', 'Empaque completo para vuelo FCO → OPO', 'Todo listo antes de dormir.'),
      blk('22:30', '24:00', 'sleep', 'Sueño nocturno en Sorrento', 'Dormir temprano para salida del martes.')
    ]
  },
  {
    id: 'd12', num: 12, date: 'Mar 11 may', city: 'Sorrento → Roma FCO → Oporto', stopId: 'oporto', legId: 'leg-7',
    am: 'Tren Sorrento–Nápoles–Roma Termini + Leonardo Express a FCO para vuelo directo a Oporto.',
    pm: 'Llegada a Oporto, check-in y caminata vespertina por Ribeira y Ponte Luís I.',
    transit: 'Trenes + vuelo 3 h 05 min | P2P: ~7 h 45 min | Est.: €84–€112.', notes: 'Wizz Air €50 / Ryanair €68 directo desde FCO (-1 h huso).',
    timeline: [
      blk('00:00', '06:30', 'sleep', 'Sueño nocturno en Sorrento', 'Descanso previo al día largo de enlace.'),
      blk('06:30', '07:30', 'meal', 'Desayuno y check-out', 'Café rápido y salida a estación.'),
      blk('07:30', '11:30', 'transit', 'Trenes Sorrento → Nápoles → Roma FCO', 'Circumvesuviana + Frecciarossa + Leonardo Express.'),
      blk('11:30', '13:00', 'meal', 'Comida en aeropuerto Fiumicino', 'Almuerzo antes del embarque.'),
      blk('13:00', '17:30', 'transit', 'Vuelo directo FCO → Oporto (3 h 05 min)', 'Incluye seguridad y cambio de huso (-1 h).'),
      blk('17:30', '19:00', 'rest', 'Check-in y descanso en Oporto', 'Llegada directa a habitación y ducha.'),
      blk('19:00', '20:30', 'activity', 'Caminata por Ribeira y Ponte Luís I', 'Primer contacto visual con el Duero.'),
      blk('20:30', '22:00', 'meal', 'Cena en Oporto', 'Cena portuguesa tranquila.'),
      blk('22:00', '23:00', 'rest', 'Desconexión nocturna', 'Reposo tras día de tránsito.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Oporto', 'Primera noche en Portugal.')
    ]
  },
  {
    id: 'd13', num: 13, date: 'Mié 12 may', city: 'Oporto', stopId: 'oporto', legId: null,
    am: 'Fundación Serralves (Siza Vieira) y visita guiada a Casa da Música (Koolhaas).',
    pm: 'Senzu Coffee + fuerza en Fitness Hut + sauna finlandesa en El Spa Meliá.',
    transit: 'Tranvía/bus o Uber (15–25 min).', notes: 'Reservar visita guiada a Casa da Música.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Oporto', '8.5 horas de sueño.'),
      blk('07:30', '08:30', 'meal', 'Desayuno en Oporto', 'Desayuno completo.'),
      blk('08:30', '13:00', 'activity', 'Fundación Serralves y Casa da Música', 'Arquitectura contemporánea (Siza Vieira y Koolhaas).'),
      blk('13:00', '14:30', 'meal', 'Comida en Boavista', 'Almuerzo cerca de Casa da Música.'),
      blk('14:30', '16:00', 'rest', 'Senzu Coffee y pausa', 'Café de especialidad y descanso.'),
      blk('16:00', '18:00', 'rest', 'Fuerza en Fitness Hut (TrainAway)', 'Sesión de entrenamiento.'),
      blk('18:00', '20:00', 'rest', 'Sauna finlandesa en El Spa Meliá', 'Recuperación térmica.'),
      blk('20:00', '22:00', 'meal', 'Cena en Oporto', 'Cena rica en proteína.'),
      blk('22:00', '23:00', 'rest', 'Descanso nocturno', 'Lectura y cierre del día.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Oporto', 'Descanso profundo.')
    ]
  },
  {
    id: 'd14', num: 14, date: 'Jue 13 may', city: 'Oporto', stopId: 'oporto', legId: null,
    am: 'Palácio da Bolsa, Iglesia de São Francisco, São Bento y Catedral de la Sé.',
    pm: "Café en C'alma o 7g Roaster (Gaia) y tarde de lectura en Cedofeita.",
    transit: 'A pie (3–5 km); cruce a Gaia (15 min).', notes: 'Reservar horario fijo en Palácio da Bolsa.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Oporto', 'Descanso completo.'),
      blk('07:30', '08:30', 'meal', 'Desayuno en Oporto', 'Arranque relajado.'),
      blk('08:30', '13:00', 'activity', 'Palácio da Bolsa, São Francisco, São Bento y Sé', 'Circuito histórico a pie por el centro.'),
      blk('13:00', '14:30', 'meal', 'Comida en Ribeira / Gaia', 'Almuerzo junto al río Duero.'),
      blk('14:30', '16:00', 'meal', "Café en C'alma o 7g Roaster", 'Degustación de café de especialidad.'),
      blk('16:00', '19:00', 'rest', 'Tarde de lectura y paseo en Cedofeita', 'Ritmo lento para cerrar Portugal.'),
      blk('19:00', '21:00', 'meal', 'Cena de despedida en Oporto', 'Cena temprana para madrugar el viernes.'),
      blk('21:00', '22:30', 'rest', 'Empaque para Tren Celta + AVE', 'Dejar maleta lista.'),
      blk('22:30', '24:00', 'sleep', 'Sueño nocturno en Oporto', 'Dormir temprano para tren matutino.')
    ]
  },
  {
    id: 'd15', num: 15, date: 'Vie 14 may', city: 'Oporto → Vigo → Madrid', stopId: 'vigo', legId: 'leg-8',
    am: 'Check-out temprano y Tren Celta de Porto Campanhã a Vigo Guixar.',
    pm: 'Transbordo en Vigo a Urzáiz y AVE/Alvia a Madrid Chamartín.',
    transit: 'Celta 2 h 20 min + AVE 4 h 30 min | P2P: ~8 h 30 min.', notes: 'Margen de 45–60 min en Vigo; +1 h huso.',
    timeline: [
      blk('00:00', '06:45', 'sleep', 'Sueño nocturno en Oporto', 'Descanso previo al retorno ferroviario.'),
      blk('06:45', '07:45', 'meal', 'Desayuno y traslado a Campanhã', 'Check-out y llegada con margen a estación.'),
      blk('07:45', '11:15', 'transit', 'Tren Celta (Oporto → Vigo Guixar)', '2 h 20 min de trayecto (+1 h huso al entrar a España).'),
      blk('11:15', '12:30', 'meal', 'Transbordo y comida en Vigo', 'Caminata/taxi a Urzáiz y almuerzo rápido.'),
      blk('12:30', '17:30', 'transit', 'AVE / Alvia (Vigo → Madrid Chamartín)', '4 h 30 min de alta velocidad; tiempo de lectura/reposo en tren.'),
      blk('17:30', '19:30', 'rest', 'Check-in junto a Chamartín y descanso', 'Noche colchón sin desplazamientos largos.'),
      blk('19:30', '21:00', 'meal', 'Cena tranquila en Madrid', 'Cena ligera pre-vuelo.'),
      blk('21:00', '22:30', 'rest', 'Organizar documentos y equipaje final', 'Pasaporte, tarjetas de embarque y descanso.'),
      blk('22:30', '24:00', 'sleep', 'Sueño nocturno en Madrid', 'Última noche antes del regreso a México.')
    ]
  },
  {
    id: 'd16', num: 16, date: 'Sáb 15 may', city: 'Madrid (Salida 13:00)', stopId: 'madrid-end', legId: null,
    am: 'Desayuno temprano, check-out y traslado al Aeropuerto MAD (09:30) para vuelo de las 13:00.',
    pm: 'Vuelo transatlántico Madrid → CDMX (13:00 – ~21:00) y llegada a casa.',
    transit: 'Hotel → MAD (15–30 min en taxi/Metro L8) · Vuelo 13:00.', notes: 'Llegar a MAD a las 10:00 (3 h antes). Nota bibliotecas (El Escorial / Escuela de Minas): requieren medio día libre en Madrid si se adelanta 1 día la llegada.',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Madrid', 'Descanso completo tras el día de trenes.'),
      blk('07:30', '09:00', 'meal', 'Desayuno temprano y check-out', 'Último café en Madrid y cierre final de equipaje.'),
      blk('09:00', '13:00', 'transit', 'Traslado a MAD (09:30), seguridad y embarque', 'Llegar 3 h antes (10:00) para vuelo internacional de las 13:00.'),
      blk('13:00', '21:00', 'transit', 'Vuelo transatlántico Madrid → CDMX (13:00)', 'Hidratación, estiramientos y comidas a bordo.'),
      blk('21:00', '22:30', 'rest', 'Llegada a CDMX y descompresión', 'Traslado a casa y cena ligera.'),
      blk('22:30', '24:00', 'sleep', 'Sueño de recuperación en casa', 'Cierre del circuito Europa 2027.')
    ]
  }
];

export const POIS = [
  { id: 'poi-chamartin', name: 'Madrid Chamartín', coords: [-3.6825, 40.4721] },
  { id: 'poi-granvia', name: 'Gran Vía · Casa del Libro / Primark', coords: [-3.7042, 40.4201] },
  { id: 'poi-milcentrale', name: 'Milano Centrale', coords: [9.2041, 45.4859] },
  { id: 'poi-navigli', name: 'Navigli', coords: [9.1764, 45.4519] },
  { id: 'poi-termini', name: 'Roma Termini', coords: [12.5018, 41.9009] },
  { id: 'poi-coliseo', name: 'Coliseo & Foro Romano', coords: [12.4922, 41.8902] },
  { id: 'poi-eur', name: 'Distrito EUR', coords: [12.4653, 41.8339] },
  { id: 'poi-napcentrale', name: 'Napoli Centrale', coords: [14.2725, 40.8529] },
  { id: 'poi-mann', name: 'Museo MANN', coords: [14.2504, 40.8534] },
  { id: 'poi-pompeya', name: 'Porta Marina · Pompeya', coords: [14.4829, 40.7489] },
  { id: 'poi-sorrento', name: 'Marina Piccola · Sorrento', coords: [14.3755, 40.6295] },
  { id: 'poi-campanha', name: 'Porto Campanhã', coords: [-8.5856, 41.1489] },
  { id: 'poi-serralves', name: 'Fundación Serralves', coords: [-8.6596, 41.1597] },
  { id: 'poi-casamusica', name: 'Casa da Música', coords: [-8.6307, 41.1589] },
  { id: 'poi-vigo', name: 'Vigo Guixar / Urzáiz', coords: [-8.7128, 42.2384] }
];

export const STAY_GROUPS = [
  { key: 'fly-out', label: 'Vuelo', nights: 0, stopId: 'madrid-start', color: '#8E8E93', dayIds: ['d1'] },
  { key: 'mad-1', label: 'MAD · 1n', nights: 1, stopId: 'madrid-start', color: '#FF9500', dayIds: ['d2'] },
  { key: 'mil', label: 'MIL · 2n', nights: 2, stopId: 'milan', color: '#007AFF', dayIds: ['d3', 'd4'] },
  { key: 'rom', label: 'ROM · 3n', nights: 3, stopId: 'roma', color: '#5856D6', dayIds: ['d5', 'd6', 'd7'] },
  { key: 'nap', label: 'NAP · 2n', nights: 2, stopId: 'napoles', color: '#34C759', dayIds: ['d8', 'd9'] },
  { key: 'sor', label: 'SOR · 2n', nights: 2, stopId: 'sorrento', color: '#00C7BE', dayIds: ['d10', 'd11'] },
  { key: 'opo', label: 'OPO · 3n', nights: 3, stopId: 'oporto', color: '#AF52DE', dayIds: ['d12', 'd13', 'd14'] },
  { key: 'mad-2', label: 'MAD · 1n', nights: 1, stopId: 'madrid-end', color: '#FF9500', dayIds: ['d15'] },
  { key: 'fly-back', label: 'Regreso', nights: 0, stopId: 'madrid-end', color: '#8E8E93', dayIds: ['d16'] }
];

export const ROUTE_STRIP_ITEMS = [
  { id: 'madrid-start', label: 'MAD (2n)', arrow: 'plane' },
  { id: 'milan', label: 'MIL (2n)', arrow: 'arrow' },
  { id: 'roma', label: 'ROM (3n)', arrow: 'arrow' },
  { id: 'napoles', label: 'NAP (2n)', arrow: 'arrow' },
  { id: 'pompeya', label: 'POM', arrow: 'arrow' },
  { id: 'sorrento', label: 'SOR (2n)', arrow: 'arrow' },
  { id: 'roma', label: 'ROM FCO', arrow: 'plane' },
  { id: 'oporto', label: 'OPO (3n)', arrow: 'arrow' },
  { id: 'vigo', label: 'VGO', arrow: 'arrow' },
  { id: 'madrid-end', label: 'MAD (1n)', arrow: '' }
];

export const SCHED_CATEGORIES = {
  sleep: { label: 'Dormir', icon: 'sleep', bar: 'bg-[#4B46C6]', badge: 'bg-[#4B46C6]/[0.12] text-[#4B46C6] dark:text-[#A5B4FC] border-[#4B46C6]/25' },
  meal: { label: 'Comer', icon: 'meal', bar: 'bg-[#A34D00]', badge: 'bg-[#A34D00]/[0.12] text-[#A34D00] dark:text-[#FDBA74] border-[#A34D00]/25' },
  rest: { label: 'Descanso', icon: 'rest', bar: 'bg-[#1A7F37]', badge: 'bg-[#1A7F37]/[0.12] text-[#1A7F37] dark:text-[#4ADE80] border-[#1A7F37]/25' },
  transit: { label: 'Traslado', icon: 'transit', bar: 'bg-[#0062CC]', badge: 'bg-[#0062CC]/[0.12] text-[#0062CC] dark:text-[#5CACFF] border-[#0062CC]/25' },
  activity: { label: 'Actividad', icon: 'activity', bar: 'bg-[#7E3AF2]', badge: 'bg-[#7E3AF2]/[0.12] text-[#7E3AF2] dark:text-[#C4B5FD] border-[#7E3AF2]/25' }
};

export const ICON_PATHS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sleep: '<path d="M2 12h20M2 17v-5a2 2 0 0 1 2-2h4v2h8a2 2 0 0 1 2 2v3M6 10V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3"/>',
  meal: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  rest: '<path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  transit: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 17l-2 4M16 17l2 4M8.5 14h.01M15.5 14h.01"/>',
  activity: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>',
  cube3d: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  keyboard: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  train: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 17l-2 4M16 17l2 4M8.5 14h.01M15.5 14h.01"/>',
  arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  comment: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  rotateCcw: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  mapPin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  dollar: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>'
};

export const EUROPEAN_CITY_PRESETS = [
  { name: 'Florencia', short: 'FLR', country: 'Italia', coords: [11.2558, 43.7696] },
  { name: 'Venecia', short: 'VCE', country: 'Italia', coords: [12.3155, 45.4408] },
  { name: 'Bolonia', short: 'BLQ', country: 'Italia', coords: [11.3426, 44.4949] },
  { name: 'Turín', short: 'TRN', country: 'Italia', coords: [7.6869, 45.0703] },
  { name: 'Verona', short: 'VRN', country: 'Italia', coords: [10.9916, 45.4384] },
  { name: 'Amalfi', short: 'AMA', country: 'Italia', coords: [14.6029, 40.6340] },
  { name: 'Capri', short: 'CAP', country: 'Italia', coords: [14.2427, 40.5507] },
  { name: 'Palermo', short: 'PMO', country: 'Italia', coords: [13.3615, 38.1157] },
  { name: 'Lisboa', short: 'LIS', country: 'Portugal', coords: [-9.1393, 38.7223] },
  { name: 'Coímbra', short: 'CBP', country: 'Portugal', coords: [-8.4103, 40.2033] },
  { name: 'Sintra', short: 'SIN', country: 'Portugal', coords: [-9.3817, 38.8029] },
  { name: 'Barcelona', short: 'BCN', country: 'España', coords: [2.1734, 41.3851] },
  { name: 'Sevilla', short: 'SVQ', country: 'España', coords: [-5.9845, 37.3891] },
  { name: 'Valencia', short: 'VLC', country: 'España', coords: [-0.3763, 39.4699] },
  { name: 'Bilbao', short: 'BIO', country: 'España', coords: [-2.9350, 43.2630] },
  { name: 'San Sebastián', short: 'EAS', country: 'España', coords: [-1.9812, 43.3183] },
  { name: 'París', short: 'PAR', country: 'Francia', coords: [2.3522, 48.8566] },
  { name: 'Lyon', short: 'LYS', country: 'Francia', coords: [4.8357, 45.7640] },
  { name: 'Niza', short: 'NCE', country: 'Francia', coords: [7.2620, 43.7102] },
  { name: 'Zúrich', short: 'ZRH', country: 'Suiza', coords: [8.5417, 47.3769] },
  { name: 'Ámsterdam', short: 'AMS', country: 'Países Bajos', coords: [4.9041, 52.3676] },
  { name: 'Múnich', short: 'MUC', country: 'Alemania', coords: [11.5820, 48.1351] },
  { name: 'Viena', short: 'VIE', country: 'Austria', coords: [16.3738, 48.2082] },
  { name: 'Praga', short: 'PRG', country: 'Chequia', coords: [14.4378, 50.0755] }
];

export function createDefaultTripData() {
  return {
    meta: {
      title: 'Circuito Histórico-Arquitectónico: Italia, Oporto y Madrid',
      datesLabel: '30 abr – 15 may 2027',
      flightsLabel: 'Ida 23:00 · Reg. 13:00'
    },
    stops: structuredClone(STOPS),
    legs: structuredClone(LEGS),
    days: structuredClone(DAYS),
    pois: structuredClone(POIS)
  };
}

export const stopById = Object.fromEntries(STOPS.map(s => [s.id, s]));
export const dayById = Object.fromEntries(DAYS.map(d => [d.id, d]));
export const legById = Object.fromEntries(LEGS.map(l => [l.id, l]));
