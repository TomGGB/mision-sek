// ════════════════════════════════════════════════════════════════════
//  Misión SEK · Contrarreloj — script, puzzles and texts (English)
// ════════════════════════════════════════════════════════════════════

export const TIME_LIMIT = 15 * 60;
export const PIN = '1403';
export const SAFE_CODE = '415';

// ─────────────── Acts and objectives ───────────────
export const ACTS = [
  {
    id: 1, title: 'ACT I · ARRIVAL',
    objectives: [
      { id: 'intruder', label: 'VERIFY THE VISITOR' },
      { id: 'usb', label: 'NEUTRALIZE THE SUSPICIOUS USB' },
    ],
  },
  {
    id: 2, title: 'ACT II · THE OUTBREAK',
    objectives: [
      { id: 'origin', label: 'FIND OUT HOW THE ATTACK STARTED' },
      { id: 'phishReport', label: 'DOCUMENT THE PHISHING SIGNS' },
      { id: 'hosts', label: 'IDENTIFY THE INFECTED MACHINES' },
    ],
  },
  {
    id: 3, title: 'ACT III · COUNTERATTACK',
    objectives: [
      { id: 'deepfake', label: 'STOP THE FRAUD IN MANAGEMENT' },
      { id: 'contain', label: 'ISOLATE THE INFECTED MACHINES' },
      { id: 'restored', label: 'RESTORE FROM A VERIFIED BACKUP' },
      { id: 'recover', label: 'REPORT TO THE SOC' },
    ],
  },
];

/** Hint shown depending on progress. */
export function hint(f) {
  if (!f.metLuis) return 'Introduce yourself to the guard at the front desk.';
  if (!f.intruder) return f.askedId ? 'Check the visitor system at reception.' : 'Talk to the technician who wants to go up.';
  if (!f.usb) return f.usbTaken ? 'Give Luis what you found.' : 'Something is shining between the waiting-area sofas...';
  if (!f.act2) return 'Go up to the office: the door is at the back of reception.';
  if (!f.metCamila) return 'Your coworker looks scared. Talk to her.';
  if (!f.sawRansom) return "Check your coworker's computer.";
  if (!f.pinOk) return "Find the PIN for Pedro's computer.";
  if (!f.mfaOk) return f.hasPhone ? 'Enter the MFA code before it expires.' : "The PC wants a second factor. Where is Pedro's phone?";
  if (!f.origin) return "Check Pedro's emails (and their headers).";
  if (!f.phishReport) return "Document ALL the phishing signs from Pedro's PC.";
  if (!f.doorOpen) return f.hasCard ? 'Open the server room.' : 'You need an access card for the server room.';
  if (!f.hosts) return 'Check the SIEM console in the server room.';
  if (!f.deepfake) return f.visitedGerencia ? "Something is off with the manager's video call..." : 'The unknown machine is in the Management wing.';
  if (!f.contain) return f.macGerencia ? 'Unplug ONLY the 3 infected machines from the switch (compare the MACs).' : "Check the manager's laptop.";
  if (!f.hasEnvelope) return 'Open the Management safe: the combination is encrypted.';
  if (!f.restored) return 'Verify the integrity of the backups before restoring.';
  return 'Report to the SOC by phone with precise details.';
}

// ─────────────── Intro ───────────────
export const INTRO = [
  'Monday, 08:40. SEK headquarters.',
  "It's your first day on the cybersecurity team.",
  'But something is off: the SOC spotted strange activity on the network a few minutes ago.',
  'You have 15 minutes before a possible attack spreads across the whole company. The clock is ticking!',
];

export const ACT2_INTRO = [
  'As you enter the office, every alarm goes off.',
  '"ALERT: RANSOMWARE DETECTED ON THE CORPORATE NETWORK."',
];

