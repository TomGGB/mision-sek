// ════════════════════════════════════════════════════════════════════
//  Misión SEK · Contrarreloj — guion, puzles y textos
// ════════════════════════════════════════════════════════════════════

export const TIME_LIMIT = 15 * 60;
export const PIN = '1403';
export const SAFE_CODE = '415';

// ─────────────── Actos y objetivos ───────────────
export const ACTS = [
  {
    id: 1, title: 'ACTO I · LLEGADA',
    objectives: [
      { id: 'intruder', label: 'VERIFICAR AL VISITANTE' },
      { id: 'usb', label: 'NEUTRALIZAR EL USB SOSPECHOSO' },
    ],
  },
  {
    id: 2, title: 'ACTO II · EL BROTE',
    objectives: [
      { id: 'origin', label: 'DESCUBRIR CÓMO COMENZÓ EL ATAQUE' },
      { id: 'phishReport', label: 'DOCUMENTAR LAS SEÑALES DE PHISHING' },
      { id: 'hosts', label: 'IDENTIFICAR LOS EQUIPOS INFECTADOS' },
    ],
  },
  {
    id: 3, title: 'ACTO III · CONTRAATAQUE',
    objectives: [
      { id: 'deepfake', label: 'FRENAR EL FRAUDE EN GERENCIA' },
      { id: 'contain', label: 'AISLAR LOS EQUIPOS INFECTADOS' },
      { id: 'restored', label: 'RESTAURAR DESDE UN RESPALDO VERIFICADO' },
      { id: 'recover', label: 'INFORMAR AL SOC' },
    ],
  },
];

/** Pista que se muestra según el avance. */
export function hint(f) {
  if (!f.metLuis) return 'Preséntate con el guardia del mesón.';
  if (!f.intruder) return f.askedId ? 'Revisa el sistema de visitas de recepción.' : 'Habla con el técnico que quiere subir.';
  if (!f.usb) return f.usbTaken ? 'Entrégale a Luis lo que encontraste.' : 'Algo brilla entre los sofás de la sala de espera...';
  if (!f.act2) return 'Sube a la oficina: la puerta está al fondo de recepción.';
  if (!f.metCamila) return 'Tu compañera parece asustada. Habla con ella.';
  if (!f.sawRansom) return 'Revisa el computador de tu compañera.';
  if (!f.pinOk) return 'Encuentra el PIN del computador de Pedro.';
  if (!f.mfaOk) return f.hasPhone ? 'Ingresa el código MFA antes de que expire.' : 'El PC pide un segundo factor. ¿Dónde está el teléfono de Pedro?';
  if (!f.origin) return 'Revisa los correos de Pedro (y sus encabezados).';
  if (!f.phishReport) return 'Documenta TODAS las señales de phishing desde el PC de Pedro.';
  if (!f.doorOpen) return f.hasCard ? 'Abre la sala de servidores.' : 'Necesitas una tarjeta de acceso para la sala de servidores.';
  if (!f.hosts) return 'Revisa la consola del SIEM en la sala de servidores.';
  if (!f.deepfake) return f.visitedGerencia ? 'Algo pasa con la videollamada del gerente...' : 'El equipo desconocido está en el ala de Gerencia.';
  if (!f.contain) return f.macGerencia ? 'Desconecta del switch SOLO los 3 equipos infectados (compara las MAC).' : 'Revisa la laptop del gerente.';
  if (!f.hasEnvelope) return 'Abre la caja fuerte de Gerencia: la combinación está cifrada.';
  if (!f.restored) return 'Verifica la integridad de los respaldos antes de restaurar.';
  return 'Informa al SOC por teléfono con datos precisos.';
}

// ─────────────── Introducción ───────────────
export const INTRO = [
  'Lunes, 08:40. Edificio corporativo de SEK.',
  'Hoy es tu primer día en el equipo de ciberseguridad.',
  'Pero algo no anda bien: el SOC detectó actividad extraña en la red hace unos minutos.',
  'Tienes 15 minutos antes de que un posible ataque se propague a toda la empresa. ¡El tiempo corre!',
];

export const ACT2_INTRO = [
  'Al entrar a la oficina, todas las alarmas se encienden.',
  '"ALERTA: RANSOMWARE DETECTADO EN LA RED CORPORATIVA."',
];

