// ════════════════════════════════════════════════════════════════════
//  Misión SEK · Contrarreloj — roteiro, enigmas e textos (português do Brasil)
// ════════════════════════════════════════════════════════════════════

export const TIME_LIMIT = 15 * 60;
export const PIN = '1403';
export const SAFE_CODE = '415';

// ─────────────── Atos e objetivos ───────────────
export const ACTS = [
  {
    id: 1, title: 'ATO I · CHEGADA',
    objectives: [
      { id: 'intruder', label: 'VERIFICAR O VISITANTE' },
      { id: 'usb', label: 'NEUTRALIZAR O PENDRIVE SUSPEITO' },
    ],
  },
  {
    id: 2, title: 'ATO II · O SURTO',
    objectives: [
      { id: 'origin', label: 'DESCOBRIR COMO O ATAQUE COMEÇOU' },
      { id: 'phishReport', label: 'DOCUMENTAR OS SINAIS DE PHISHING' },
      { id: 'hosts', label: 'IDENTIFICAR AS MÁQUINAS INFECTADAS' },
    ],
  },
  {
    id: 3, title: 'ATO III · CONTRA-ATAQUE',
    objectives: [
      { id: 'deepfake', label: 'IMPEDIR A FRAUDE NA GERÊNCIA' },
      { id: 'contain', label: 'ISOLAR AS MÁQUINAS INFECTADAS' },
      { id: 'restored', label: 'RESTAURAR UM BACKUP VERIFICADO' },
      { id: 'recover', label: 'INFORMAR O SOC' },
    ],
  },
];

/** Dica exibida conforme o progresso. */
export function hint(f) {
  if (!f.metLuis) return 'Apresente-se ao segurança do balcão.';
  if (!f.intruder) return f.askedId ? 'Consulte o sistema de visitas da recepção.' : 'Fale com o técnico que quer subir.';
  if (!f.usb) return f.usbTaken ? 'Entregue ao Luis o que você encontrou.' : 'Algo brilha entre os sofás da sala de espera...';
  if (!f.act2) return 'Suba para o escritório: a porta fica no fundo da recepção.';
  if (!f.metCamila) return 'Sua colega parece assustada. Fale com ela.';
  if (!f.sawRansom) return 'Verifique o computador da sua colega.';
  if (!f.pinOk) return 'Descubra o PIN do computador do Pedro.';
  if (!f.mfaOk) return f.hasPhone ? 'Digite o código MFA antes que ele expire.' : 'O PC pede um segundo fator. Cadê o celular do Pedro?';
  if (!f.origin) return 'Confira os e-mails do Pedro (e os cabeçalhos).';
  if (!f.phishReport) return 'Documente TODOS os sinais de phishing no PC do Pedro.';
  if (!f.doorOpen) return f.hasCard ? 'Abra a sala de servidores.' : 'Você precisa de um cartão de acesso para a sala de servidores.';
  if (!f.hosts) return 'Consulte o console do SIEM na sala de servidores.';
  if (!f.deepfake) return f.visitedGerencia ? 'Tem algo estranho na videochamada do gerente...' : 'A máquina desconhecida está na ala da Gerência.';
  if (!f.contain) return f.macGerencia ? 'Desconecte do switch SÓ as 3 máquinas infectadas (compare os MACs).' : 'Verifique o notebook do gerente.';
  if (!f.hasEnvelope) return 'Abra o cofre da Gerência: a combinação está cifrada.';
  if (!f.restored) return 'Verifique a integridade dos backups antes de restaurar.';
  return 'Informe o SOC por telefone com dados precisos.';
}

// ─────────────── Introdução ───────────────
export const INTRO = [
  'Segunda-feira, 08:40. Sede corporativa da SEK.',
  'Hoje é o seu primeiro dia na equipe de cibersegurança.',
  'Mas algo não vai bem: o SOC detectou atividade estranha na rede há poucos minutos.',
  'Você tem 15 minutos antes que um possível ataque se espalhe pela empresa inteira. O tempo está correndo!',
];

export const ACT2_INTRO = [
  'Ao entrar no escritório, todos os alarmes disparam.',
  '"ALERTA: RANSOMWARE DETECTADO NA REDE CORPORATIVA."',
];

