import { settings } from '../settings.js';
import * as ES from './story.es.js';
import * as EN from './story.en.js';
import * as PT from './story.pt.js';

// Guion del juego en el idioma elegido (story.es.js / story.en.js / story.pt.js tienen las mismas exportaciones).
const S = { es: ES, en: EN, pt: PT }[settings.lang] ?? ES;

export const { TIME_LIMIT, PIN, SAFE_CODE, ACTS, hint, INTRO, ACT2_INTRO, luisLine, MARCO_ASK, MARCO_CHOICES, VISITOR_SYSTEM, MARCO_CONFRONT, LOGBOOK, USB_CHOICES, camilaLine, EMAILS, ORIGIN_EXPLAIN, PHISH_SIGNALS, DIAGRAM, PORTS, INFECTED_PORTS, SIEM, BACKUPS, GOOD_BACKUP, pabloLine, joaquinLine, DEEPFAKE, DEEPFAKE_WRONG, DEEPFAKE_ASK, DEEPFAKE_WIN, CIPHER_BOARD, CIPHER_SHIFT, BOOK, REPORT_FIELDS, EPILOGUE, LESSONS, BONUSES, BONUS_TIME, VISHING, TRASH_NOTE, STICKY, ROGUE, SMISH, FLAVOR, QUESTS, QUEST_ORDER, ITEM_INFO, GLOSSARY, CREDITS } = S;