// ─────────────── Acto I: Recepción ───────────────
export function luisLine(f) {
  if (!f.metLuis) return ['Buenos días. Soy Luis, de seguridad. Qué bueno que llegaste.', 'Ese técnico de impresoras lleva rato insistiendo en subir a la oficina. Dice que olvidó su tarjeta... ¿Me ayudas a verificar si realmente lo esperan? El sistema de visitas está en el computador del mesón.', 'Y otra cosa: esta mañana vi a alguien agacharse entre los sofás de la sala de espera. Échale un vistazo, por favor.'];
  if (!f.intruder && !f.usbTaken) return ['¿Pudiste verificar al técnico? Y no olvides revisar la sala de espera, entre los sofás.'];
  if (!f.intruder) return ['Falta verificar al técnico: el sistema de visitas está en el computador del mesón.'];
  if (!f.usb) return ['Gracias por lo del técnico. ¿Encontraste algo en la sala de espera?'];
  return ['Todo en orden por aquí. ¡Sube a la oficina, te necesitan!'];
}

export const MARCO_ASK = [
  '¡Hola! Qué suerte. Soy Marco, técnico de impresoras.',
  'Olvidé mi tarjeta en la camioneta y tengo que revisar la impresora del segundo piso. Es urgente, ¿me dejas pasar contigo? Solo serán cinco minutos...',
];
export const MARCO_CHOICES = ['Claro, pasa conmigo', 'Primero muéstrame tu identificación', 'No puedo, habla con el guardia'];

export const VISITOR_SYSTEM = [
  'SISTEMA DE VISITAS · Lunes',
  '',
  'Visitas agendadas hoy:',
  '  10:00  Auditoría ISO 27001 (2 personas)',
  '  15:30  Entrevista RR.HH. — Sofía Paredes',
  '',
  'Proveedores autorizados de mantención:',
  '  • ImpriTec SpA ........ impresoras',
  '  • ClimaSur Ltda ....... climatización',
  '  • LimpiaPro ........... aseo (viernes)',
  '',
  'Próxima mantención de impresoras: jueves 09:00',
];

export const MARCO_CONFRONT = ['Marco, no estás agendado y PrintFix no es nuestro proveedor. Espera aquí mientras seguridad lo verifica.', 'Está bien, te dejo pasar esta vez', 'Llama a PrintFix al número de tu tarjeta para confirmar'];

export const LOGBOOK = [
  'LIBRO DE VISITAS',
  '',
  '08:02  ImpriTec SpA ... NO',
  '08:31  Técnico de PrintFix — sin firma',
  '08:33  Pidió ver el WiFi de visitas',
  '08:35  Preguntó por "la oficina de TI"',
  '',
  'Nota de Luis: ¿PrintFix? No lo conozco.',
];

export const USB_CHOICES = ['Conectarlo al PC de recepción para ver de quién es', 'Entregárselo a Luis sin conectarlo, para que TI lo analice', 'Botarlo a la basura'];

// ─────────────── Acto II: Oficina ───────────────
export function camilaLine(f) {
  if (!f.metCamila) return ['¡Ayuda! Soy Camila, de finanzas. Estaba revisando la minuta y mi pantalla se puso roja con una calavera...', 'Revisa mi computador, ahí aparece un mensaje.'];
  if (!f.sawRansom) return ['Revisa mi computador, por favor. No sé qué hacer.'];
  if (!f.pinOk) return ['Pedro me escribió: "Usen mi PC para investigar, dejé mi teléfono sobre el archivador". Salió corriendo a una reunión.', 'Su PC tiene PIN... siempre dice que usa "una fecha que nunca olvida".'];
  if (!f.mfaOk) return ['Su computador también pide un código del teléfono. Los archivadores están junto a la pizarra.'];
  if (!f.phishReport) return ['¿Encontraste el correo? A mí también me llegan avisos falsos de paquetes retenidos...'];
  if (!f.doorOpen) return ['Hay que ir a la sala de servidores. La tarjeta de TI... la vi entre unas cajas en la mesa grande.'];
  if (!f.hosts) return ['La consola del SIEM está en la sala de servidores. Ahí se ve todo lo que pasa en la red.'];
  if (!f.contain) return ['Los cables de red de todos los PC van al switch de la sala de servidores.', 'Ah, y don Joaquín de Gerencia dijo que su laptop estaba "rarísima".'];
  if (!f.restored) return ['TI siempre dice: "Antes de restaurar, verifiquen que el respaldo no esté alterado".'];
  if (!f.recover) return ['¡Mi PC volvió! ¿Ya llamaste al SOC? El teléfono está en la sala de servidores.'];
  return ['¡Gracias! La próxima vez que vea un adjunto raro, lo reporto de inmediato.'];
}