// ─────────────── Ato I: Recepção ───────────────
export function luisLine(f) {
  if (!f.metLuis) return ['Bom dia. Sou o Luis, da segurança. Que bom que você chegou.', 'Aquele técnico de impressoras está insistindo há um tempão para subir ao escritório. Diz que esqueceu o crachá... Pode me ajudar a ver se ele é mesmo esperado? O sistema de visitas fica no computador do balcão.', 'E mais uma coisa: hoje cedo vi alguém se agachar entre os sofás da sala de espera. Dá uma olhada, por favor.'];
  if (!f.intruder && !f.usbTaken) return ['Conseguiu verificar o técnico? E não esqueça de olhar a sala de espera, entre os sofás.'];
  if (!f.intruder) return ['Ainda falta verificar o técnico: o sistema de visitas fica no computador do balcão.'];
  if (!f.usb) return ['Valeu pela ajuda com o técnico. Encontrou alguma coisa na sala de espera?'];
  return ['Tudo em ordem por aqui. Suba para o escritório, estão precisando de você!'];
}

export const MARCO_ASK = [
  'Oi! Que sorte a minha. Sou o Marco, técnico de impressoras.',
  'Esqueci o crachá na van e preciso ver a impressora do segundo andar. É urgente, posso entrar com você? São só cinco minutinhos...',
];
export const MARCO_CHOICES = ['Claro, entre comigo', 'Primeiro me mostre sua identificação', 'Não posso, fale com o segurança'];

export const VISITOR_SYSTEM = [
  'SISTEMA DE VISITAS · Segunda-feira',
  '',
  'Visitas agendadas hoje:',
  '  10:00  Auditoria ISO 27001 (2 pessoas)',
  '  15:30  Entrevista RH — Sofía Paredes',
  '',
  'Fornecedores de manutenção autorizados:',
  '  • ImpriTec SpA ........ impressoras',
  '  • ClimaSur Ltda ....... climatização',
  '  • LimpiaPro ........... limpeza (sexta)',
  '',
  'Próxima manutenção de impressoras: quinta 09:00',
];

export const MARCO_CONFRONT = ['Marco, você não está agendado e a PrintFix não é nossa fornecedora. Espere aqui enquanto a segurança verifica.', 'Tudo bem, deixo você passar só desta vez', 'Ligue para a PrintFix no número do seu cartão para confirmar'];

export const LOGBOOK = [
  'LIVRO DE VISITAS',
  '',
  '08:02  ImpriTec SpA ... NÃO',
  '08:31  Técnico da PrintFix — sem assinatura',
  '08:33  Pediu a senha do Wi-Fi de visitas',
  '08:35  Perguntou pela "sala de TI"',
  '',
  'Nota do Luis: PrintFix? Nunca ouvi falar.',
];

export const USB_CHOICES = ['Conectar no PC da recepção para ver de quem é', 'Entregar ao Luis sem conectar, para a TI analisar', 'Jogar no lixo'];

// ─────────────── Ato II: Escritório ───────────────
export function camilaLine(f) {
  if (!f.metCamila) return ['Socorro! Sou a Camila, do financeiro. Eu estava lendo a ata e minha tela ficou vermelha com uma caveira...', 'Dê uma olhada no meu computador, tem uma mensagem nele.'];
  if (!f.sawRansom) return ['Olhe o meu computador, por favor. Não sei o que fazer.'];
  if (!f.pinOk) return ['O Pedro me mandou mensagem: "Usem meu PC para investigar, deixei meu celular em cima do arquivo". Saiu correndo para uma reunião.', 'O PC dele tem PIN... ele sempre diz que usa "uma data que nunca esquece".'];
  if (!f.mfaOk) return ['O computador dele também pede um código do celular. Os arquivos ficam ao lado do quadro branco.'];
  if (!f.phishReport) return ['Achou o e-mail? Eu também recebo avisos falsos de encomenda retida...'];
  if (!f.doorOpen) return ['Precisamos ir à sala de servidores. O cartão da TI... eu vi no meio de umas caixas na mesa grande.'];
  if (!f.hosts) return ['O console do SIEM fica na sala de servidores. Lá dá para ver tudo o que acontece na rede.'];
  if (!f.contain) return ['Os cabos de rede de todos os PCs vão para o switch da sala de servidores.', 'Ah, e o seu Joaquín, da Gerência, disse que o notebook dele estava "esquisitíssimo".'];
  if (!f.restored) return ['A TI sempre diz: "Antes de restaurar, confiram se o backup não foi alterado".'];
  if (!f.recover) return ['Meu PC voltou! Já ligou para o SOC? O telefone fica na sala de servidores.'];
  return ['Obrigada! Na próxima vez que eu vir um anexo estranho, vou reportar na hora.'];
}

