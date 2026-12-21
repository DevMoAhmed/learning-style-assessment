// Chapter 2 "Anmeldung": register the new flat at the Bürgeramt. All words, texts, puzzles and characters.

export const CHAPTER = { n: 2, id: "ch2", title: "Anmeldung", en: "Registration", level: "A1", sub: "Du meldest dich beim Bürgeramt an. Deutsche Bürokratie!" };
export const SURNAME = "Mansour"; // the player character's family name (fictional)

export const MESSAGES = {
  c2_welcome: {
    from: "Frau Schulz", time: "08:10",
    de: "Guten Morgen! Nicht vergessen: Sie müssen sich beim Bürgeramt anmelden. Sie haben heute um 10:30 Uhr einen Termin im Bürgeramt Kreuzberg. Nehmen Sie Ihren Pass mit! Die Wohnungsgeberbestätigung liegt auf dem Esstisch. Viel Erfolg! H. Schulz",
    en: "Good morning! Don't forget: you have to register at the citizens' office. You have an appointment today at 10:30 at the Bürgeramt Kreuzberg. Take your passport! The landlord confirmation is on the dining table. Good luck! H. Schulz",
    step: "c2_msg", next: "c2_docs", star: "c2_msg", words: "c2_msg", go: "Los: Dokumente suchen",
    check: [
      { q: "Wann ist der Termin?", en: "When is the appointment?", opts: ["um 8:10 Uhr", "um 10:30 Uhr", "um 13 Uhr"], a: 1 },
      { q: "Was müssen Sie mitnehmen?", en: "What do you have to take along?", opts: ["den Schlüssel", "das Buch", "den Pass"], a: 2 },
      { q: "Wo liegt die Wohnungsgeberbestätigung?", en: "Where is the landlord confirmation?", opts: ["auf dem Esstisch", "auf dem Sofa", "im Briefkasten"], a: 0 },
    ],
  },
};

export const PASS = {
  rows: [["Familienname / Surname", "MANSOUR"], ["Vornamen / Given names", "{NAME}"], ["Staatsangehörigkeit / Nationality", "ÄGYPTISCH"], ["Geburtsdatum / Date of birth", "14.05.1999"], ["Geburtsort / Place of birth", "KAIRO"], ["Gültig bis / Date of expiry", "02.03.2031"]],
};
export const WGB = {
  title: "Wohnungsgeberbestätigung",
  rows: [["Wohnungsgeberin", "Helga Schulz"], ["Anschrift der Wohnung", "Adalbertstraße 12, 2. OG, 10999 Berlin"], ["Tag des Einzugs", "18.12.2026"], ["Meldepflichtige Person", "{name} Mansour"]],
  sign: "Berlin, 18.12.2026 · H. Schulz",
  q: { q: "Wann sind Sie eingezogen?", en: "When did you move in?", opts: ["am 12.08.2026", "am 18.12.2026", "am 10.12.2026"], a: 1, why: { 0: "12.08. = zwölfter August. Lies „Tag des Einzugs“.", 2: "10.12. = zehnter Dezember. Lies „Tag des Einzugs“." } },
};

export const NUMBER = {
  q: "Was möchten Sie erledigen?", en: "What would you like to get done?",
  opts: [
    { de: "Reisepass beantragen", why: "Du hast schon einen Pass. Du willst dich anmelden.", en: "You already have a passport. You want to register." },
    { de: "Anmeldung einer Wohnung", ok: true },
    { de: "Führerschein umschreiben", why: "Führerschein = driving licence. Heute geht es um die Wohnung.", en: "Driving licence. Today is about the flat." },
    { de: "Abmeldung", why: "Abmeldung = de-registration, wenn man auszieht. Du ziehst ein!", en: "That's for moving out. You are moving in!" },
  ],
  number: "A 47", say: "A siebenundvierzig",
};

