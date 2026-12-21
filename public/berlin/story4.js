// Chapter 4 "Das Konto": open a bank account for the salary. Modal verbs, numbers (IBAN), cash machine, short e-mail.

export const CHAPTER = { n: 4, id: "ch4", title: "Das Konto", en: "The bank account", level: "A2", sub: "Ohne Konto kein Gehalt. Ab zur Bank!" };

export const IBAN = "DE06 1004 0000 1938 4672 05";

export const MESSAGES = {
  c4_welcome: {
    from: "Sabine (Personal)", time: "08:30",
    de: "Hallo {name}, hier ist Sabine aus der Personalabteilung. Für dein Gehalt brauche ich bis Freitag deine IBAN. Du hast noch kein deutsches Konto? Kein Problem! Ich habe dir einen Termin bei der Spreebank gemacht: heute um 11 Uhr bei Frau Neumann. Bitte nimm deinen Pass, deine Meldebescheinigung und deinen Arbeitsvertrag mit. Viele Grüße, Sabine",
    en: "Hi {name}, this is Sabine from HR. For your salary I need your IBAN by Friday. You don't have a German account yet? No problem! I made you an appointment at Spreebank: today at 11 with Frau Neumann. Please take your passport, your registration certificate and your employment contract. Best, Sabine",
    step: "c4_msg", next: "c4_docs", star: "c4_msg", words: "c4_msg", go: "Los: Papiere einpacken",
    check: [
      { q: "Was braucht Sabine bis Freitag?", en: "What does Sabine need by Friday?", opts: ["deinen Pass", "deine IBAN", "deine Adresse"], a: 1, why: { 0: "Den Pass brauchst du für die Bank. Sabine braucht deine IBAN.", 2: "Lies nochmal: „brauche ich bis Freitag deine …“" } },
      { q: "Wann ist der Termin bei der Bank?", en: "When is the bank appointment?", opts: ["am Freitag", "morgen um 11 Uhr", "heute um 11 Uhr"], a: 2, why: { 0: "Freitag ist die Frist für die IBAN. Der Termin ist heute." } },
      { q: "Bei wem ist der Termin?", en: "Who is the appointment with?", opts: ["bei Frau Neumann", "bei Frau Schulz", "bei Sabine"], a: 0 },
    ],
  },
  c4_sabine: {
    from: "Sabine (Personal)", time: "12:40",
    de: "Danke, {name}! Ich habe deine IBAN gespeichert. Dein erstes Gehalt kommt am 30. Januar. Schönen Tag noch!",
    en: "Thanks, {name}! I've saved your IBAN. Your first salary arrives on 30 January. Have a nice day!",
  },
};

// Packing for the bank: pick exactly what Sabine asked for.
export const DOCS = {
  items: [
    { id: "pass", de: "der Reisepass", icon: "ti-id", need: true },
    { id: "ticket", de: "die Fahrkarte", icon: "ti-ticket", why: "Für die Bank brauchst du keine Fahrkarte." },
    { id: "melde", de: "die Meldebescheinigung", icon: "ti-file-certificate", need: true },
    { id: "wgb", de: "die Wohnungsgeberbestätigung", icon: "ti-file-text", why: "Die brauchst du nicht mehr: Jetzt hast du die Meldebescheinigung." },
    { id: "vertrag", de: "der Arbeitsvertrag", icon: "ti-briefcase", need: true },
    { id: "buch", de: "das Buch „Die Bremer Stadtmusikanten“", icon: "ti-book", why: "Das Buch ist schön, aber die Bank braucht es nicht." },
  ],
  missing: "Sabine schreibt: Pass, Meldebescheinigung und Arbeitsvertrag.",
};