export const EMAILS = [
  {
    id: 'rrhh', time: '07:58', fromName: 'Recursos Humanos', fromAddr: 'rrhh@sek.io',
    subject: 'Lembrete: treinamento anual',
    body: 'Olá, Pedro:\nLembre-se de concluir o treinamento de segurança na intranet até sexta.\n\nAbraços, RH',
    headers: ['Return-Path: <rrhh@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS', 'Reply-To: rrhh@sek.io'],
    why: 'É do RH, do domínio real sek.io, e os cabeçalhos são válidos (SPF e DKIM PASS).',
  },
  {
    id: 'minuta', time: '08:05', fromName: 'Camila Rojas', fromAddr: 'crojas@sek.io', attachment: 'Minuta_reunion.pdf',
    subject: 'Ata da reunião de sexta',
    body: 'Pedro, segue a ata da reunião com o cliente. Confira os acordos do item 3.\n\nCamila',
    headers: ['Return-Path: <crojas@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS', 'Reply-To: crojas@sek.io'],
    why: 'A Camila é colega, os cabeçalhos são válidos e o PC dela foi infectado DEPOIS (08:15), como vítima.',
  },
  {
    id: 'dhl', time: '08:12', fromName: 'DHL Express', fromAddr: 'avisos@dhl-entregas.info', attachment: 'Factura_DHL_4471.zip',
    subject: 'URGENTE! Encomenda retida: fatura em aberto',
    body: 'Prezado cliente:\nSua encomenda está retida por uma fatura não paga. Baixe e abra o arquivo anexo HOJE para evitar a devolução e uma multa.\n\nDHL Express',
    headers: ['Return-Path: <bounce@mail-x93.ru>', 'SPF: FAIL (dhl-entregas.info)', 'DKIM: none', 'Reply-To: pagos.dhl@protonmail.com', 'Anexo aberto: 08:13 por pedro.soto'],
  },
  {
    id: 'm365', time: '08:25', fromName: 'Microsoft 365', fromAddr: 'no-reply@micros0ft-login.com',
    subject: 'Sua senha expira hoje',
    body: 'Sua senha do Microsoft 365 expira hoje. Clique em "Manter senha" para conservá-la.\n\n[ Manter senha ]',
    headers: ['Return-Path: <x@micros0ft-login.com>', 'SPF: FAIL', 'DKIM: none', 'Link clicado: NÃO'],
    why: 'Também é phishing (domínio "micros0ft-login.com"), mas chegou às 08:25, DEPOIS do início da criptografia (08:15), e ninguém clicou. Não foi a origem.',
  },
  {
    id: 'soporte', time: '08:31', fromName: 'Service Desk', fromAddr: 'soporte@sek.io',
    subject: 'Manutenção programada no sábado',
    body: 'Informamos que no sábado, entre 10:00 e 12:00, haverá uma manutenção programada da VPN.\n\nService Desk de TI',
    headers: ['Return-Path: <soporte@sek.io>', 'SPF: PASS (sek.io)', 'DKIM: PASS'],
    why: 'É informativo, do domínio real, com cabeçalhos válidos, e chegou muito depois do início do ataque.',
  },
];

export const ORIGIN_EXPLAIN = [
  'É esse! O Pedro abriu o anexo às 08:13 e, dois minutos depois, a criptografia começou.',
  'Agora vamos documentar os sinais para o relatório de phishing.',
];

export const PHISH_SIGNALS = [
  { text: 'O domínio do remetente (dhl-entregas.info) não é o oficial', ok: true },
  { text: 'Cria urgência: "abra o arquivo HOJE"', ok: true },
  { text: 'Traz um anexo compactado (.zip) inesperado', ok: true },
  { text: 'Saudação genérica: "Prezado cliente"', ok: true },
  { text: 'Cabeçalhos: SPF FAIL e Reply-To de outro domínio', ok: true },
  { text: 'Chegou em horário comercial', ok: false },
  { text: 'O assunto está escrito em português', ok: false },
];

export const DIAGRAM = [
  'SW-CORE-01 · Mapa de portas',
  '',
  '01  Servidor de backup (BACKUP-SRV)',
  '02  Roteador de Internet',
  '03  PC-PEDRO',
  '04  Impressora',
  '05  PC-CAMILA',
  '06  ▓▓▓▓▓▓▓▓ (mancha de café)',
  '07  PC-ANDRES (na assistência técnica)',
  '08  Wi-Fi de visitantes',
];