export const FORM = {
  title: "Anmeldung bei der Meldebehörde",
  fields: [
    { label: "Familienname", en: "surname", opts: ["{name}", "Mansour", "Schulz"], a: 1, why: { 0: "{name} ist dein Vorname (first name).", 2: "Schulz ist deine Vermieterin!" } },
    { label: "Vorname", en: "first name", opts: ["Mansour", "Ägypten", "{name}"], a: 2, why: { 0: "Mansour ist der Familienname.", 1: "Ägypten ist ein Land." } },
    { label: "Geburtsort", en: "place of birth", opts: ["Ägypten", "Kairo", "Berlin"], a: 1, why: { 0: "Ort = Stadt (city). Ägypten ist das Land.", 2: "Du bist nicht in Berlin geboren. Schau in den Pass." } },
    { label: "Staatsangehörigkeit", en: "nationality", opts: ["ägyptisch", "Ägypten", "Kairo"], a: 0, why: { 1: "Hier steht das Adjektiv, wie im Pass: ägyptisch.", 2: "Kairo ist eine Stadt." } },
    { label: "Familienstand", en: "marital status", opts: ["verheiratet", "ledig", "geschieden"], a: 1, why: { 0: "Bist du verheiratet? Nein. Also: ledig (single).", 2: "geschieden = divorced." } },
    { label: "Tag des Einzugs", en: "moving-in date", opts: ["10:30 Uhr", "18.12.2026", "14.05.1999"], a: 1, why: { 0: "Das ist die Uhrzeit vom Termin.", 2: "Das ist dein Geburtsdatum." } },
    { label: "Neue Wohnung: Straße, Hausnummer", en: "new flat: street, number", opts: ["Adalbertstraße 12", "Kottbusser Tor 12", "Platz 4"], a: 0, why: { 1: "Kottbusser Tor ist die U-Bahn-Station.", 2: "Platz 4 ist hier im Bürgeramt." } },
    { label: "Postleitzahl, Ort", en: "postcode, town", opts: ["030 Berlin", "12 Berlin", "10999 Berlin"], a: 2, why: { 0: "030 ist die Telefon-Vorwahl von Berlin.", 1: "12 ist die Hausnummer." } },
  ],
};

// Waiting-room calls. In German the ones come first: 47 = sieben-und-vierzig.
export const CALLS = [
  { n: "A 41", platz: 2, say: "Die Nummer A einundvierzig, bitte zu Platz zwei." },
  { n: "A 74", platz: 5, say: "Die Nummer A vierundsiebzig, bitte zu Platz fünf.", trap: "Das war A <b>vierundsiebzig</b> (74). Deine Nummer: A <b>siebenundvierzig</b> (47). Im Deutschen kommt die Einer-Zahl zuerst: <b>sieben</b>-und-vierzig." },
  { n: "B 47", platz: 1, say: "Die Nummer B siebenundvierzig, bitte zu Platz eins.", trap: "Hör auf den Buchstaben: <b>B</b> 47. Deine Nummer ist <b>A</b> 47." },
  { n: "A 17", platz: 3, say: "Die Nummer A siebzehn, bitte zu Platz drei.", trap: "siebzehn = 17. Deine Nummer: siebenundvierzig = 47." },
  { n: "A 47", platz: 4, say: "Die Nummer A siebenundvierzig, bitte zu Platz vier.", mine: true },
];
export const PLATZ = { q: "Zu welchem Platz gehst du?", en: "Which counter do you go to?", opts: ["Platz 2", "Platz 4", "Platz 5"], a: 1, why: { 0: "Hör nochmal: „… bitte zu Platz vier.“", 2: "Platz 5 war für A 74." } };