// ─────────────── Act I: Reception ───────────────
export function luisLine(f) {
  if (!f.metLuis) return ["Good morning. I'm Luis, from security. Glad you made it.", "That printer technician has been pushing to get up to the office for a while. Says he forgot his card... Can you help me check whether he's actually expected? The visitor system is on the front-desk computer.", 'And one more thing: this morning I saw someone crouch down between the waiting-area sofas. Please take a look.'];
  if (!f.intruder && !f.usbTaken) return ['Did you check the technician? And don\'t forget the waiting area, between the sofas.'];
  if (!f.intruder) return ['We still need to check the technician: the visitor system is on the front-desk computer.'];
  if (!f.usb) return ['Thanks for handling the technician. Did you find anything in the waiting area?'];
  return ['All good down here. Head up to the office, they need you!'];
}

export const MARCO_ASK = [
  "Hi there! Lucky me. I'm Marco, the printer technician.",
  "I left my badge in the van and I need to check the second-floor printer. It's urgent, can I go in with you? Just five minutes...",
];
export const MARCO_CHOICES = ['Sure, come with me', 'Show me your ID first', "I can't, talk to the guard"];

export const VISITOR_SYSTEM = [
  'VISITOR SYSTEM · Monday',
  '',
  "Today's scheduled visits:",
  '  10:00  ISO 27001 audit (2 people)',
  '  15:30  HR interview — Sofía Paredes',
  '',
  'Authorized maintenance vendors:',
  '  • ImpriTec SpA ........ printers',
  '  • ClimaSur Ltda ....... air conditioning',
  '  • LimpiaPro ........... cleaning (Fri)',
  '',
  'Next printer maintenance: Thursday 09:00',
];

export const MARCO_CONFRONT = ["Marco, you're not scheduled and PrintFix isn't our vendor. Wait here while security checks.", "Fine, I'll let you in just this once", 'Call PrintFix at the number on your card to confirm'];

export const LOGBOOK = [
  'VISITOR LOG',
  '',
  '08:02  ImpriTec SpA ... NO',
  '08:31  PrintFix technician — no signature',
  '08:33  Asked for the guest Wi-Fi',
  '08:35  Asked about "the IT office"',
  '',
  "Luis's note: PrintFix? Never heard of it.",
];

export const USB_CHOICES = ['Plug it into the reception PC to see whose it is', 'Give it to Luis unplugged, so IT can analyze it', 'Throw it in the trash'];

// ─────────────── Act II: Office ───────────────
export function camilaLine(f) {
  if (!f.metCamila) return ["Help! I'm Camila, from finance. I was going over the minutes and my screen turned red with a skull...", 'Check my computer, there\'s a message on it.'];
  if (!f.sawRansom) return ["Please check my computer. I don't know what to do."];
  if (!f.pinOk) return ['Pedro texted me: "Use my PC to investigate, I left my phone on the filing cabinet." Then he ran off to a meeting.', 'His PC has a PIN... he always says he uses "a date he never forgets".'];
  if (!f.mfaOk) return ['His computer also asks for a code from his phone. The filing cabinets are next to the whiteboard.'];
  if (!f.phishReport) return ['Did you find the email? I get fake "package on hold" notices too...'];
  if (!f.doorOpen) return ['We need to get into the server room. The IT card... I saw it among some boxes on the big table.'];
  if (!f.hosts) return ['The SIEM console is in the server room. It shows everything happening on the network.'];
  if (!f.contain) return ["All the PCs' network cables run to the switch in the server room.", 'Oh, and Mr. Joaquín from Management said his laptop was acting "super weird".'];
  if (!f.restored) return ['IT always says: "Before restoring, make sure the backup hasn\'t been tampered with."'];
  if (!f.recover) return ['My PC is back! Did you call the SOC yet? The phone is in the server room.'];
  return ['Thanks! Next time I see a weird attachment, I\'ll report it right away.'];
}