export const PORTS = [
  { mac: '3C:52:82:00:01:B1', mbps: 12 },
  { mac: '3C:52:82:A0:77:02', mbps: 35 },
  { mac: '3C:52:82:4B:10:A7', mbps: 96 },
  { mac: '3C:52:82:5E:21:44', mbps: 1 },
  { mac: '3C:52:82:77:C2:05', mbps: 91 },
  { mac: '3C:52:82:1F:9A:3F', mbps: 98 },
  { mac: '— sem link —', mbps: 0 },
  { mac: '3C:52:82:E3:0B:18', mbps: 8 },
];
export const INFECTED_PORTS = [3, 5, 6];

export const SIEM = [
  'SIEM SEK · Correlação de alertas · últimos 30 min',
  '',
  '08:13  PC-PEDRO   wscript.exe ← Factura_DHL_4471.zip',
  '08:14  PC-PEDRO   cifrador.exe  CRÍTICO',
  '08:15  3C:52:82:4B:10:A7 → SMB para 14 máquinas',
  '08:15  PC-CAMILA  arquivos .locked  CRÍTICO',
  '08:16  3C:52:82:77:C2:05 → SMB para 9 máquinas',
  '08:21  HOST DESCONHECIDO  MAC 3C:52:82:1F:9A:3F',
  '       criptografia em massa em curso  CRÍTICO',
  '08:22  Origem física: andar 2, ala GERÊNCIA',
];

export const BACKUPS = [
  { name: 'backup_lunes_06-00', info: '06:00 · 2,1 GB', hash: 'OK · SHA-256 confere com o catálogo' },
  { name: 'backup_lunes_07-00', info: '07:00 · 2,1 GB', hash: 'OK · SHA-256 confere com o catálogo' },
  { name: 'backup_lunes_08-00', info: '08:00 · 2,2 GB', hash: '✗ SHA-256 NÃO confere: alterado 08:18 por cifrador.exe' },
  { name: 'backup_lunes_08-30', info: '08:30 · 2,3 GB', hash: '✗ 312 arquivos .locked detectados' },
];
export const GOOD_BACKUP = 1;

// ─────────────── Participação especial: Pablo Videla, hacker ético ───────────────
export function pabloLine(f, met) {
  const intro = met ? [] : [
    'Sou o Pablo Videla, hacker ético. Invado empresas todos os dias... com permissão, para que os bandidos não façam isso primeiro.',
    'Hoje alguém chegou antes de mim. Vou te dar uma força: vamos pensar como o atacante.',
    'E fique de olho nos detalhes: atacantes vivem de pequenos descuidos. Cada boa prática que você encontrar vale tempo extra.',
  ];
  let tip;
  if (!f.hosts) tip = 'Atacantes adoram se mover via SMB, máquina por máquina. O SIEM daquele console já viu tudo: os logs não mentem.';
  else if (!f.deepfake) tip = 'Se eu fosse o atacante, me esconderia na máquina que ninguém vigia. E no pânico, as pessoas aprovam qualquer coisa... já olhou a Gerência?';
  else if (!f.contain) tip = 'Um nome de máquina dá para falsificar; um MAC no switch, nem tanto. Cruze os MACs do SIEM com os de cada porta.';
  else if (!f.restored) tip = 'Todo ransomware que se preze ataca os backups também. Confira os hashes antes de confiar em qualquer um.';
  else if (!f.recover) tip = 'Quase lá. Um incidente só termina quando é reportado: ligue para o SOC com dados precisos.';
  else tip = 'Mandou bem. Vou pedir você no próximo pentest.';
  return [...intro, tip];
}

// ─────────────── Ato III: Gerência ───────────────
export function joaquinLine(f) {
  if (!f.deepfake) return null;
  if (!f.contain) return ['Você me salvou de transferir 48 milhões para golpistas!', 'E meu notebook está esquisitíssimo desde cedo. Dê uma olhada, por favor: é o que está na mesa de reuniões, com a tela vermelha. Tem uma etiqueta com o MAC embaixo.'];
  if (!f.hasEnvelope) return ['Para restaurar os backups você vai precisar da conta de emergência: está no cofre.', 'Nunca lembro a combinação... deixei cifrada no quadro branco. O método está no meu livro favorito da estante.'];
  return ['Nunca mais aprovo uma transferência sem confirmar por outro canal. Obrigado!'];
}