export const BECKER = {
  id: "becker", name: "Herr Becker", role: "Bürgeramt · Platz 4", color: "#1e3a8a", du: false,
  labels: { greet: "grüßen", why: "Anmeldung", docs: "Dokumente", spell: "buchstabieren", bye: "verabschieden" },
  ai: {
    who: "Herr Becker, about 55, clerk (Sachbearbeiter) at the Bürgeramt Friedrichshain-Kreuzberg, counter 4. Correct, a bit dry, but kind. Uses 'Sie'.",
    scene: "It is 10:30. The player has waiting number A 47 and wants to register their new flat (Anmeldung) at Adalbertstraße 12. You need their passport and the Wohnungsgeberbestätigung (the form is already filled in). Ask them to spell their family name (Mansour, letter by letter). At the end you hand over the Meldebescheinigung.",
    goals: { greet: "greets you", why: "says they want to register (sich anmelden)", docs: "gives you passport and documents", spell: "spells their family name letter by letter", bye: "says goodbye" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Tag. Nummer A 47? Bitte nehmen Sie Platz. Was kann ich für Sie tun?", en: "Good day. Number A 47? Please take a seat. What can I do for you?",
      replies: [
        { de: "Guten Tag! Ich möchte mich anmelden.", ok: true, next: "docs", goals: ["greet", "why"] },
        { de: "Ich möchte einen Pass.", why: "You have a passport. Say: 'Ich möchte mich anmelden.' (I'd like to register.)", react: "Einen Pass? Sie haben doch einen, oder?" },
        { de: "Hallo, ich bin A 47.", why: "He knows your number. Say what you want: 'Ich möchte mich anmelden.'", react: "Ja, das sehe ich. Und was möchten Sie?" },
      ],
      accept: ["anmelden", "anmeldung", "wohnung", "melden"], acceptNext: "docs", acceptGoals: ["greet", "why"],
      hint: "Say why you are here: 'Ich möchte mich anmelden.'" },
    docs: { say: "Gut. Ich brauche Ihren Pass und die Wohnungsgeberbestätigung, bitte.", en: "Good. I need your passport and the landlord confirmation, please.",
      replies: [
        { de: "Hier, bitte. Das ist mein Pass und die Bestätigung.", ok: true, next: "spell", goals: ["docs"] },
        { de: "Hier ist meine Fahrkarte.", why: "He needs the passport and the Wohnungsgeberbestätigung, not a ticket.", react: "Eine Fahrkarte? Nein, ich brauche Ihren Pass." },
        { de: "Ich habe keine Zeit.", why: "Be polite and give the documents: 'Hier, bitte.'", react: "Ich auch nicht. Also: den Pass, bitte." },
      ],
      accept: ["hier", "bitte", "pass", "bestätigung"], acceptNext: "spell", acceptGoals: ["docs"],
      hint: "Give the documents: 'Hier, bitte. Mein Pass und die Bestätigung.'" },
    spell: { say: "Danke. Wie schreibt man Ihren Familiennamen? Buchstabieren Sie bitte.", en: "Thanks. How do you write your family name? Please spell it.",
      replies: [
        { de: "M – A – N – S – O – U – R.", ok: true, next: "end", goals: ["spell"] },
        { de: "Mansour.", why: "He wants it letter by letter: M – A – N – S – O – U – R.", react: "Ja … aber wie schreibt man das? Buchstabe für Buchstabe, bitte." },
        { de: "Ich heiße {name}.", why: "That's your first name. Spell the Familienname: M – A – N – S – O – U – R.", react: "Das ist der Vorname. Ich meine den Familiennamen." },
      ],
      acceptRe: "\\bm[\\s,.\\-–]+a[\\s,.\\-–]+n|\\bem[\\s,.\\-–]+a[\\s,.\\-–]+en", acceptNext: "end", acceptGoals: ["spell"],
      hint: "Spell it letter by letter: M – A – N – S – O – U – R (Em – A – En – Es – O – U – Er)." },
    end: { say: "Alles klar. Hier ist Ihre Meldebescheinigung. Bitte gut aufheben!", en: "All right. Here is your registration certificate. Please keep it safe!",
      replies: [
        { de: "Vielen Dank! Auf Wiedersehen!", ok: true, end: true, goals: ["bye"] },
        { de: "Danke schön! Schönen Tag noch!", ok: true, end: true, goals: ["bye"] },
        { de: "Gute Nacht!", why: "It's half past ten in the morning. Say 'Auf Wiedersehen!'", react: "Gute Nacht? Es ist halb elf am Morgen!" },
      ],
      accept: ["wiedersehen", "danke", "tschüss", "tschüs", "schönen tag"], acceptEnd: true, acceptGoals: ["bye"],
      hint: "Say goodbye politely: 'Vielen Dank! Auf Wiedersehen!'" },
  },
};