export const EMAILS = [
  {
    id: 'rrhh', time: '07:58', fromName: 'Recursos Humanos', fromAddr: 'rrhh@sek.io',
    subject: 'Recordatorio: capacitación anual',
    body: 'Hola Pedro:\nRecuerda completar la capacitación de seguridad antes del viernes desde la intranet.\n\nSaludos, RR.HH.',
    headers: ['Return-Path: <rrhh@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS', 'Reply-To: rrhh@sek.io'],
    why: 'Es de RR.HH., del dominio real sek.io y sus encabezados son válidos (SPF y DKIM PASS).',
  },
  {
    id: 'minuta', time: '08:05', fromName: 'Camila Rojas', fromAddr: 'crojas@sek.io', attachment: 'Minuta_reunion.pdf',
    subject: 'Minuta de la reunión del viernes',
    body: 'Pedro, te dejo la minuta de la reunión con el cliente. Revisa los acuerdos del punto 3.\n\nCamila',
    headers: ['Return-Path: <crojas@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS', 'Reply-To: crojas@sek.io'],
    why: 'Camila es compañera, sus encabezados son válidos y su PC fue infectado DESPUÉS (08:15), como víctima.',
  },
  {
    id: 'dhl', time: '08:12', fromName: 'DHL Express', fromAddr: 'avisos@dhl-entregas.info', attachment: 'Factura_DHL_4471.zip',
    subject: '¡URGENTE! Paquete retenido: factura impaga',
    body: 'Estimado cliente:\nSu paquete está retenido por una factura impaga. Descargue y abra el archivo adjunto HOY para evitar la devolución y un recargo.\n\nDHL Express',
    headers: ['Return-Path: <bounce@mail-x93.ru>', 'SPF: FAIL (dhl-entregas.info)', 'DKIM: none', 'Reply-To: pagos.dhl@protonmail.com', 'Adjunto abierto: 08:13 por pedro.soto'],
  },
  {
    id: 'm365', time: '08:25', fromName: 'Microsoft 365', fromAddr: 'no-reply@micros0ft-login.com',
    subject: 'Tu contraseña expira hoy',
    body: 'Tu contraseña de Microsoft 365 expira hoy. Haz clic en "Mantener contraseña" para conservarla.\n\n[ Mantener contraseña ]',
    headers: ['Return-Path: <x@micros0ft-login.com>', 'SPF: FAIL', 'DKIM: none', 'Enlace clickeado: NO'],
    why: 'También es phishing (dominio "micros0ft-login.com"), pero llegó a las 08:25, DESPUÉS del inicio del cifrado (08:15), y nadie hizo clic. No fue el origen.',
  },
  {
    id: 'soporte', time: '08:31', fromName: 'Mesa de Ayuda', fromAddr: 'soporte@sek.io',
    subject: 'Mantención programada del sábado',
    body: 'Les informamos que el sábado entre 10:00 y 12:00 habrá una mantención programada de la VPN.\n\nMesa de Ayuda TI',
    headers: ['Return-Path: <soporte@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS'],
    why: 'Es informativo, del dominio real, con encabezados válidos, y llegó mucho después del inicio del ataque.',
  },
];

export const ORIGIN_EXPLAIN = [
  '¡Ese es! Pedro abrió el adjunto a las 08:13 y dos minutos después comenzó el cifrado.',
  'Ahora documentemos las señales para el reporte de phishing.',
];

export const PHISH_SIGNALS = [
  { text: 'El dominio del remitente (dhl-entregas.info) no es el oficial', ok: true },
  { text: 'Crea urgencia: "abra el archivo HOY"', ok: true },
  { text: 'Trae un adjunto comprimido (.zip) inesperado', ok: true },
  { text: 'Saludo genérico: "Estimado cliente"', ok: true },
  { text: 'Encabezados: SPF FAIL y Reply-To a otro dominio', ok: true },
  { text: 'Llegó en horario laboral', ok: false },
  { text: 'El asunto está escrito en español', ok: false },
];

export const DIAGRAM = [
  'SW-CORE-01 · Asignación de puertos',
  '',
  '01  Servidor de backups (BACKUP-SRV)',
  '02  Router de Internet',
  '03  PC-PEDRO',
  '04  Impresora',
  '05  PC-CAMILA',
  '06  ▓▓▓▓▓▓▓▓ (mancha de café)',
  '07  PC-ANDRES (en servicio técnico)',
  '08  Wi-Fi de invitados',
];