export const DEEPFAKE = {
  intro: [
    'Joaquín, que bom que você atendeu. Por causa do incidente, precisamos pagar HOJE um novo fornecedor de recuperação de dados.',
    'Transfira 48 milhões para a conta que te mandei no chat. É confidencial: não comente com ninguém, nem com a TI. Estou embarcando num voo.',
  ],
  joaquin: 'Hã... claro, seu Carlos. Já vou abrir o banco...',
  choices: [
    'Deixar ele transferir: é o diretor-geral',
    'Pedir que desligue e ligue para o seu Carlos no número de sempre',
    'Perguntar ao "diretor" se é ele mesmo',
  ],
};
export const DEEPFAKE_WRONG = [
  'O Joaquín chega a digitar os dados... e o banco bloqueia a transferência por suspeita! Foi por pouco.',
  'Uma ordem urgente, confidencial e por um canal incomum é a receita da fraude do CEO. Sempre confirme por outro canal.',
];
export const DEEPFAKE_ASK = ['"Claro que sou eu, Joaquín! Não temos tempo, transfira já."', 'Um deepfake sempre vai dizer que é real. Perguntar não verifica nada.'];
export const DEEPFAKE_WIN = [
  'O Joaquín liga para o celular do seu Carlos... "Transferência? Estou numa reunião em Santiago, eu não te liguei."',
  'A imagem da videochamada distorce e cai. Era um DEEPFAKE: vídeo e voz gerados por inteligência artificial.',
  'Sinais: urgência, sigilo, um canal incomum, um pedido de dinheiro e pequenas falhas na imagem. Confirmar por outro canal barrou o golpe.',
];

// QUATRO · UM · CINCO deslocado +3
export const CIPHER_BOARD = ['TXDWUR', 'XP', 'FLQFR'];
export const CIPHER_SHIFT = 3;
export const BOOK = [
  '"CRIPTOGRAFIA PARA GERENTES"',
  '',
  'Capítulo 1 · A cifra de César',
  '',
  'Júlio César deslocava cada letra',
  'TRÊS posições no alfabeto:',
  '  A → D,  B → E,  C → F ...',
  '',
  'Para decifrar, volte 3 letras.',
  '',
  '(Nota na margem: nunca use isso para',
  ' proteger algo importante!)',
];

// ─────────────── Relatório ao SOC ───────────────
export const REPORT_FIELDS = [
  { label: 'Origem do ataque', options: ['Pendrive achado na recepção', 'E-mail de phishing "DHL" com anexo .zip', 'O técnico falso'], ok: 1 },
  { label: 'Máquinas afetadas', options: ['PC-PEDRO', 'PC-PEDRO e PC-CAMILA', 'PC-PEDRO, PC-CAMILA e PC-GERENCIA'], ok: 2 },
  { label: 'Backup restaurado', options: ['08:30', '08:00', '07:00 (verificado)'], ok: 2 },
  { label: 'Outros incidentes', options: ['Nenhum', 'Tailgating, pendrive isca e fraude com deepfake', 'Só o pendrive'], ok: 1 },
  { label: 'Recomendação', options: ['Punir o Pedro', 'Bloquear dhl-entregas.info, treinar a equipe e revisar acessos', 'Pagar o resgate, por via das dúvidas'], ok: 1 },
];

export const EPILOGUE = [
  '09:05. Os sistemas da SEK voltam a funcionar.',
  'O SOC bloqueou os domínios maliciosos e alertou todos os funcionários.',
  'Marco, o falso técnico, foi identificado pelas câmeras: ele queria instalar um dispositivo na rede.',
  'Pablo Videla, hacker ético, já prepara um simulado para a semana que vem: "Desta vez, o atacante serei eu".',
  'A Diretora Paz, CISO da SEK, liga para você: "Hoje você provou que a melhor defesa é uma pessoa bem treinada. Bem-vindo(a) à equipe."',
];

export const LESSONS = [
  ['🚪 Tailgating', 'Não deixe ninguém entrar sem crachá; verifique as visitas.'],
  ['💾 Pendrive isca', 'Pendrive achado nunca se conecta: entregue à TI.'],
  ['📧 Phishing', 'Confira domínio, urgência, anexos e cabeçalhos (SPF).'],
  ['🔑 Senhas', 'Nunca use dados pessoais, como seu aniversário, num PIN.'],
  ['📱 MFA', 'O segundo fator barra o atacante que só tem a sua senha.'],
  ['🪪 Segurança física', 'Cartões e celulares sem vigilância são uma porta aberta.'],
  ['🎭 Deepfake / BEC', 'Pedidos urgentes de dinheiro: confirme sempre por outro canal.'],
  ['🔌 Contenção', 'Isole SÓ as máquinas infectadas, identificadas pelo MAC.'],
  ['🧮 Integridade', 'Verifique o hash de um backup antes de restaurá-lo.'],
  ['📞 Relatório', 'Informe o SOC com dados concretos e sem culpar ninguém.'],
];