export const YILMAZ = {
  id: "yilmaz", name: "Herr Yılmaz", role: "Empfang · Spreebank", du: false,
  labels: { greet: "grüßen", termin: "Termin nennen", name: "Name sagen" },
  ai: {
    who: "Herr Yılmaz, 40, friendly employee at the reception (Empfang) of the Spreebank branch in Berlin-Kreuzberg. Uses Sie.",
    scene: "11:00. A customer arrives. Find out if they have an appointment, ask their name, then send them to Frau Neumann at Beratung 2, at the back on the right.",
    goals: { greet: "greets you", termin: "says they have an appointment (Termin) with Frau Neumann", name: "tells you their name" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Tag! Willkommen bei der Spreebank. Was kann ich für Sie tun?", en: "Hello! Welcome to Spreebank. What can I do for you?",
      replies: [
        { de: "Guten Tag! Ich habe um 11 Uhr einen Termin bei Frau Neumann.", ok: true, next: "name", goals: ["greet", "termin"] },
        { de: "Ich habe einen Termin um Frau Neumann.", why: "um + time, bei + person: 'um 11 Uhr einen Termin bei Frau Neumann'.", react: "Um Frau Neumann? Sie meinen: BEI Frau Neumann?" },
        { de: "Ich möchte Geld.", why: "Say you have an appointment: 'Ich habe um 11 Uhr einen Termin bei Frau Neumann.'", react: "Geld? Haben Sie denn schon ein Konto bei uns?" },
      ],
      accept: ["termin"], acceptNext: "name", acceptGoals: ["greet", "termin"],
      hint: "Say: 'Ich habe um 11 Uhr einen Termin bei Frau Neumann.'" },
    name: { say: "Sehr gut. Wie ist Ihr Name, bitte?", en: "Very good. What's your name, please?",
      replies: [
        { de: "Mein Name ist {name} Mansour.", ok: true, next: "go", goals: ["name"] },
        { de: "{name} Mansour.", ok: true, next: "go", goals: ["name"] },
        { de: "Ich bin 27.", why: "He asks your name (Name), not your age.", react: "Ihren Namen, bitte, nicht Ihr Alter!" },
      ],
      accept: ["mansour", "name", "heiße", "ich bin"], acceptNext: "go", acceptGoals: ["name"],
      hint: "Say: 'Mein Name ist … Mansour.'" },
    go: { say: "Danke! Frau Neumann wartet schon. Gehen Sie bitte nach hinten, rechts: Beratung 2.", en: "Thanks! Frau Neumann is already waiting. Please go to the back, on the right: Beratung 2.",
      replies: [{ de: "Vielen Dank!", ok: true, end: true }, { de: "Danke schön!", ok: true, end: true }],
      accept: [""], acceptEnd: true },
  },
};