export const EMAILS = [
  {
    id: 'rrhh', time: '07:58', fromName: 'Human Resources', fromAddr: 'rrhh@sek.io',
    subject: 'Reminder: annual training',
    body: 'Hi Pedro,\nRemember to complete your security training on the intranet before Friday.\n\nRegards, HR',
    headers: ['Return-Path: <rrhh@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS', 'Reply-To: rrhh@sek.io'],
    why: "It's from HR, on the real sek.io domain, and its headers are valid (SPF and DKIM PASS).",
  },
  {
    id: 'minuta', time: '08:05', fromName: 'Camila Rojas', fromAddr: 'crojas@sek.io', attachment: 'Minuta_reunion.pdf',
    subject: "Minutes from Friday's meeting",
    body: 'Pedro, here are the minutes from the client meeting. Check the agreements in item 3.\n\nCamila',
    headers: ['Return-Path: <crojas@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS', 'Reply-To: crojas@sek.io'],
    why: 'Camila is a coworker, her headers are valid and her PC was infected LATER (08:15), as a victim.',
  },
  {
    id: 'dhl', time: '08:12', fromName: 'DHL Express', fromAddr: 'avisos@dhl-entregas.info', attachment: 'Factura_DHL_4471.zip',
    subject: 'URGENT! Package on hold: unpaid invoice',
    body: 'Dear customer,\nYour package is on hold due to an unpaid invoice. Download and open the attached file TODAY to avoid a return and a surcharge.\n\nDHL Express',
    headers: ['Return-Path: <bounce@mail-x93.ru>', 'SPF: FAIL (dhl-entregas.info)', 'DKIM: none', 'Reply-To: pagos.dhl@protonmail.com', 'Attachment opened: 08:13 by pedro.soto'],
  },
  {
    id: 'm365', time: '08:25', fromName: 'Microsoft 365', fromAddr: 'no-reply@micros0ft-login.com',
    subject: 'Your password expires today',
    body: 'Your Microsoft 365 password expires today. Click "Keep password" to keep it.\n\n[ Keep password ]',
    headers: ['Return-Path: <x@micros0ft-login.com>', 'SPF: FAIL', 'DKIM: none', 'Link clicked: NO'],
    why: 'It\'s phishing too (domain "micros0ft-login.com"), but it arrived at 08:25, AFTER encryption began (08:15), and nobody clicked. Not the origin.',
  },
  {
    id: 'soporte', time: '08:31', fromName: 'Help Desk', fromAddr: 'soporte@sek.io',
    subject: 'Scheduled maintenance on Saturday',
    body: 'Please note that on Saturday between 10:00 and 12:00 there will be scheduled VPN maintenance.\n\nIT Help Desk',
    headers: ['Return-Path: <soporte@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS'],
    why: "It's informational, from the real domain, with valid headers, and it arrived long after the attack began.",
  },
];

export const ORIGIN_EXPLAIN = [
  "That's the one! Pedro opened the attachment at 08:13 and two minutes later the encryption began.",
  "Now let's document the signs for the phishing report.",
];

export const PHISH_SIGNALS = [
  { text: "The sender's domain (dhl-entregas.info) is not the official one", ok: true },
  { text: 'Creates urgency: "open the file TODAY"', ok: true },
  { text: 'Has an unexpected compressed (.zip) attachment', ok: true },
  { text: 'Generic greeting: "Dear customer"', ok: true },
  { text: 'Headers: SPF FAIL and Reply-To another domain', ok: true },
  { text: 'It arrived during business hours', ok: false },
  { text: 'The subject is written in English', ok: false },
];

export const DIAGRAM = [
  'SW-CORE-01 · Port assignment',
  '',
  '01  Backup server (BACKUP-SRV)',
  '02  Internet router',
  '03  PC-PEDRO',
  '04  Printer',
  '05  PC-CAMILA',
  '06  ▓▓▓▓▓▓▓▓ (coffee stain)',
  '07  PC-ANDRES (out for repair)',
  '08  Guest Wi-Fi',
];