// ─────────────── Boas práticas (missões secundárias, +30 s cada) ───────────────
export const BONUSES = [
  { id: 'vishing', label: 'Desligar a ligação de vishing' },
  { id: 'shred', label: 'Triturar o papel com senhas' },
  { id: 'note', label: 'Tirar o post-it com a senha' },
  { id: 'rogue', label: 'Preservar o dispositivo suspeito' },
  { id: 'smish', label: 'Detectar o SMS de smishing' },
];
export const BONUS_TIME = 30;

export const VISHING = {
  call: ['Oi, aqui é o Rodrigo, do suporte de TI. Estamos migrando as contas por causa do incidente de hoje.', 'Preciso do seu usuário e da sua senha para você não perder o acesso. É rapidinho, pode me passar?'],
  choices: ['Passar usuário e senha', 'Passar só o usuário, por garantia', 'Recusar, desligar e reportar ao SOC'],
  wrong: ['Você acabou de entregar suas credenciais! Isso é VISHING: phishing por telefone.', 'A TI nunca pede senhas, nem por telefone nem por e-mail.'],
  half: 'Até o usuário ajuda o atacante no próximo passo. Na dúvida: não entregue nada e confirme pelo canal oficial.',
  good: 'O Rodrigo desliga na hora. A TI nunca pede senhas por telefone: desligar e reportar ao SOC é o certo. Era VISHING.',
};

export const TRASH_NOTE = 'Um papel amassado no lixo: "Wi-Fi visitantes: Invitados2024 · VPN: vpn.sek.io · usuário: pedro.soto".';
export const STICKY = {
  text: 'Colado embaixo do teclado do Andrés há um post-it: "aflores / Andres2024!".',
  choices: ['Usar a senha para entrar no PC dele e verificar', 'Tirar o post-it e avisar a TI para o Andrés trocar a senha'],
  wrong: 'Usar credenciais alheias sem autorização é acesso indevido, mesmo com boas intenções. E ninguém saberia o que o "Andrés" fez e o que você fez.',
  good: 'Boa: senha anotada já não é secreta. Tire, reporte e troque. Melhor usar um gerenciador de senhas.',
};
export const ROGUE = {
  text: 'Entre dois racks há uma caixinha preta com uma etiqueta "NÃO MEXER - TI", ligada por cabo ao switch. Ninguém da TI a reconhece.',
  choices: ['Deixar: diz que é da TI', 'Formatar para ver o que tem', 'Desconectar, fotografar e entregar ao SOC como evidência'],
  wrongLeave: 'Uma etiqueta não prova nada: qualquer um pode imprimir uma. Um dispositivo desconhecido na rede é um incidente.',
  wrongWipe: 'Formatar apagaria a evidência: o SOC precisa analisá-la para saber quem a colocou e o que ela roubou.',
  good: 'Era um "drop box" de rede: um minicomputador que dá acesso remoto ao atacante. Desconectar e preservar como evidência é o certo.',
};
export const SMISH = {
  wait: 'O celular do Joaquín vibra em cima da mesa... mas primeiro é preciso resolver a videochamada.',
  text: 'Joaquín: "E esse SMS? «BancoSeguro: sua conta será bloqueada hoje. Valide seus dados em bit.ly/b4nc0-seg»".',
  choices: ['Mandar ele abrir o link para não perder a conta', 'Mandar ignorar, reportar e ligar para o número oficial do banco'],
  wrong: 'Bancos não pedem para validar dados por SMS com links encurtados. Isso é SMISHING: phishing por mensagem de texto.',
  good: 'O Joaquín apaga a mensagem e liga para o banco no número de sempre: a conta está ótima. Era SMISHING.',
};