export const PORTS = [
  { mac: '3C:52:82:00:01:B1', mbps: 12 },
  { mac: '3C:52:82:A0:77:02', mbps: 35 },
  { mac: '3C:52:82:4B:10:A7', mbps: 96 },
  { mac: '3C:52:82:5E:21:44', mbps: 1 },
  { mac: '3C:52:82:77:C2:05', mbps: 91 },
  { mac: '3C:52:82:1F:9A:3F', mbps: 98 },
  { mac: '— sin enlace —', mbps: 0 },
  { mac: '3C:52:82:E3:0B:18', mbps: 8 },
];
export const INFECTED_PORTS = [3, 5, 6];

export const SIEM = [
  'SIEM SEK · Correlación de alertas · últimos 30 min',
  '',
  '08:13  PC-PEDRO   wscript.exe ← Factura_DHL_4471.zip',
  '08:14  PC-PEDRO   cifrador.exe  CRÍTICO',
  '08:15  3C:52:82:4B:10:A7 → SMB a 14 equipos',
  '08:15  PC-CAMILA  archivos .locked  CRÍTICO',
  '08:16  3C:52:82:77:C2:05 → SMB a 9 equipos',
  '08:21  HOST DESCONOCIDO  MAC 3C:52:82:1F:9A:3F',
  '       cifrado masivo en curso  CRÍTICO',
  '08:22  Origen físico: piso 2, ala GERENCIA',
];

export const BACKUPS = [
  { name: 'backup_lunes_06-00', info: '06:00 · 2,1 GB', hash: 'OK · SHA-256 coincide con el catálogo' },
  { name: 'backup_lunes_07-00', info: '07:00 · 2,1 GB', hash: 'OK · SHA-256 coincide con el catálogo' },
  { name: 'backup_lunes_08-00', info: '08:00 · 2,2 GB', hash: '✗ SHA-256 NO coincide: modificado 08:18 por cifrador.exe' },
  { name: 'backup_lunes_08-30', info: '08:30 · 2,3 GB', hash: '✗ 312 archivos .locked detectados' },
];
export const GOOD_BACKUP = 1;

// ─────────────── Cameo: Pablo Videla, hacker ético ───────────────
export function pabloLine(f, met) {
  const intro = met ? [] : [
    'Soy Pablo Videla, hacker ético. Hackeo empresas todos los días... con permiso, para que los malos no lo hagan primero.',
    'Hoy alguien se me adelantó. Te doy una mano: pensemos como el atacante.',
    'Y fíjate en los detalles: los atacantes viven de los descuidos pequeños. Cada buena práctica que encuentres te dará tiempo extra.',
  ];
  let tip;
  if (!f.hosts) tip = 'Los atacantes aman moverse por SMB, equipo por equipo. El SIEM de esa consola ya lo vio todo: los logs no mienten.';
  else if (!f.deepfake) tip = 'Si yo fuera el atacante, me escondería en el equipo que nadie vigila. Y cuando hay pánico, la gente aprueba cualquier cosa... ¿revisaste Gerencia?';
  else if (!f.contain) tip = 'Un nombre de equipo se puede falsificar; una MAC en el switch, no tan fácil. Cruza las del SIEM con las de cada puerto.';
  else if (!f.restored) tip = 'Todo buen ransomware ataca también los respaldos. Verifica los hashes antes de confiar en cualquiera.';
  else if (!f.recover) tip = 'Casi. Un incidente no termina hasta que se reporta: llama al SOC con datos precisos.';
  else tip = 'Buen trabajo. Te voy a pedir para el próximo pentest.';
  return [...intro, tip];
}

// ─────────────── Acto III: Gerencia ───────────────
export function joaquinLine(f) {
  if (!f.deepfake) return null;
  if (!f.contain) return ['¡Me salvaste de transferir 48 millones a unos estafadores!', 'Y mi laptop está rarísima desde la mañana. Mírala tú, por favor: es la que está sobre la mesa de reuniones, con la pantalla en rojo. Tiene una etiqueta con su MAC abajo.'];
  if (!f.hasEnvelope) return ['Para restaurar los respaldos vas a necesitar la cuenta de emergencia: está en la caja fuerte.', 'Nunca recuerdo la combinación... la dejé cifrada en la pizarra. El método está en mi libro favorito del estante.'];
  return ['Nunca más apruebo una transferencia sin verificar por otro canal. ¡Gracias!'];
}

