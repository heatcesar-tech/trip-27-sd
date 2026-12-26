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
    dates: '1 – 2 may',
    nights: 1,
    hotelPerNight: 238,
    hotel: 'The Hat Madrid · C. Imperial, 9 · 2★ boutique (4.3/5) · Desayuno y Wi-Fi gratis, terraza azotea',
    focus: 'Llegada de CDMX (Iberia IB304 11:20→05:45+1 o IB308 19:05→13:40+1), check-in, paseo por Plaza Mayor, Puerta del Sol y Gran Vía.',
    coffee: 'HanSo Café · Hola Coffee Lagasca',
    fitness: 'Revive (sauna finlandesa + fuerza) · Basic-Fit',
    luggage: 'Llegada directa a check-in el 1 de mayo (tasas municipales no incluidas).'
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
    hotelPerNight: 260,
    hotel: 'Hotel Auriga Milano · Via G.B. Pirelli, 7 · 4★ (4.1/5) · Desayuno gratis, frente a Milano Centrale (2 hab × €130)',
    focus: 'Galería Vittorio Emanuele II, Duomo, Brera, Estación Central, Piazza San Sepolcro, Plaza de Loreto y Navigli.',
    coffee: 'Cafezal Porta Venezia · Orsonero Coffee',
    fitness: "Gold's Gym / Plus1 Fitness · QC Termemilano (sauna en tranvía)",
    luggage: 'Confirmar capacidad para 5 adultos (catálogo Google Hotels cotizó ref. 2 adultos por hab.). Check-in 15:00 / Check-out 11:00.'
  },
  {
    id: 'roma',
    order: 3,
    name: 'Roma',
    short: 'ROM',
    country: 'Italia',
    coords: [12.4942, 41.8905],
    dates: '4 – 8 may',
    nights: 4,
    hotelPerNight: 209.5,
    hotel: 'B&b Vatican Inside · Via Gregorio VII, 324 · B&B (4.9/5, 227 reseñas) · Recepción 24 h, zona Vaticano',
    focus: 'Trastevere, Museos Vaticanos / San Pedro, Coliseo, Foro Romano, Palatino, Trevi, Panteón, Piazza Navona, Distrito EUR y Museos Capitolinos.',
    coffee: 'Faro – Caffè Specialty · Luna by Faro',
    fitness: 'Easy Fit Trastevere (pase diario sin certificado médico)',
    luggage: 'Kipoint Roma Termini si el tren llega antes del check-in. Tasas municipales no incluidas.'
  },
  {
    id: 'napoles',
    order: 4,
    name: 'Nápoles (Base Campania)',
    short: 'NAP',
    country: 'Italia',
    coords: [14.2681, 40.8518],
    dates: '8 – 11 may',
    nights: 3,
    hotelPerNight: 133.33,
    hotel: 'Lumacors House · Via Nazionale, 33 · 3★ (4.7/5, 9 reseñas) · Cerca de Napoli Centrale / Circumvesuviana',
    focus: 'Base para Spaccanapoli, pizza napolitana, MANN, excursión a Pompeya y visita a Sorrento.',
    coffee: 'Espresso napolitano tradicional / barras locales',
    fitness: 'Gimnasios con pase diario en centro/Vomero',
    luggage: 'Nota: solo 9 reseñas (alternativa consolidada: Gaisa Naples B&B, 4.9/5 con 92 reseñas, €562/3n).'
  },
  {
    id: 'pompeya',
    order: 5,
    name: 'Pompeya (Excursión)',
    short: 'POM',
    country: 'Italia',
    coords: [14.4869, 40.7508],
    dates: '9 may (excursión)',
    nights: 0,
    hotelPerNight: 0,
    focus: 'Excursión arqueológica desde base Nápoles al Parque Arqueológico de Pompeya (09:00–13:30).',
    coffee: 'Parada breve junto a estación Pompei Scavi',
    fitness: 'Caminata intensa (~6–8 km sobre calzada romana)',
    luggage: 'Sin equipaje pesado (las maletas quedan en Lumacors House, Nápoles).'
  },
  {
    id: 'sorrento',
    order: 6,
    name: 'Sorrento (Visita)',
    short: 'SOR',
    country: 'Italia',
    coords: [14.3758, 40.6263],
    dates: '10 may (visita)',
    nights: 0,
    hotelPerNight: 0,
    focus: 'Visita costera desde base Nápoles: acantilados, Marina Piccola, Vallone dei Mulini y Punta del Capo.',
    coffee: 'Terrazas locales del centro histórico',
    fitness: 'Natación y caminata costera hacia Punta del Capo',
    luggage: 'Regreso a dormir en Nápoles (o en Roma la noche del 10 may si eligen Wizz Air FCO→OPO 06:20).'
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
    hotelPerNight: 140,
    hotel: 'Koolhouse Porto · Av. da Boavista 911 · 4★ (4.4/5, 219 reseñas) · Jardín amurallado, check-in 15:00–23:00',
    focus: 'Librería Lello, Clérigos, Ribeira, Ponte Luís I, bodegas Vila Nova de Gaia, Fundación Serralves y Casa da Música.',
    coffee: "Senzu Coffee Roasters · C'alma Coffee Room · 7g Roaster",
    fitness: 'Fitness Hut (TrainAway) · El Spa Meliá Porto (sauna finlandesa)',
    luggage: 'Check-in 15:00–23:00 / Check-out 11:00 el 14 may. Tasas municipales no incluidas.'
  },
  {
    id: 'madrid-end',
    order: 8,
    name: 'Madrid (Cierre)',
    short: 'MAD',
    country: 'España',
    coords: [-3.7038, 40.4168],
    dates: '14 – 15 may',
    nights: 1,
    hotelPerNight: 238,
    hotel: 'The Hat Madrid · C. Imperial, 9 · 2★ boutique (4.3/5) · Desayuno y Wi-Fi gratis (opción 2n: €476)',
    focus: 'Parque del Retiro, Museo del Prado, cena de despedida y vuelo regreso Iberia el 15 may (IB304/IB308).',
    coffee: 'Desayuno incluido en el hotel antes de ir a MAD',
    fitness: 'Descanso pre-vuelo intercontinental',
    luggage: 'Traslado al aeropuerto MAD 3 h antes del vuelo de regreso.'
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
    modeLabel: 'Vuelo directo (MAD → MXP)',
    transitTime: '2 h 15 min',
    doorToDoor: '5 h – 5 h 30 min',
    costMin: 400,
    costMax: 550,
    cost: '€400 – €550',
    transitMinutes: 135,
    notes: 'Grupo 5 adultos (€80–€110 pp). Wizz Air Malta W46452 (09:55→12:10, €400) o W46460 (13:00→15:15, €550). Alt.: Ryanair FR2753 (€550) o Iberia IB673 Full 10 kg (€808).'
  },
  {
    id: 'leg-2',
    index: 2,
    from: 'milan',
    to: 'roma',
    date: 'Mar 4 may',
    mode: 'highspeed',
    modeLabel: 'Tren AV Frecciarossa directo',
    transitTime: '2 h 50 min',
    doorToDoor: '3 h 45 min',
    costMin: 149.5,
    costMax: 225,
    cost: '€149.50 – €225',
    transitMinutes: 170,
    notes: 'Grupo 5 adultos (€29.90–€45 pp). Milano Centrale → Roma Termini (~2h50–3h15). Incluye equipaje 10 kg + mochila.'
  },
  {
    id: 'leg-3',
    index: 3,
    from: 'roma',
    to: 'napoles',
    date: 'Sáb 8 may',
    mode: 'highspeed',
    modeLabel: 'Tren AV Frecciarossa directo',
    transitTime: '1 h 08 min',
    doorToDoor: '1 h 50 min',
    costMin: 74.5,
    costMax: 125,
    cost: '€74.50 – €125',
    transitMinutes: 68,
    notes: 'Grupo 5 adultos (€14.90–€25 pp). Roma Termini → Napoli Centrale (~1h08–1h15). Alta velocidad directo.'
  },
  {
    id: 'leg-4',
    index: 4,
    from: 'napoles',
    to: 'pompeya',
    date: 'Dom 9 may',
    mode: 'regional',
    modeLabel: 'Tren Circumvesuviana (excursión)',
    transitTime: '40 min',
    doorToDoor: '1 h 00 min',
    costMin: 16.5,
    costMax: 40,
    cost: '€16.50 – €40',
    transitMinutes: 40,
    notes: 'Grupo 5 adultos (€3.30–€8 pp, solo ida). Excursión desde base Nápoles (Porta Nolana / Garibaldi → Pompei Scavi).'
  },
  {
    id: 'leg-5',
    index: 5,
    from: 'pompeya',
    to: 'sorrento',
    date: 'Lun 10 may',
    mode: 'regional',
    modeLabel: 'Tren Circumvesuviana (visita)',
    transitTime: '30 min',
    doorToDoor: '45 min',
    costMin: 23,
    costMax: 35,
    cost: '€23 – €35',
    transitMinutes: 30,
    notes: 'Grupo 5 adultos (€4.60–€7 pp). Enlace costero Pompeya–Sorrento; regreso a base Lumacors House (Nápoles).'
  },
  {
    id: 'leg-6',
    index: 6,
    from: 'napoles',
    to: 'roma',
    date: 'Mar 11 may',
    mode: 'highspeed',
    modeLabel: 'Frecciarossa + Leonardo Express (FCO)',
    transitTime: '1 h 45 min',
    doorToDoor: '2 h 40 min',
    costMin: 144.5,
    costMax: 195,
    cost: '€144.50 – €195',
    transitMinutes: 105,
    notes: 'Grupo 5 adultos. Frecciarossa Napoli Centrale → Roma Termini (€74.50–€125, ~1h08) + Leonardo Express → Fiumicino FCO (€70 fijo, €14 pp, 32 min).'
  },
  {
    id: 'leg-7',
    index: 7,
    from: 'roma',
    to: 'oporto',
    date: 'Mar 11 may',
    mode: 'flight',
    modeLabel: 'Vuelo directo (FCO → OPO)',
    transitTime: '3 h 00 min',
    doorToDoor: '5 h 30 min',
    costMin: 230,
    costMax: 447,
    cost: '€230 – €447',
    transitMinutes: 180,
    notes: 'Grupo 5 adultos (€46–€89.40 pp). Wizz Air W46295 (06:20→08:25, €230; requiere dormir en Roma noche 10 may) o Ryanair FR1814 (11:15→13:15, €447; cómodo desde Nápoles).'
  },
  {
    id: 'leg-8',
    index: 8,
    from: 'oporto',
    to: 'madrid-end',
    date: 'Vie 14 may',
    mode: 'flight',
    modeLabel: 'Vuelo directo (OPO → MAD)',
    transitTime: '1 h 20 min',
    doorToDoor: '3 h 50 min',
    costMin: 159,
    costMax: 204,
    cost: '€159 – €204',
    transitMinutes: 80,
    notes: 'Grupo 5 adultos (€31.80–€40.80 pp). Iberia IB550 (20:40→23:00, €159) o Air Europa UX1146 (11:35→13:45, €204). Reemplaza tren Celta + AVE vía Vigo (€225–€375 grupo, ~7–8h30).'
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
    id: 'd8', num: 8, date: 'Vie 7 may', city: 'Roma (4ª noche · Vaticano / Trevi)', stopId: 'roma', legId: null,
    am: 'Museos Vaticanos, Basílica de San Pedro y zona Vaticano (cerca de B&b Vatican Inside).',
    pm: 'Fontana di Trevi, Panteón, Piazza Navona y cena de despedida en Trastevere.',
    transit: 'Metro A / a pie (15–20 min).', notes: '4ª noche en B&b Vatican Inside (€838 total grupo, €168 pp por 4 noches).',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Roma', 'Descanso completo en B&b Vatican Inside.'),
      blk('07:30', '08:30', 'meal', 'Desayuno', 'Inicio temprano para aprovechar el Vaticano.'),
      blk('08:30', '13:00', 'activity', 'Museos Vaticanos y San Pedro', 'Capilla Sixtina y Basílica.'),
      blk('13:00', '14:30', 'meal', 'Comida zona Prati / Vaticano', 'Almuerzo tranquilo.'),
      blk('14:30', '16:00', 'rest', 'Descanso en B&b Vatican Inside', 'Pausa de hidratación.'),
      blk('16:00', '19:30', 'activity', 'Trevi, Panteón y Piazza Navona', 'Recorrido clásico al atardecer.'),
      blk('19:30', '21:30', 'meal', 'Cena de cierre en Roma / Trastevere', 'Última cena en Roma.'),
      blk('21:30', '23:00', 'rest', 'Empaque para tren a Nápoles', 'Dejar maletas listas.'),
      blk('23:00', '24:00', 'sleep', 'Sueño nocturno en Roma', 'Última noche en Roma.')
    ]
  },
  {
    id: 'd9', num: 9, date: 'Sáb 8 may', city: 'Roma → Nápoles', stopId: 'napoles', legId: 'leg-3',
    am: 'Check-out de B&b Vatican Inside y tren AV Frecciarossa a Nápoles.',
    pm: 'Check-in en Lumacors House, Spaccanapoli, MANN / Piazza del Plebiscito y pizza napolitana.',
    transit: 'Tren AV 1 h 08 min | P2P: 1 h 50 min.', notes: 'Base 3 noches en Lumacors House (Via Nazionale, 33 — €400 grupo).',
    timeline: [
      blk('00:00', '07:30', 'sleep', 'Sueño nocturno en Roma', 'Descanso reparador.'),
      blk('07:30', '08:30', 'meal', 'Desayuno y check-out', 'Salida hacia Roma Termini.'),
      blk('08:30', '10:30', 'transit', 'Frecciarossa Roma Termini → Napoli Centrale', '1 h 08 min directo (€74.50–€125 grupo).'),
      blk('10:30', '12:00', 'rest', 'Check-in / consigna en Lumacors House', 'A pocos pasos de Napoli Centrale.'),
      blk('12:00', '13:30', 'meal', 'Espresso y comida napolitana', 'Primer almuerzo en Campania.'),
      blk('13:30', '16:30', 'activity', 'Spaccanapoli y MANN', 'Centro histórico y Museo Arqueológico.'),
      blk('16:30', '18:00', 'rest', 'Descanso de media tarde', 'Pausa en hotel.'),
      blk('18:00', '20:00', 'activity', 'Piazza del Plebiscito y Vomero', 'Vistas de la bahía al atardecer.'),
      blk('20:00', '22:00', 'meal', 'Pizza napolitana auténtica', 'Cena tradicional en Nápoles.'),
      blk('22:00', '24:00', 'sleep', 'Sueño nocturno en Nápoles', 'Primera noche en Lumacors House.')
    ]
  },
  {
    id: 'd10', num: 10, date: 'Dom 9 may', city: 'Nápoles → Pompeya (excursión)', stopId: 'pompeya', legId: 'leg-4',
    am: 'Tren Circumvesuviana desde Nápoles e inmersión arqueológica en Pompeya (09:00–13:30).',
    pm: 'Comida junto a Pompei Scavi y regreso a base Lumacors House en Nápoles.',
    transit: 'Tren 40 min ida (+40 min regreso) | Circumvesuviana.', notes: 'Maletas quedan seguras en el hotel de Nápoles.',
    timeline: [
      blk('00:00', '07:00', 'sleep', 'Sueño nocturno en Nápoles', '7 horas de descanso.'),
      blk('07:00', '08:00', 'meal', 'Desayuno en Nápoles', 'Llevar agua y calzado cómodo.'),
      blk('08:00', '09:00', 'transit', 'Circumvesuviana a Pompei Scavi (40 min)', 'Salida desde Napoli Garibaldi.'),
      blk('09:00', '13:30', 'activity', 'Parque Arqueológico de Pompeya', 'Inmersión de 4.5 h (~6–8 km de caminata).'),
      blk('13:30', '14:30', 'meal', 'Comida junto a la estación', 'Almuerzo e hidratación tras Pompeya.'),
      blk('14:30', '15:30', 'transit', 'Regreso a Nápoles (40 min)', 'Vuelta a Lumacors House.'),
      blk('15:30', '18:00', 'rest', 'Ducha y descanso profundo', 'Recuperación tras caminata.'),
      blk('18:00', '20:00', 'activity', 'Paseo tranquilo por Chiaia / Lungomare', 'Brisa de la bahía.'),
      blk('20:00', '22:00', 'meal', 'Cena en Nápoles', 'Cena relajada.'),
      blk('22:00', '24:00', 'sleep', 'Sueño nocturno en Nápoles', 'Segunda noche en Lumacors House.')
    ]
  },
  {
    id: 'd11', num: 11, date: 'Lun 10 may', city: 'Sorrento (visita desde Nápoles)', stopId: 'sorrento', legId: 'leg-5',
    am: 'Visita costera a Sorrento: centro histórico, Vallone dei Mulini y miradores.',
    pm: 'Marina Piccola, Punta del Capo y regreso a dormir en Nápoles (o Roma si vuelo 06:20).',
    transit: 'Circumvesuviana desde Nápoles (~1 h 10 min c/sentido).', notes: 'Alerta vuelo 11 may: Wizz Air 06:20 obliga a dormir en Roma esta noche; con Ryanair 11:15 pueden salir temprano de Nápoles.',
    timeline: [
      blk('00:00', '08:00', 'sleep', 'Sueño nocturno en Nápoles', 'Descanso reparador.'),
      blk('08:00', '09:00', 'meal', 'Desayuno tranquilo', 'Preparar mochila de día.'),
      blk('09:00', '10:30', 'transit', 'Circumvesuviana a Sorrento', 'Trayecto panorámico por la bahía.'),
      blk('10:30', '13:00', 'activity', 'Centro histórico y Vallone dei Mulini', 'Paseo por miradores de Sorrento.'),
      blk('13:00', '14:30', 'meal', 'Comida mediterránea pausada', 'Sobremesa frente al mar.'),
      blk('14:30', '17:30', 'rest', 'Marina Piccola / Punta del Capo', 'Descanso activo en la costa.'),
      blk('17:30', '19:00', 'transit', 'Regreso a Nápoles (o tren a Roma)', 'Según horario elegido del vuelo FCO→OPO.'),
      blk('19:00', '21:00', 'meal', 'Cena temprana', 'Preparar energía para el traslado a Oporto.'),
      blk('21:00', '22:30', 'rest', 'Empaque completo para vuelo FCO → OPO', 'Todo listo antes de dormir.'),
      blk('22:30', '24:00', 'sleep', 'Sueño nocturno', 'Tercera noche en Nápoles (o traslado noche Roma).')
    ]
  },
  {
    id: 'd12', num: 12, date: 'Mar 11 may', city: 'Nápoles → Roma FCO → Oporto', stopId: 'oporto', legId: 'leg-7',
    am: 'Frecciarossa Nápoles→Roma Termini + Leonardo Express a FCO y vuelo directo a Oporto.',
    pm: 'Check-in en Koolhouse Porto (15:00–23:00) y caminata por Ribeira y Ponte Luís I.',
    transit: 'Trenes + vuelo 3 h 00 min | FCO→OPO €230–€447 grupo.', notes: 'Wizz Air W46295 (06:20, €46 pp) o Ryanair FR1814 (11:15, €89.40 pp). -1 h huso horario.',
    timeline: [
      blk('00:00', '06:30', 'sleep', 'Sueño nocturno', 'Descanso previo al enlace aéreo.'),
      blk('06:30', '07:15', 'meal', 'Desayuno y check-out', 'Salida hacia Napoli Centrale.'),
      blk('07:15', '09:30', 'transit', 'Frecciarossa + Leonardo Express → FCO', 'Conexión directa a Fiumicino.'),
      blk('09:30', '11:15', 'meal', 'Seguridad y comida en Fiumicino', 'Check-in para vuelo a Oporto.'),
      blk('11:15', '13:30', 'transit', 'Vuelo directo FCO → OPO (~3 h)', 'Cambio de huso horario (-1 h).'),
      blk('13:30', '15:30', 'meal', 'Traslado y comida en Oporto', 'Llegada hacia Av. da Boavista.'),
      blk('15:30', '17:30', 'rest', 'Check-in en Koolhouse Porto', 'Jardín amurallado y descanso.'),
      blk('17:30', '20:00', 'activity', 'Ribeira y Ponte Luís I', 'Primer contacto visual con el Duero.'),
      blk('20:00', '22:00', 'meal', 'Cena portuguesa en Oporto', 'Cena tranquila.'),
      blk('22:00', '24:00', 'sleep', 'Sueño nocturno en Oporto', 'Primera noche en Koolhouse Porto.')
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
    id: 'd15', num: 15, date: 'Vie 14 may', city: 'Oporto → Madrid (vuelo directo)', stopId: 'madrid-end', legId: 'leg-8',
    am: 'Check-out de Koolhouse Porto, último paseo (Retiro/Prado al llegar o café en Oporto).',
    pm: 'Vuelo directo OPO → MAD (Iberia IB550 20:40→23:00 o Air Europa UX1146 11:35→13:45) y check-in en The Hat Madrid.',
    transit: 'Vuelo directo 1 h 20 min | €159–€204 grupo (ahorra vs Celta+AVE €225–€375).', notes: 'Opción con 2ª noche de regreso en Madrid: €476 grupo total.',
    timeline: [
      blk('00:00', '08:00', 'sleep', 'Sueño nocturno en Oporto', 'Descanso completo sin madrugón.'),
      blk('08:00', '09:30', 'meal', 'Desayuno y check-out', 'Cierre de maletas en Koolhouse Porto.'),
      blk('09:30', '13:30', 'transit', 'Traslado a OPO + vuelo UX1146 (o mañana libre + IB550)', 'Directo a Madrid en 1 h 10–1 h 20 min.'),
      blk('13:30', '15:30', 'rest', 'Check-in en The Hat Madrid', 'Plaza Mayor (C. Imperial, 9).'),
      blk('15:30', '19:00', 'activity', 'Parque del Retiro y Museo del Prado', 'Tarde cultural en Madrid.'),
      blk('19:00', '21:30', 'meal', 'Cena de despedida en Madrid', 'Cierre del viaje con el grupo.'),
      blk('21:30', '22:30', 'rest', 'Organizar documentos y equipaje final', 'Pasaporte y pase de abordar.'),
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
  { key: 'rom', label: 'ROM · 4n', nights: 4, stopId: 'roma', color: '#5856D6', dayIds: ['d5', 'd6', 'd7', 'd8'] },
  { key: 'nap', label: 'NAP · 3n', nights: 3, stopId: 'napoles', color: '#34C759', dayIds: ['d9', 'd10', 'd11'] },
  { key: 'opo', label: 'OPO · 3n', nights: 3, stopId: 'oporto', color: '#AF52DE', dayIds: ['d12', 'd13', 'd14'] },
  { key: 'mad-2', label: 'MAD · 1n', nights: 1, stopId: 'madrid-end', color: '#FF9500', dayIds: ['d15'] },
  { key: 'fly-back', label: 'Regreso', nights: 0, stopId: 'madrid-end', color: '#8E8E93', dayIds: ['d16'] }
];

export const ROUTE_STRIP_ITEMS = [
  { id: 'madrid-start', label: 'MAD (1n)', arrow: 'plane' },
  { id: 'milan', label: 'MIL (2n)', arrow: 'arrow' },
  { id: 'roma', label: 'ROM (4n)', arrow: 'arrow' },
  { id: 'napoles', label: 'NAP (3n)', arrow: 'arrow' },
  { id: 'pompeya', label: 'POM', arrow: 'arrow' },
  { id: 'sorrento', label: 'SOR', arrow: 'arrow' },
  { id: 'roma', label: 'ROM FCO', arrow: 'plane' },
  { id: 'oporto', label: 'OPO (3n)', arrow: 'arrow' },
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
      title: 'Circuito Histórico-Arquitectónico: Italia, Oporto y Madrid (5 Adultos)',
      datesLabel: '30 abr – 15 may 2027',
      flightsLabel: 'MEX↔MAD Iberia €800 pp (IB304/IB308) · 5 adultos',
      currency: 'EUR',
      exchangeRate: 21.5,
      travelers: 5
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