export const PORTS = [
  { mac: '3C:52:82:00:01:B1', mbps: 12 },
  { mac: '3C:52:82:A0:77:02', mbps: 35 },
  { mac: '3C:52:82:4B:10:A7', mbps: 96 },
  { mac: '3C:52:82:5E:21:44', mbps: 1 },
  { mac: '3C:52:82:77:C2:05', mbps: 91 },
  { mac: '3C:52:82:1F:9A:3F', mbps: 98 },
  { mac: '— no link —', mbps: 0 },
  { mac: '3C:52:82:E3:0B:18', mbps: 8 },
];
export const INFECTED_PORTS = [3, 5, 6];

export const SIEM = [
  'SEK SIEM · Alert correlation · last 30 min',
  '',
  '08:13  PC-PEDRO   wscript.exe ← Factura_DHL_4471.zip',
  '08:14  PC-PEDRO   cifrador.exe  CRITICAL',
  '08:15  3C:52:82:4B:10:A7 → SMB to 14 hosts',
  '08:15  PC-CAMILA  .locked files  CRITICAL',
  '08:16  3C:52:82:77:C2:05 → SMB to 9 hosts',
  '08:21  UNKNOWN HOST  MAC 3C:52:82:1F:9A:3F',
  '       mass encryption in progress  CRITICAL',
  '08:22  Physical origin: floor 2, MANAGEMENT wing',
];

export const BACKUPS = [
  { name: 'backup_lunes_06-00', info: '06:00 · 2.1 GB', hash: 'OK · SHA-256 matches the catalog' },
  { name: 'backup_lunes_07-00', info: '07:00 · 2.1 GB', hash: 'OK · SHA-256 matches the catalog' },
  { name: 'backup_lunes_08-00', info: '08:00 · 2.2 GB', hash: '✗ SHA-256 does NOT match: modified 08:18 by cifrador.exe' },
  { name: 'backup_lunes_08-30', info: '08:30 · 2.3 GB', hash: '✗ 312 .locked files detected' },
];
export const GOOD_BACKUP = 1;

// ─────────────── Cameo: Pablo Videla, ethical hacker ───────────────
export function pabloLine(f, met) {
  const intro = met ? [] : [
    "I'm Pablo Videla, ethical hacker. I hack companies every day... with permission, so the bad guys don't get there first.",
    "Today someone beat me to it. I'll lend you a hand: let's think like the attacker.",
    'And watch the details: attackers feed on small slip-ups. Every good practice you find buys you extra time.',
  ];
  let tip;
  if (!f.hosts) tip = "Attackers love hopping around over SMB, machine by machine. That console's SIEM saw it all: logs don't lie.";
  else if (!f.deepfake) tip = "If I were the attacker, I'd hide on the machine nobody watches. And in a panic, people approve anything... checked Management yet?";
  else if (!f.contain) tip = "A hostname can be faked; a MAC on the switch, not so easily. Match the SIEM's MACs with each port.";
  else if (!f.restored) tip = 'Any decent ransomware goes after the backups too. Check the hashes before trusting any of them.';
  else if (!f.recover) tip = "Almost there. An incident isn't over until it's reported: call the SOC with accurate data.";
  else tip = "Nice work. I'm requesting you for the next pentest.";
  return [...intro, tip];
}

// ─────────────── Act III: Management ───────────────
export function joaquinLine(f) {
  if (!f.deepfake) return null;
  if (!f.contain) return ['You saved me from wiring 48 million to scammers!', "And my laptop has been acting super weird since this morning. Please take a look: it's the one on the meeting table with the red screen. There's a MAC label on the bottom."];
  if (!f.hasEnvelope) return ["To restore the backups you'll need the emergency account: it's in the safe.", 'I never remember the combination... I left it encrypted on the whiteboard. The method is in my favorite book on the shelf.'];
  return ['Never again will I approve a transfer without verifying through another channel. Thank you!'];
}