export const DEEPFAKE = {
  intro: [
    'Joaquín, qué bueno que contestas. Por el incidente, necesitamos pagarle HOY a un proveedor nuevo de recuperación de datos.',
    'Transfiere 48 millones a la cuenta que te envié por chat. Es confidencial: no lo comentes con nadie, ni con TI. Estoy entrando a un vuelo.',
  ],
  joaquin: 'Eh... claro, don Carlos. Ya abro el banco...',
  choices: [
    'Que haga la transferencia: es el gerente general',
    'Que corte y llame a don Carlos a su número de siempre para confirmar',
    'Preguntarle al "gerente" si realmente es él',
  ],
};
export const DEEPFAKE_WRONG = [
  'Joaquín alcanza a ingresar los datos... ¡el banco bloquea la transferencia por sospechosa! Por poco.',
  'Una orden urgente, confidencial y por un canal inusual es la receta del fraude del CEO. Siempre verifica por otro canal.',
];
export const DEEPFAKE_ASK = ['"¡Por supuesto que soy yo, Joaquín! No hay tiempo, transfiere ya."', 'Un deepfake siempre dirá que es real. Preguntarle no verifica nada.'];
export const DEEPFAKE_WIN = [
  'Joaquín llama al celular de don Carlos... "¿Transferencia? Estoy en una reunión en Santiago, yo no te he llamado."',
  'La imagen de la videollamada se distorsiona y se corta. Era un DEEPFAKE: video y voz generados con inteligencia artificial.',
  'Señales: urgencia, secreto, un canal inusual, un pedido de dinero y pequeños fallos en la imagen. Verificar por otro canal lo detuvo.',
];

export const CIPHER_BOARD = ['FXDWUR', 'XQR', 'FLQFR'];
export const CIPHER_SHIFT = 3;
export const BOOK = [
  '"CRIPTOGRAFÍA PARA GERENTES"',
  '',
  'Capítulo 1 · El cifrado César',
  '',
  'Julio César desplazaba cada letra',
  'TRES posiciones en el alfabeto:',
  '  A → D,  B → E,  C → F ...',
  '',
  'Para descifrar, retrocede 3 letras.',
  '',
  '(Nota al margen: ¡jamás lo uses para',
  ' proteger algo importante!)',
];

// ─────────────── Informe al SOC ───────────────
export const REPORT_FIELDS = [
  { label: 'Origen del ataque', options: ['USB encontrado en recepción', 'Correo de phishing "DHL" con adjunto .zip', 'El técnico falso'], ok: 1 },
  { label: 'Equipos afectados', options: ['PC-PEDRO', 'PC-PEDRO y PC-CAMILA', 'PC-PEDRO, PC-CAMILA y PC-GERENCIA'], ok: 2 },
  { label: 'Respaldo restaurado', options: ['08:30', '08:00', '07:00 (verificado)'], ok: 2 },
  { label: 'Otros incidentes', options: ['Ninguno', 'Tailgating, USB señuelo y fraude con deepfake', 'Solo el USB'], ok: 1 },
  { label: 'Recomendación', options: ['Sancionar a Pedro', 'Bloquear dhl-entregas.info, capacitar al personal y revisar accesos', 'Pagar el rescate por si acaso'], ok: 1 },
];

export const EPILOGUE = [
  '09:05. Los sistemas de SEK vuelven a funcionar.',
  'El SOC bloqueó los dominios maliciosos y alertó a todo el personal.',
  'Marco, el falso técnico, fue identificado por las cámaras: buscaba instalar un dispositivo en la red.',
  'Pablo Videla, hacker ético, ya prepara un simulacro para la próxima semana: "Esta vez el atacante seré yo".',
  'La Directora Paz, CISO de SEK, te llama: "Hoy demostraste que la mejor defensa es una persona bien entrenada. Bienvenido/a al equipo."',
];

export const LESSONS = [
  ['🚪 Tailgating', 'No dejes pasar a nadie sin credencial; verifica las visitas.'],
  ['💾 USB señuelo', 'Un USB encontrado nunca se conecta: se entrega a TI.'],
  ['📧 Phishing', 'Revisa dominio, urgencia, adjuntos y encabezados (SPF).'],
  ['🔑 Contraseñas', 'Nunca uses datos personales, como tu cumpleaños, en un PIN.'],
  ['📱 MFA', 'El segundo factor frena al atacante que solo tiene tu contraseña.'],
  ['🪪 Seguridad física', 'Tarjetas y teléfonos sin vigilancia son una puerta abierta.'],
  ['🎭 Deepfake / BEC', 'Pedidos urgentes de dinero: verifícalos siempre por otro canal.'],
  ['🔌 Contención', 'Aísla SOLO los equipos infectados, identificados por su MAC.'],
  ['🧮 Integridad', 'Verifica el hash de un respaldo antes de restaurarlo.'],
  ['📞 Reporte', 'Informa al SOC con datos concretos y sin culpar a nadie.'],
];