export const NEUMANN = {
  id: "neumann", name: "Frau Neumann", role: "Kundenberaterin · Spreebank", du: false,
  labels: { greet: "grüßen", wish: "Wunsch: Konto", docs: "Papiere", job: "Arbeit" },
  ai: {
    who: "Frau Neumann, 45, calm and precise customer adviser (Kundenberaterin) at Spreebank in Berlin. Uses Sie.",
    scene: "11:05, Beratung 2. A new customer sits down. Find out what they want (a current account, Girokonto), check they have their passport and registration certificate with them, and ask where they work. Then say you'll choose an account model together.",
    goals: { greet: "greets you", wish: "says they want to open an account (Konto eröffnen)", docs: "confirms they have the passport and registration certificate (Meldebescheinigung)", job: "says where they work" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Tag! Ich bin Frau Neumann. Setzen Sie sich bitte. Was kann ich für Sie tun?", en: "Hello! I'm Frau Neumann. Please sit down. What can I do for you?",
      replies: [
        { de: "Guten Tag! Ich möchte ein Girokonto eröffnen.", ok: true, next: "docs", goals: ["greet", "wish"] },
        { de: "Ich eröffnen ein Konto möchte.", why: "Modal verb in position 2, the other verb at the END: 'Ich möchte ein Konto eröffnen.'", react: "Wie bitte? Sie möchten … ein Konto eröffnen?" },
        { de: "Ich möchte einen Kredit.", why: "You need a current account for your salary: 'Ich möchte ein Girokonto eröffnen.'", react: "Einen Kredit? Haben Sie denn schon ein Konto bei uns?" },
      ],
      accept: ["konto", "girokonto", "eröffnen"], acceptNext: "docs", acceptGoals: ["greet", "wish"],
      hint: "Say: 'Ich möchte ein Girokonto eröffnen.'" },
    docs: { say: "Gerne! Haben Sie Ihren Pass und Ihre Meldebescheinigung dabei?", en: "Sure! Do you have your passport and your registration certificate with you?",
      replies: [
        { de: "Ja, hier sind mein Pass und meine Meldebescheinigung.", ok: true, next: "job", goals: ["docs"] },
        { de: "Ja, ich habe alles dabei. Hier, bitte.", ok: true, next: "job", goals: ["docs"] },
        { de: "Nein, ich habe nur meine Fahrkarte.", why: "You packed them! Say: 'Ja, hier sind mein Pass und meine Meldebescheinigung.'", react: "Hm, mit einer Fahrkarte kann ich leider kein Konto eröffnen." },
      ],
      accept: ["ja", "hier", "pass", "dabei"], acceptNext: "job", acceptGoals: ["docs"],
      hint: "Say: 'Ja, ich habe alles dabei.'" },
    job: { say: "Danke. Und wo arbeiten Sie?", en: "Thanks. And where do you work?",
      replies: [
        { de: "Ich arbeite bei TechCycle, im Team Daten.", ok: true, next: "end", goals: ["job"] },
        { de: "Bei TechCycle. Ich habe gestern angefangen.", ok: true, next: "end", goals: ["job"] },
        { de: "Ich arbeite in Spree.", why: "Spree is the meeting room (and the river)! Say: 'Ich arbeite bei TechCycle.'", react: "In der Spree? Im Fluss? Das ist aber kalt!" },
      ],
      accept: ["arbeite", "techcycle", "bei", "team"], acceptNext: "end", acceptGoals: ["job"],
      hint: "Say: 'Ich arbeite bei TechCycle.'" },
    end: { say: "Sehr schön. Dann suchen wir jetzt zusammen ein Kontomodell für Sie aus.", en: "Very good. Then let's choose an account model for you together.",
      replies: [{ de: "Gerne!", ok: true, end: true }, { de: "Super, danke.", ok: true, end: true }],
      accept: [""], acceptEnd: true },
  },
};

export const MODELS = {
  cols: ["", "Konto Online", "Konto Basis", "Konto Plus"],
  rows: [
    ["Preis pro Monat", "0,00 €", "3,50 €", "6,90 €"],
    ["Debitkarte", "kostenlos", "inklusive", "inklusive"],
    ["Kreditkarte", "2,50 € / Monat", "nein", "inklusive"],
    ["Beratung in der Filiale", "nein, nur App", "ja", "ja"],
    ["Geld abheben (Automat)", "4-mal im Monat gratis", "immer gratis", "immer gratis"],
  ],
  wish: { de: "Ich möchte nichts bezahlen. Ich mache alles mit dem Handy. Ich brauche nur eine Debitkarte.", en: "I don't want to pay anything. I do everything on my phone. I only need a debit card." },
  q1: { q: "Welches Konto passt zu dir?", en: "Which account fits you?", opts: ["Konto Online", "Konto Basis", "Konto Plus"], a: 0, why: { 1: "Konto Basis kostet 3,50 € pro Monat. Du möchtest nichts bezahlen.", 2: "Konto Plus kostet 6,90 € pro Monat. Das ist zu teuer für dich." } },
  q2: { q: "Wie oft kannst du mit dem Konto Online gratis Geld abheben?", en: "How often can you withdraw cash for free with Konto Online?", opts: ["immer", "4-mal im Monat", "nie"], a: 1, why: { 0: "„immer gratis“ steht bei Basis und Plus. Schau in die Spalte „Konto Online“." } },
};