export const DEEPFAKE = {
  intro: [
    "Joaquín, glad you picked up. Because of the incident, we need to pay a new data recovery vendor TODAY.",
    "Wire 48 million to the account I sent you by chat. It's confidential: don't tell anyone, not even IT. I'm boarding a flight.",
  ],
  joaquin: "Uh... sure, Mr. Carlos. I'm opening the bank app...",
  choices: [
    "Let him make the transfer: it's the CEO",
    "Have him hang up and call Mr. Carlos on his usual number",
    'Ask the "CEO" if it\'s really him',
  ],
};
export const DEEPFAKE_WRONG = [
  'Joaquín manages to enter the details... and the bank blocks the transfer as suspicious! That was close.',
  'An urgent, confidential order through an unusual channel is the recipe for CEO fraud. Always verify through another channel.',
];
export const DEEPFAKE_ASK = ['"Of course it\'s me, Joaquín! There\'s no time, wire it now."', 'A deepfake will always claim to be real. Asking it verifies nothing.'];
export const DEEPFAKE_WIN = [
  'Joaquín calls Mr. Carlos\'s cell... "A transfer? I\'m in a meeting in Santiago, I never called you."',
  'The video call image glitches and cuts out. It was a DEEPFAKE: video and voice generated with artificial intelligence.',
  'Signs: urgency, secrecy, an unusual channel, a money request and small glitches in the image. Verifying through another channel stopped it.',
];

// FOUR · ONE · FIVE shifted +3
export const CIPHER_BOARD = ['IRXU', 'RQH', 'ILYH'];
export const CIPHER_SHIFT = 3;
export const BOOK = [
  '"CRYPTOGRAPHY FOR MANAGERS"',
  '',
  'Chapter 1 · The Caesar cipher',
  '',
  'Julius Caesar shifted each letter',
  'THREE places down the alphabet:',
  '  A → D,  B → E,  C → F ...',
  '',
  'To decrypt, go back 3 letters.',
  '',
  '(Margin note: never use it to',
  ' protect anything important!)',
];

// ─────────────── Report to the SOC ───────────────
export const REPORT_FIELDS = [
  { label: 'Attack origin', options: ['USB found at reception', '"DHL" phishing email with .zip attachment', 'The fake technician'], ok: 1 },
  { label: 'Affected machines', options: ['PC-PEDRO', 'PC-PEDRO and PC-CAMILA', 'PC-PEDRO, PC-CAMILA and PC-GERENCIA'], ok: 2 },
  { label: 'Backup restored', options: ['08:30', '08:00', '07:00 (verified)'], ok: 2 },
  { label: 'Other incidents', options: ['None', 'Tailgating, USB baiting and deepfake fraud', 'Just the USB'], ok: 1 },
  { label: 'Recommendation', options: ['Discipline Pedro', 'Block dhl-entregas.info, train staff and review access', 'Pay the ransom just in case'], ok: 1 },
];

export const EPILOGUE = [
  "09:05. SEK's systems are back up and running.",
  'The SOC blocked the malicious domains and alerted all staff.',
  'Marco, the fake technician, was identified on camera: he was trying to plant a device on the network.',
  'Pablo Videla, ethical hacker, is already planning a drill for next week: "This time, I\'ll be the attacker."',
  'Director Paz, SEK\'s CISO, calls you: "Today you proved that the best defense is a well-trained person. Welcome to the team."',
];

export const LESSONS = [
  ['🚪 Tailgating', 'Never let anyone in without a badge; verify visitors.'],
  ['💾 USB baiting', 'Never plug in a USB you found: hand it to IT.'],
  ['📧 Phishing', 'Check the domain, urgency, attachments and headers (SPF).'],
  ['🔑 Passwords', 'Never use personal data, like your birthday, in a PIN.'],
  ['📱 MFA', 'A second factor stops an attacker who only has your password.'],
  ['🪪 Physical security', 'Unattended cards and phones are an open door.'],
  ['🎭 Deepfake / BEC', 'Urgent money requests: always verify through another channel.'],
  ['🔌 Containment', 'Isolate ONLY the infected machines, identified by their MAC.'],
  ['🧮 Integrity', "Check a backup's hash before restoring it."],
  ['📞 Reporting', 'Report to the SOC with concrete data and without blaming anyone.'],
];