// ─────────────── Buenas prácticas (misiones secundarias, +30 s cada una) ───────────────
export const BONUSES = [
  { id: 'vishing', label: 'Colgar la llamada de vishing' },
  { id: 'shred', label: 'Triturar el papel con claves' },
  { id: 'note', label: 'Retirar el post-it con contraseña' },
  { id: 'rogue', label: 'Preservar el dispositivo sospechoso' },
  { id: 'smish', label: 'Detectar el SMS de smishing' },
];
export const BONUS_TIME = 30;

export const VISHING = {
  call: ['Hola, habla Rodrigo, de soporte TI. Estamos migrando cuentas por el incidente de hoy.', 'Necesito tu usuario y tu contraseña para que no pierdas el acceso. Es rápido, ¿me los dictas?'],
  choices: ['Dictarle usuario y contraseña', 'Darle solo el usuario, por si acaso', 'Negarme, colgar y reportarlo al SOC'],
  wrong: ['¡Acabas de entregar tus credenciales! Es VISHING: phishing por teléfono.', 'TI jamás pide contraseñas, ni por teléfono ni por correo.'],
  half: 'Incluso el usuario le sirve al atacante para el siguiente paso. Ante la duda: no entregues nada y verifica por el canal oficial.',
  good: 'Rodrigo corta de inmediato. TI jamás pide contraseñas por teléfono: colgar y reportar al SOC es lo correcto. Eso era VISHING.',
};

export const TRASH_NOTE = 'Un papel arrugado en la basura: "Wi-Fi invitados: Invitados2024 · VPN: vpn.sek.io · usuario: pedro.soto".';
export const STICKY = {
  text: 'Pegado bajo el teclado de Andrés hay un post-it: "aflores / Andres2024!".',
  choices: ['Usar la clave para entrar a su PC y revisar', 'Retirarlo y avisarle a TI para que Andrés la cambie'],
  wrong: 'Usar credenciales ajenas sin autorización es acceso indebido, aunque tengas buenas intenciones. Tampoco sabrías qué hizo "Andrés" y qué hiciste tú.',
  good: 'Bien: una contraseña anotada ya no es secreta. Se retira, se reporta y se cambia. Mejor usar un gestor de contraseñas.',
};
export const ROGUE = {
  text: 'Entre dos racks hay una cajita negra con una etiqueta "NO TOCAR - TI", conectada por cable al switch. Nadie de TI la reconoce.',
  choices: ['Dejarla: dice que es de TI', 'Formatearla para ver qué tiene', 'Desconectarla, fotografiarla y entregarla al SOC como evidencia'],
  wrongLeave: 'Una etiqueta no prueba nada: cualquiera puede imprimirla. Un dispositivo desconocido en la red es un incidente.',
  wrongWipe: 'Formatearla borraría la evidencia: el SOC necesita analizarla para saber quién la puso y qué robó.',
  good: 'Era un "drop box" de red: un mini computador que le da acceso remoto al atacante. Desconectarlo y preservarlo como evidencia es lo correcto.',
};
export const SMISH = {
  wait: 'El celular de Joaquín vibra sobre la mesa... primero hay que resolver lo de la videollamada.',
  text: 'Joaquín: "¿Y este SMS? «BancoSeguro: su cuenta será bloqueada hoy. Valide sus datos en bit.ly/b4nc0-seg»".',
  choices: ['Que entre al enlace para no perder la cuenta', 'Que lo ignore, lo reporte y llame al banco a su número oficial'],
  wrong: 'Los bancos no piden validar datos por SMS con enlaces acortados. Eso es SMISHING: phishing por mensaje de texto.',
  good: 'Joaquín borra el mensaje y llama al banco a su número de siempre: su cuenta está perfecta. Era SMISHING.',
};