// ─────────────── Objetos simples ───────────────
export const FLAVOR = {
  clock: 'O relógio do escritório. Cada segundo conta.',
  poster: 'Cartaz: "PENSE ANTES DE CLICAR. Confira o remetente, desconfie da urgência e reporte ao SOC".',
  poster2: 'Cartaz: "PROTOCOLO CONTRA RANSOMWARE: 1) Isolar as máquinas afetadas. 2) Não pagar o resgate. 3) Restaurar um backup verificado. 4) Reportar ao SOC".',
  lobbyPoster: 'Cartaz: "Alguém está te seguindo pela porta? Não segure para ele. A segurança começa na entrada".',
  plant: 'Uma planta bem cuidada... ao contrário das senhas deste escritório.',
  cooler: 'Um bebedouro. Não dá tempo para pausas.',
  sofa: 'Um sofá confortável. Não é hora de sentar.',
  flowers: 'Flores azuis sobre uma mesa. Alguém capricha na decoração.',
  rack: 'Servidores funcionando. As luzes piscam sem parar.',
  mug: 'Uma xícara de café ainda morna. A Camila saiu correndo ao ver a tela.',
  pcAndres: 'O monitor está desligado. O PC do Andrés está na assistência técnica.',
  deskAndres: 'A mesa do Andrés está vazia.',
  magazines: 'Revistas de tecnologia. Uma capa diz: "90% dos ataques começam com um e-mail".',
  alarm: 'Uma luz de emergência: o sistema detectou atividade maliciosa na rede.',
  award: 'Um diploma: "SEK · Certificação ISO 27001".',
  table: 'A mesa de reuniões da Gerência. Há documentos do fechamento do mês.',
  execChair: 'Uma poltrona de couro. Muito elegante.',
  coffee: 'A cafeteira serve um espresso. Na xícara está escrito: "Win + L: bloqueie o PC sempre que levantar".',
  acPanel: 'Climatização da sala: 22 °C. Disponibilidade também é segurança (tríade CIA: Confidencialidade, Integridade e Disponibilidade).',
  wifiSign: 'Placa: "Wi-Fi de visitantes · rede isolada da corporativa". Nunca conecte equipamentos da empresa à rede de visitantes.',
  cabinet: 'Um arquivo com chave. Documentos confidenciais ficam trancados, não em cima da mesa.',
  workDesk: 'A mesa de um colega. A tela está bloqueada: bom hábito.',
  armchair: 'Uma poltrona. Tentador, mas o relógio está correndo.',
  execDesk: 'A mesa do Joaquín: organizada e com a tela bloqueada.',
  lamp: 'Uma luminária acesa. Ilumina, mas não resolve incidentes.',
};

// ─────────────── Missões (estilo Zelda: descobertas ao avançar) ───────────────
// Os títulos e descrições não revelam a solução.
export const QUESTS = {
  recepcion: {
    main: true, title: 'Primeiro dia na recepção', desc: 'O Luis precisa da sua ajuda com duas coisas antes de você subir.', unlock: (f) => f.metLuis,
    steps: [
      { label: 'Verifique o técnico que quer subir', done: (f) => f.intruder },
      { label: 'Olhe a sala de espera', done: (f) => f.usbTaken || f.usb },
      { label: 'Entregue ao Luis o que encontrou', show: (f) => f.usbTaken || f.usb, done: (f) => f.usb },
    ],
  },
  subir: {
    main: true, title: 'Estão te esperando lá em cima', desc: 'O Luis liberou o caminho. A porta fica no fundo da recepção.', unlock: () => true,
    steps: [{ label: 'Suba para o escritório', done: (f) => f.act2 }],
  },
  origin: {
    main: true, title: 'O paciente zero', desc: 'Um ransomware despertou no escritório. Onde tudo começou?', unlock: (f) => f.act2,
    steps: [
      { label: 'Fale com sua colega assustada', done: (f) => f.metCamila },
      { label: 'Verifique o computador dela', show: (f) => f.metCamila, done: (f) => f.sawRansom },
      { label: 'Descubra o PIN do PC do Pedro', show: (f) => f.sawRansom, done: (f) => f.pinOk },
      { label: 'Passe pela verificação em duas etapas', show: (f) => f.pinOk, done: (f) => f.mfaOk },
      { label: 'Encontre o e-mail que começou tudo', show: (f) => f.mfaOk, done: (f) => f.origin },
    ],
  },
  anzuelo: {
    main: true, title: 'Anatomia da isca', desc: 'Para não acontecer de novo, é preciso entender o golpe.', unlock: (f) => f.origin,
    steps: [{ label: 'Documente todos os sinais de phishing', done: (f) => f.phishReport }],
  },
  rastros: {
    main: true, title: 'Rastros na rede', desc: 'Até onde a infecção chegou?', unlock: (f) => f.phishReport,
    steps: [
      { label: 'Consiga um cartão de acesso', done: (f) => f.hasCard },
      { label: 'Entre na sala de servidores', done: (f) => f.doorOpen },
      { label: 'Rastreie a infecção pelo SIEM', show: (f) => f.doorOpen, done: (f) => f.hosts },
    ],
  },
  llamada: {
    main: true, title: 'Uma ligação urgente', desc: 'A máquina desconhecida está na ala da Gerência.', unlock: (f) => f.hosts,
    steps: [
      { label: 'Vá até a Gerência', done: (f) => f.visitedGerencia },
      { label: 'Resolva o que está acontecendo lá', show: (f) => f.visitedGerencia, done: (f) => f.deepfake },
    ],
  },
  contagio: {
    main: true, title: 'Cortar o contágio', desc: 'A cada minuto, mais máquinas caem.', unlock: (f) => f.deepfake,
    steps: [
      { label: 'Verifique o notebook do Joaquín', done: (f) => f.macGerencia || f.contain },
      { label: 'Isole SÓ as máquinas infectadas', show: (f) => f.macGerencia, done: (f) => f.contain },
    ],
  },
  caja: {
    main: true, title: 'O cofre do Joaquín', desc: 'Algumas chaves são guardadas para emergências.', unlock: (f) => f.contain,
    steps: [
      { label: 'Decifre a combinação', done: (f) => f.sawCipher || f.hasEnvelope },
      { label: 'Abra o cofre', done: (f) => f.hasEnvelope },
    ],
  },
  tiempo: {
    main: true, title: 'Voltar no tempo', desc: 'Os arquivos da SEK precisam voltar... sãos.', unlock: (f) => f.hasEnvelope,
    steps: [{ label: 'Restaure um backup verificado', done: (f) => f.restored }],
  },
  informe: {
    main: true, title: 'O relatório final', desc: 'Alguém precisa saber o que aconteceu hoje.', unlock: (f) => f.restored,
    steps: [{ label: 'Informe o SOC por telefone', done: (f) => f.recover }],
  },
  vishing: { title: 'Um telefone insistente', desc: 'O telefone da recepção não para de tocar.' },
  shred: { title: 'Lixo com segredos', desc: 'O que vai para o lixo também fala.' },
  note: { title: 'Embaixo do teclado', desc: 'O Andrés deixou mais do que uma mesa vazia.' },
  rogue: { title: 'Algo fora do lugar', desc: 'Entre os racks há algo que não se encaixa.' },
  smish: { title: 'Uma mensagem inesperada', desc: 'O celular do Joaquín não para de vibrar.' },
};
export const QUEST_ORDER = Object.keys(QUESTS);