// ─────────────── Good practices (side quests, +30 s each) ───────────────
export const BONUSES = [
  { id: 'vishing', label: 'Hang up on the vishing call' },
  { id: 'shred', label: 'Shred the paper with passwords' },
  { id: 'note', label: 'Remove the password sticky note' },
  { id: 'rogue', label: 'Preserve the suspicious device' },
  { id: 'smish', label: 'Spot the smishing text' },
];
export const BONUS_TIME = 30;

export const VISHING = {
  call: ["Hi, this is Rodrigo from IT support. We're migrating accounts because of today's incident.", "I need your username and password so you don't lose access. It's quick, can you read them to me?"],
  choices: ['Give him username and password', 'Give him just the username, to be safe', 'Refuse, hang up and report it to the SOC'],
  wrong: ["You just handed over your credentials! That's VISHING: phishing over the phone.", 'IT never asks for passwords, not by phone and not by email.'],
  half: 'Even the username helps the attacker with the next step. When in doubt: give nothing and verify through the official channel.',
  good: 'Rodrigo hangs up at once. IT never asks for passwords by phone: hanging up and reporting to the SOC is right. That was VISHING.',
};

export const TRASH_NOTE = 'A crumpled paper in the trash: "Guest Wi-Fi: Invitados2024 · VPN: vpn.sek.io · user: pedro.soto".';
export const STICKY = {
  text: 'Stuck under Andrés\'s keyboard is a sticky note: "aflores / Andres2024!".',
  choices: ['Use the password to log into his PC and check', 'Remove it and tell IT so Andrés can change it'],
  wrong: 'Using someone else\'s credentials without authorization is unauthorized access, even with good intentions. Nobody could tell what "Andrés" did from what you did.',
  good: 'Good: a written-down password is no longer secret. Remove it, report it, change it. A password manager is better.',
};
export const ROGUE = {
  text: 'Between two racks sits a small black box labeled "DO NOT TOUCH - IT", cabled to the switch. Nobody in IT recognizes it.',
  choices: ["Leave it: it says it's IT's", "Wipe it to see what's on it", 'Unplug it, photograph it and hand it to the SOC as evidence'],
  wrongLeave: 'A label proves nothing: anyone can print one. An unknown device on the network is an incident.',
  wrongWipe: 'Wiping it would destroy the evidence: the SOC needs to analyze it to learn who planted it and what it stole.',
  good: 'It was a network "drop box": a mini computer that gives the attacker remote access. Unplugging it and preserving it as evidence is right.',
};
export const SMISH = {
  wait: "Joaquín's phone buzzes on the table... but first, the video call needs sorting out.",
  text: 'Joaquín: "What about this text? «BancoSeguro: your account will be blocked today. Validate your details at bit.ly/b4nc0-seg»".',
  choices: ['Tell him to tap the link so he keeps his account', "Tell him to ignore it, report it and call the bank's official number"],
  wrong: "Banks don't ask you to validate details by text with shortened links. That's SMISHING: phishing by text message.",
  good: 'Joaquín deletes the message and calls the bank on its usual number: his account is fine. It was SMISHING.',
};