// ─────────────── Objetos simples ───────────────
export const FLAVOR = {
  clock: 'El reloj de la oficina. Cada segundo cuenta.',
  poster: 'Afiche: "PIENSA ANTES DE HACER CLIC. Verifica el remitente, desconfía de la urgencia y reporta al SOC".',
  poster2: 'Afiche: "PROTOCOLO ANTE RANSOMWARE: 1) Aislar los equipos afectados. 2) No pagar el rescate. 3) Restaurar desde un respaldo verificado. 4) Reportar al SOC".',
  lobbyPoster: 'Afiche: "¿Alguien te sigue por la puerta? No le abras. La seguridad empieza en la entrada".',
  plant: 'Una planta bien cuidada... a diferencia de las contraseñas de esta oficina.',
  cooler: 'Un dispensador de agua. No hay tiempo para descansos.',
  sofa: 'Un sofá cómodo. No es momento de sentarse.',
  flowers: 'Flores azules sobre una mesa. Alguien se esmera en decorar la oficina.',
  rack: 'Servidores funcionando. Sus luces parpadean sin descanso.',
  mug: 'Una taza de café aún tibia. Camila salió corriendo al ver su pantalla.',
  pcAndres: 'El monitor está apagado. El PC de Andrés está en el servicio técnico.',
  deskAndres: 'El escritorio de Andrés está vacío.',
  magazines: 'Revistas de tecnología. Una portada dice: "El 90% de los ataques empieza con un correo".',
  alarm: 'Una luz de emergencia: el sistema detectó actividad maliciosa en la red.',
  award: 'Un diploma: "SEK · Certificación ISO 27001".',
  table: 'La mesa de reuniones de Gerencia. Hay documentos del cierre de mes.',
  execChair: 'Un sillón de cuero. Muy elegante.',
  coffee: 'La cafetera sirve un espresso. En la taza dice: "Win + L: bloquea tu PC cada vez que te levantes".',
  acPanel: 'Climatización de la sala: 22 °C. La disponibilidad también es seguridad (tríada CIA: Confidencialidad, Integridad y Disponibilidad).',
  wifiSign: 'Cartel: "Wi-Fi de invitados · red aislada de la corporativa". Nunca conectes equipos de la empresa a la red de invitados.',
  cabinet: 'Un archivador con llave. Los documentos confidenciales se guardan bajo llave, no sobre el escritorio.',
  workDesk: 'El puesto de un compañero. Su pantalla está bloqueada: buena costumbre.',
  armchair: 'Un sillón. Tentador, pero el reloj corre.',
  execDesk: 'El escritorio de Joaquín: ordenado y con la pantalla bloqueada.',
  lamp: 'Una lámpara encendida. Ilumina, pero no resuelve incidentes.',
};

// ─────────────── Misiones (estilo Zelda: se descubren al avanzar) ───────────────
// Los títulos y descripciones no revelan la solución.
export const QUESTS = {
  recepcion: {
    main: true, title: 'Primer día en recepción', desc: 'Luis necesita tu ayuda con dos asuntos antes de que subas.', unlock: (f) => f.metLuis,
    steps: [
      { label: 'Verifica al técnico que quiere subir', done: (f) => f.intruder },
      { label: 'Revisa la sala de espera', done: (f) => f.usbTaken || f.usb },
      { label: 'Entrégale a Luis lo que encontraste', show: (f) => f.usbTaken || f.usb, done: (f) => f.usb },
    ],
  },
  subir: {
    main: true, title: 'Te esperan arriba', desc: 'Luis despejó el camino. La puerta está al fondo de recepción.', unlock: () => true,
    steps: [{ label: 'Sube a la oficina', done: (f) => f.act2 }],
  },
  origin: {
    main: true, title: 'El paciente cero', desc: 'Un ransomware despertó en la oficina. ¿Dónde empezó todo?', unlock: (f) => f.act2,
    steps: [
      { label: 'Habla con tu compañera asustada', done: (f) => f.metCamila },
      { label: 'Revisa su computador', show: (f) => f.metCamila, done: (f) => f.sawRansom },
      { label: 'Descubre el PIN del PC de Pedro', show: (f) => f.sawRansom, done: (f) => f.pinOk },
      { label: 'Supera la verificación en dos pasos', show: (f) => f.pinOk, done: (f) => f.mfaOk },
      { label: 'Encuentra el correo que inició todo', show: (f) => f.mfaOk, done: (f) => f.origin },
    ],
  },
  anzuelo: {
    main: true, title: 'Anatomía del anzuelo', desc: 'Para que no vuelva a pasar, hay que entender el engaño.', unlock: (f) => f.origin,
    steps: [{ label: 'Documenta todas las señales de phishing', done: (f) => f.phishReport }],
  },
  rastros: {
    main: true, title: 'Rastros en la red', desc: '¿Hasta dónde llegó la infección?', unlock: (f) => f.phishReport,
    steps: [
      { label: 'Consigue una tarjeta de acceso', done: (f) => f.hasCard },
      { label: 'Entra a la sala de servidores', done: (f) => f.doorOpen },
      { label: 'Rastrea la infección desde el SIEM', show: (f) => f.doorOpen, done: (f) => f.hosts },
    ],
  },
  llamada: {
    main: true, title: 'Una llamada urgente', desc: 'El equipo desconocido está en el ala de Gerencia.', unlock: (f) => f.hosts,
    steps: [
      { label: 'Ve a Gerencia', done: (f) => f.visitedGerencia },
      { label: 'Atiende lo que pasa en Gerencia', show: (f) => f.visitedGerencia, done: (f) => f.deepfake },
    ],
  },
  contagio: {
    main: true, title: 'Cortar el contagio', desc: 'Cada minuto, más equipos caen.', unlock: (f) => f.deepfake,
    steps: [
      { label: 'Revisa la laptop de Joaquín', done: (f) => f.macGerencia || f.contain },
      { label: 'Aísla SOLO los equipos infectados', show: (f) => f.macGerencia, done: (f) => f.contain },
    ],
  },
  caja: {
    main: true, title: 'La caja de Joaquín', desc: 'Algunas llaves se guardan para emergencias.', unlock: (f) => f.contain,
    steps: [
      { label: 'Descifra la combinación', done: (f) => f.sawCipher || f.hasEnvelope },
      { label: 'Abre la caja fuerte', done: (f) => f.hasEnvelope },
    ],
  },
  tiempo: {
    main: true, title: 'Volver atrás en el tiempo', desc: 'Los archivos de SEK necesitan regresar... sanos.', unlock: (f) => f.hasEnvelope,
    steps: [{ label: 'Restaura un respaldo verificado', done: (f) => f.restored }],
  },
  informe: {
    main: true, title: 'El informe final', desc: 'Alguien tiene que saber lo que pasó hoy.', unlock: (f) => f.restored,
    steps: [{ label: 'Informa al SOC por teléfono', done: (f) => f.recover }],
  },
  vishing: { title: 'Un teléfono insistente', desc: 'El teléfono de recepción no deja de sonar.' },
  shred: { title: 'Basura con secretos', desc: 'Lo que se bota también habla.' },
  note: { title: 'Bajo el teclado', desc: 'Andrés dejó algo más que su escritorio vacío.' },
  rogue: { title: 'Algo fuera de lugar', desc: 'Entre los racks hay algo que no encaja.' },
  smish: { title: 'Un mensaje inesperado', desc: 'El celular de Joaquín no para de vibrar.' },
};
export const QUEST_ORDER = Object.keys(QUESTS);