export const MELDE = {
  title: "Meldebescheinigung", office: "Bürgeramt Friedrichshain-Kreuzberg",
  rows: [["Familienname", "Mansour"], ["Vorname", "{name}"], ["Anschrift", "Adalbertstraße 12, 10999 Berlin"], ["Einzugsdatum", "18.12.2026"], ["Art der Wohnung", "alleinige Wohnung"]],
  note: "Ihre Steuer-Identifikationsnummer (Steuer-ID) kommt in 2 bis 4 Wochen per Post.",
  questions: [
    { q: "Was ist die Meldebescheinigung?", en: "What is the registration certificate?", opts: ["ein Mietvertrag", "ein Papier: Du wohnst offiziell hier", "eine Fahrkarte"], a: 1 },
    { q: "„alleinige Wohnung“ heißt:", en: "'alleinige Wohnung' means:", opts: ["deine einzige Wohnung", "eine Wohnung für eine Person", "eine Ferienwohnung"], a: 0, why: { 1: "Nein: allein-ig = die einzige (only) Wohnung. Nicht: wie viele Personen.", 2: "Ferien = holiday. Das ist dein Zuhause." } },
    { q: "Was kommt per Post?", en: "What comes by mail?", opts: ["die Steuer-ID", "der Pass", "Frau Schulz"], a: 0 },
  ],
};

export const WORDS = {
  c2_msg: [{ id: "anmelden", de: "sich anmelden", en: "to register" }, { id: "termin", de: "der Termin", en: "appointment" }, { id: "buergeramt", de: "das Bürgeramt", en: "citizens' office" }, { id: "pass", de: "der Pass", en: "passport" }],
  c2_docs: [{ id: "wgb", de: "die Wohnungsgeberbestätigung", en: "landlord confirmation" }, { id: "einzug", de: "der Einzug", en: "moving in" }, { id: "esstisch", de: "der Esstisch", en: "dining table" }],
  c2_number: [{ id: "wartenummer", de: "die Wartenummer", en: "queue number" }, { id: "erledigen", de: "erledigen", en: "to get done" }, { id: "abmeldung", de: "die Abmeldung", en: "de-registration" }],
  c2_form: [{ id: "formular", de: "das Formular", en: "form" }, { id: "familienname", de: "der Familienname", en: "surname" }, { id: "vorname", de: "der Vorname", en: "first name" }, { id: "geburtsort", de: "der Geburtsort", en: "place of birth" }, { id: "staatsangehoerigkeit", de: "die Staatsangehörigkeit", en: "nationality" }, { id: "ledig", de: "ledig", en: "single" }, { id: "plz", de: "die Postleitzahl", en: "postcode" }],
  c2_wait: [{ id: "aufrufen", de: "aufrufen", en: "to call (a number)" }, { id: "platz-amt", de: "der Platz", en: "counter / seat" }, { id: "siebenundvierzig", de: "siebenundvierzig", en: "47" }],
  c2_clerk: [{ id: "buchstabieren", de: "buchstabieren", en: "to spell" }, { id: "meldebescheinigung", de: "die Meldebescheinigung", en: "registration certificate" }, { id: "wiedersehen", de: "Auf Wiedersehen!", en: "Goodbye! (polite)" }, { id: "steuer-id", de: "die Steuer-ID", en: "tax ID" }],
};

export const MISSIONS = [
  { id: "c2-spell", de: "Buchstabier deinen Namen laut auf Deutsch (A, Be, Ce, De, E …).", en: "Spell your name out loud in German." },
  { id: "c2-address", de: "Schreib eine Adresse im deutschen Format: Straße Hausnummer, PLZ Ort.", en: "Write an address in German format: street number, postcode town." },
  { id: "c2-numbers", de: "Sag fünf Zahlen zwischen 21 und 99 laut (Einer zuerst: siebenundvierzig).", en: "Say five numbers between 21 and 99 out loud (ones first)." },
];