// ─────────────── Simple objects ───────────────
export const FLAVOR = {
  clock: 'The office clock. Every second counts.',
  poster: 'Poster: "THINK BEFORE YOU CLICK. Check the sender, distrust urgency and report to the SOC".',
  poster2: 'Poster: "RANSOMWARE PROTOCOL: 1) Isolate affected machines. 2) Don\'t pay the ransom. 3) Restore from a verified backup. 4) Report to the SOC".',
  lobbyPoster: 'Poster: "Someone following you through the door? Don\'t hold it. Security starts at the entrance".',
  plant: "A well-kept plant... unlike this office's passwords.",
  cooler: 'A water cooler. No time for breaks.',
  sofa: 'A comfy sofa. Not the time to sit down.',
  flowers: 'Blue flowers on a table. Someone takes office decor seriously.',
  rack: 'Servers humming away. Their lights blink nonstop.',
  mug: 'A still-warm cup of coffee. Camila rushed off when she saw her screen.',
  pcAndres: "The monitor is off. Andrés's PC is out for repair.",
  deskAndres: "Andrés's desk is empty.",
  magazines: 'Tech magazines. One cover reads: "90% of attacks start with an email".',
  alarm: 'An emergency light: the system detected malicious activity on the network.',
  award: 'A certificate: "SEK · ISO 27001 Certification".',
  table: "Management's meeting table. There are month-end closing documents on it.",
  execChair: 'A leather armchair. Very elegant.',
  coffee: 'The machine pours an espresso. The cup reads: "Win + L: lock your PC every time you get up".',
  acPanel: 'Room climate control: 22 °C. Availability is security too (CIA triad: Confidentiality, Integrity and Availability).',
  wifiSign: 'Sign: "Guest Wi-Fi · isolated from the corporate network". Never connect company devices to the guest network.',
  cabinet: 'A locked filing cabinet. Confidential papers belong under lock and key, not on a desk.',
  workDesk: "A coworker's desk. The screen is locked: good habit.",
  armchair: 'An armchair. Tempting, but the clock is ticking.',
  execDesk: "Joaquín's desk: tidy, with the screen locked.",
  lamp: "A lamp. It lights things up, but it won't solve incidents.",
};

// ─────────────── Quests (Zelda style: discovered as you progress) ───────────────
// Titles and descriptions don't give away the solution.
export const QUESTS = {
  recepcion: {
    main: true, title: 'First day at reception', desc: 'Luis needs your help with two things before you go up.', unlock: (f) => f.metLuis,
    steps: [
      { label: 'Check the technician who wants to go up', done: (f) => f.intruder },
      { label: 'Check the waiting area', done: (f) => f.usbTaken || f.usb },
      { label: 'Give Luis what you found', show: (f) => f.usbTaken || f.usb, done: (f) => f.usb },
    ],
  },
  subir: {
    main: true, title: 'They need you upstairs', desc: 'Luis cleared the way. The door is at the back of reception.', unlock: () => true,
    steps: [{ label: 'Go up to the office', done: (f) => f.act2 }],
  },
  origin: {
    main: true, title: 'Patient zero', desc: 'Ransomware woke up in the office. Where did it all start?', unlock: (f) => f.act2,
    steps: [
      { label: 'Talk to your scared coworker', done: (f) => f.metCamila },
      { label: 'Check her computer', show: (f) => f.metCamila, done: (f) => f.sawRansom },
      { label: "Find the PIN for Pedro's PC", show: (f) => f.sawRansom, done: (f) => f.pinOk },
      { label: 'Get past two-step verification', show: (f) => f.pinOk, done: (f) => f.mfaOk },
      { label: 'Find the email that started it all', show: (f) => f.mfaOk, done: (f) => f.origin },
    ],
  },
  anzuelo: {
    main: true, title: 'Anatomy of the bait', desc: 'To keep it from happening again, you need to understand the trick.', unlock: (f) => f.origin,
    steps: [{ label: 'Document every phishing sign', done: (f) => f.phishReport }],
  },
  rastros: {
    main: true, title: 'Traces on the network', desc: 'How far did the infection spread?', unlock: (f) => f.phishReport,
    steps: [
      { label: 'Get an access card', done: (f) => f.hasCard },
      { label: 'Enter the server room', done: (f) => f.doorOpen },
      { label: 'Trace the infection from the SIEM', show: (f) => f.doorOpen, done: (f) => f.hosts },
    ],
  },
  llamada: {
    main: true, title: 'An urgent call', desc: 'The unknown machine is in the Management wing.', unlock: (f) => f.hosts,
    steps: [
      { label: 'Go to Management', done: (f) => f.visitedGerencia },
      { label: "Deal with what's happening there", show: (f) => f.visitedGerencia, done: (f) => f.deepfake },
    ],
  },
  contagio: {
    main: true, title: 'Stop the spread', desc: 'Every minute, more machines go down.', unlock: (f) => f.deepfake,
    steps: [
      { label: "Check Joaquín's laptop", done: (f) => f.macGerencia || f.contain },
      { label: 'Isolate ONLY the infected machines', show: (f) => f.macGerencia, done: (f) => f.contain },
    ],
  },
  caja: {
    main: true, title: "Joaquín's safe", desc: 'Some keys are kept for emergencies.', unlock: (f) => f.contain,
    steps: [
      { label: 'Crack the combination', done: (f) => f.sawCipher || f.hasEnvelope },
      { label: 'Open the safe', done: (f) => f.hasEnvelope },
    ],
  },
  tiempo: {
    main: true, title: 'Turning back time', desc: "SEK's files need to come back... clean.", unlock: (f) => f.hasEnvelope,
    steps: [{ label: 'Restore a verified backup', done: (f) => f.restored }],
  },
  informe: {
    main: true, title: 'The final report', desc: 'Someone has to know what happened today.', unlock: (f) => f.restored,
    steps: [{ label: 'Report to the SOC by phone', done: (f) => f.recover }],
  },
  vishing: { title: 'A persistent phone', desc: "The reception phone won't stop ringing." },
  shred: { title: 'Trash with secrets', desc: 'What you throw away talks too.' },
  note: { title: 'Under the keyboard', desc: 'Andrés left more than an empty desk.' },
  rogue: { title: 'Something out of place', desc: "There's something between the racks that doesn't fit." },
  smish: { title: 'An unexpected message', desc: "Joaquín's phone won't stop buzzing." },
};
export const QUEST_ORDER = Object.keys(QUESTS);