// ─────────────── Fichas de los objetos ───────────────
export const ITEM_INFO = {
  usb: ['USB sospechoso', 'Un pendrive rojo con la etiqueta "SUELDOS 2025". Demasiado tentador para ser casualidad.'],
  phone: ['Teléfono de Pedro', 'Con la app SEK Authenticator. Pedro autorizó usarlo para investigar.'],
  card: ['Tarjeta de TI', 'Abre la sala de servidores. Alguien la dejó sin vigilancia entre unas cajas.'],
  envelope: ['Credencial de emergencia', 'Sobre sellado con la cuenta "break-glass" del servidor de respaldos.'],
  paper: ['Papel con claves', 'Claves del Wi-Fi y de la VPN anotadas a mano. No debería existir.'],
};

// ─────────────── Portada: glosario y créditos ───────────────
export const GLOSSARY = [
  ['Phishing', 'Engaño por correo para robar datos o instalar malware.'],
  ['Vishing', 'Phishing por teléfono: alguien se hace pasar por soporte o el banco.'],
  ['Smishing', 'Phishing por SMS, normalmente con enlaces acortados.'],
  ['Tailgating', 'Colarse detrás de alguien que tiene acceso a un lugar.'],
  ['Baiting', 'Dejar un "cebo" (como un USB) para que la víctima lo conecte.'],
  ['MFA', 'Autenticación de varios factores: contraseña + algo que tienes.'],
  ['Ransomware', 'Malware que cifra archivos y exige un rescate.'],
  ['Deepfake', 'Video o voz falsos generados con inteligencia artificial.'],
  ['Hash', 'Huella digital de un archivo: si cambia un bit, cambia el hash.'],
  ['SIEM', 'Sistema que reúne y correlaciona los eventos de seguridad.'],
  ['SOC', 'Centro de operaciones que vigila y responde incidentes 24/7.'],
  ['Hacker ético', 'Experto que ataca sistemas con permiso para encontrar fallas.'],
];

export const CREDITS = [
  ['CREADO POR', 'Tomás González'],
  ['IDEA, GUION Y DISEÑO DEL JUEGO', 'Tomás González'],
  ['UN PROYECTO PARA', 'SEK · Security Ecosystem Knowledge'],
];