// ─────────────── Fichas dos itens ───────────────
export const ITEM_INFO = {
  usb: ['Pendrive suspeito', 'Um pendrive vermelho com a etiqueta "SALÁRIOS 2025". Tentador demais para ser coincidência.'],
  phone: ['Celular do Pedro', 'Com o app SEK Authenticator. O Pedro autorizou o uso para a investigação.'],
  card: ['Cartão da TI', 'Abre a sala de servidores. Alguém o deixou sem vigilância entre umas caixas.'],
  envelope: ['Credencial de emergência', 'Envelope lacrado com a conta de emergência "break-glass" do servidor de backup.'],
  paper: ['Papel com senhas', 'Senhas do Wi-Fi e da VPN anotadas à mão. Isso não deveria existir.'],
};

// ─────────────── Tela inicial: glossário e créditos ───────────────
export const GLOSSARY = [
  ['Phishing', 'Golpe por e-mail para roubar dados ou instalar malware.'],
  ['Vishing', 'Phishing por telefone: alguém se passa pelo suporte ou pelo banco.'],
  ['Smishing', 'Phishing por SMS, geralmente com links encurtados.'],
  ['Tailgating', 'Entrar de carona atrás de alguém que tem acesso a um lugar.'],
  ['Baiting', 'Deixar uma "isca" (como um pendrive) para a vítima conectar.'],
  ['MFA', 'Autenticação multifator: senha + algo que você tem.'],
  ['Ransomware', 'Malware que criptografa arquivos e exige um resgate.'],
  ['Deepfake', 'Vídeo ou voz falsos gerados por inteligência artificial.'],
  ['Hash', 'Impressão digital de um arquivo: mudou um bit, muda o hash.'],
  ['SIEM', 'Sistema que reúne e correlaciona os eventos de segurança.'],
  ['SOC', 'Centro de operações que monitora e responde a incidentes 24/7.'],
  ['Hacker ético', 'Especialista que ataca sistemas com permissão para achar falhas.'],
];

export const CREDITS = [
  ['CRIADO POR', 'Tomás González'],
  ['IDEIA, ROTEIRO E GAME DESIGN', 'Tomás González'],
  ['UM PROJETO PARA', 'SEK · Security Ecosystem Knowledge'],
];