// ─────────────── Item cards ───────────────
export const ITEM_INFO = {
  usb: ['Suspicious USB', 'A red flash drive labeled "SALARIES 2025". Too tempting to be a coincidence.'],
  phone: ["Pedro's phone", 'Has the SEK Authenticator app. Pedro allowed its use for the investigation.'],
  card: ['IT card', 'Opens the server room. Someone left it unattended between some boxes.'],
  envelope: ['Emergency credential', 'Sealed envelope with the backup server\'s "break-glass" account.'],
  paper: ['Paper with passwords', 'Wi-Fi and VPN passwords written by hand. This should not exist.'],
};

// ─────────────── Title screen: glossary and credits ───────────────
export const GLOSSARY = [
  ['Phishing', 'Email scam to steal data or install malware.'],
  ['Vishing', 'Phishing by phone: someone poses as support or the bank.'],
  ['Smishing', 'Phishing by SMS, usually with shortened links.'],
  ['Tailgating', 'Slipping in behind someone who has access to a place.'],
  ['Baiting', 'Leaving "bait" (like a USB) for the victim to plug in.'],
  ['MFA', 'Multi-factor authentication: password + something you have.'],
  ['Ransomware', 'Malware that encrypts files and demands a ransom.'],
  ['Deepfake', 'Fake video or voice generated with artificial intelligence.'],
  ['Hash', "A file's fingerprint: change one bit and the hash changes."],
  ['SIEM', 'System that collects and correlates security events.'],
  ['SOC', 'Operations center that monitors and responds to incidents 24/7.'],
  ['Ethical hacker', 'Expert who attacks systems with permission to find flaws.'],
];

export const CREDITS = [
  ['CREATED BY', 'Tomás González'],
  ['IDEA, SCRIPT AND GAME DESIGN', 'Tomás González'],
  ['A PROJECT FOR', 'SEK · Security Ecosystem Knowledge'],
];