// Modal verbs: questions and wishes at the adviser's desk.
export const MODAL = {
  rule: "Modalverb (möchten, können, müssen) auf <b>Platz 2</b>, bei Ja/Nein-Fragen auf <b>Platz 1</b>. Das zweite Verb steht ganz am <b>Ende</b>.",
  ruleEn: "The modal verb goes in position 2 (position 1 in yes/no questions). The second verb goes at the very end.",
  sentences: [
    { tiles: ["Ich", "möchte", "das Konto Online", "nehmen."], ok: ["Ich möchte das Konto Online nehmen.", "Das Konto Online möchte ich nehmen."], en: "I'd like to take the online account.", reply: "Gute Wahl! Das ist unser beliebtestes Konto." },
    { tiles: ["Kann", "ich", "mit dem Handy", "bezahlen?"], ok: ["Kann ich mit dem Handy bezahlen?"], en: "Can I pay with my phone?", reply: "Ja, das geht mit unserer App." },
    { tiles: ["Wann", "kann", "ich", "die Karte", "benutzen?"], ok: ["Wann kann ich die Karte benutzen?"], en: "When can I use the card?", reply: "Sofort! Ihre Karte bekommen Sie heute." },
  ],
};

export const CONTRACT = {
  rows: [["Kontomodell", "Konto Online"], ["Kontoinhaber/in", "{name} Mansour"], ["Kontoführung", "0,00 € pro Monat"], ["Startguthaben", "50,00 € (für Neukunden)"], ["Kündigung", "jederzeit, ohne Kosten"]],
  q: { q: "Kannst du das Konto später kündigen?", en: "Can you close the account later?", opts: ["Nein, nie.", "Ja, jederzeit und ohne Kosten.", "Ja, aber es kostet 50 €."], a: 1, why: { 0: "Lies „Kündigung“: jederzeit = any time.", 2: "50 € ist das Startguthaben (welcome credit), keine Gebühr." } },
};

// IBAN listening: the two hidden blocks are read in pairs ("neunzehn achtunddreißig"), like Germans do.
export const IBAN_READ = {
  say: "Hier ist Ihre IBAN: D E null sechs. Zehn null vier. Null null null null. Neunzehn achtunddreißig. Sechsundvierzig zweiundsiebzig. Null fünf.",
  slow: "Ganz langsam: Block vier: eins, neun, drei, acht. Block fünf: vier, sechs, sieben, zwei.",
  blanks: ["1938", "4672"],
};
export const PIN = { code: "7319", say: "Und hier ist Ihre Karte. Ihre PIN ist: sieben, drei, eins, neun. Bitte ändern Sie die PIN gleich am Geldautomaten. Und: Sie bekommen fünfzig Euro Startguthaben!" };

export const ATM = {
  task: { de: "1. Ändere deine PIN. 2. Schau deinen Kontostand an. 3. Nimm deine Karte zurück.", en: "1. Change your PIN. 2. Check your balance. 3. Take your card back." },
  menu: [
    { id: "out", de: "Auszahlung", why: "Auszahlung = Geld abheben (withdraw). Das ist nicht deine Aufgabe." },
    { id: "bal", de: "Kontostand" },
    { id: "pin", de: "PIN ändern" },
    { id: "tr", de: "Überweisung", why: "Überweisung = Geld an jemand anderen schicken (transfer)." },
    { id: "end", de: "Karte zurück" },
  ],
  bal: { q: "Wie viel Geld ist auf deinem Konto?", en: "How much money is in your account?", opts: ["fünfzehn Euro", "fünfzig Euro", "fünfhundert Euro"], a: 1, why: { 0: "fünfzehn = 15. Auf dem Bildschirm steht 50,00 €.", 2: "fünfhundert = 500. Auf dem Bildschirm steht 50,00 €." } },
};

export const MAIL = {
  to: "Sabine Krüger", subject: "Meine IBAN",
  parts: [
    { opts: ["Sehr geehrte Sabine,", "Hallo Sabine,", "Tschüss Sabine,"], a: 1, why: { 0: "Ihr duzt euch: „Hallo Sabine,“. „Sehr geehrte“ nur mit Nachnamen: „Sehr geehrte Frau Krüger,“.", 2: "„Tschüss“ ist für das Ende, nicht für den Anfang." } },
    "\nich ",
    { opts: ["habe", "bin"], a: 0, why: { 1: "eröffnen → Perfekt mit haben: „ich habe … eröffnet“." } },
    " heute ein Konto bei der Spreebank eröffnet. Hier ist meine IBAN:\n",
    { opts: ["DE84 1004 0000 1983 4672 05", "DE06 1004 0000 1938 4672 05", "DE62 1004 0000 1938 4627 05"], a: 1, why: { 0: "Prüf die Zahlen: neunzehn achtunddreißig = 1938, nicht 1983.", 2: "Prüf die Zahlen: sechsundvierzig zweiundsiebzig = 4672, nicht 4627." } },
    "\n",
    { opts: ["Viele Gruß", "Viele Grüße", "Sehr Grüße"], a: 1, why: { 0: "Plural: viele Grüße (der Gruß → die Grüße).", 2: "So sagt man das nicht. Unter Kollegen: „Viele Grüße“." } },
    "\n{name}",
  ],
};

export const WORDS = {
  c4_msg: [{ id: "gehalt", de: "das Gehalt", en: "salary" }, { id: "personalabteilung", de: "die Personalabteilung", en: "HR department" }, { id: "konto", de: "das Konto", en: "bank account" }, { id: "iban", de: "die IBAN", en: "IBAN (account number)" }],
  c4_docs: [{ id: "arbeitsvertrag", de: "der Arbeitsvertrag", en: "employment contract" }, { id: "einpacken", de: "einpacken", en: "to pack" }, { id: "alles-dabei", de: "Ich habe alles dabei.", en: "I have everything with me." }],
  c4_empfang: [{ id: "termin-bei", de: "einen Termin bei … haben", en: "to have an appointment with …" }, { id: "nach-hinten", de: "nach hinten", en: "to the back" }],
  c4_berater: [{ id: "girokonto", de: "das Girokonto", en: "current account" }, { id: "eroeffnen", de: "eröffnen", en: "to open (an account)" }, { id: "ich-moechte", de: "Ich möchte …", en: "I would like …" }, { id: "beratung", de: "die Beratung", en: "advice / consultation" }],
  c4_konto: [{ id: "kostenlos", de: "kostenlos", en: "free of charge" }, { id: "kuendigen", de: "kündigen", en: "to cancel (a contract)" }, { id: "unterschreiben", de: "unterschreiben", en: "to sign" }, { id: "geheimzahl", de: "die Geheimzahl (PIN)", en: "PIN" }, { id: "jederzeit", de: "jederzeit", en: "any time" }],
  c4_atm: [{ id: "geldautomat", de: "der Geldautomat", en: "cash machine" }, { id: "kontostand", de: "der Kontostand", en: "account balance" }, { id: "abheben", de: "Geld abheben", en: "to withdraw cash" }, { id: "ueberweisung", de: "die Überweisung", en: "bank transfer" }],
  c4_mail: [{ id: "viele-gruesse", de: "Viele Grüße", en: "Best regards (informal)" }, { id: "eroeffnet", de: "ich habe … eröffnet", en: "I have opened … (Perfekt)" }],
};

export const MISSIONS = [
  { id: "c4-iban", de: "Lies deine eigene IBAN laut auf Deutsch, in Zweiergruppen (z. B. „neunzehn achtunddreißig“).", en: "Read your own IBAN aloud in German, in pairs of digits." },
  { id: "c4-modal", de: "Sag drei Sätze: „Ich möchte …“, „Ich muss heute …“, „Kann ich …?“ (zweites Verb ans Ende!)", en: "Say three sentences with möchten / müssen / können." },
  { id: "c4-app", de: "Stell deine Banking-App einen Tag lang auf Deutsch.", en: "Switch your banking app to German for a day." },
];
