// Chapter 3 "Erster Arbeitstag": first day at the office. Work German: du/Sie, e-mail, coffee, stand-up.

export const CHAPTER = { n: 3, id: "ch3", title: "Erster Arbeitstag", en: "First day at work", level: "A1–A2", sub: "Dein erster Tag im Büro. Deutsch für die Arbeit." };

export const MESSAGES = {
  c3_welcome: {
    from: "Lena Wolf", time: "07:45",
    de: "Hallo {name}, willkommen bei TechCycle! Heute ist dein erster Tag. Bitte melde dich um 9 Uhr am Empfang im Erdgeschoss. Um 10 Uhr haben wir unser Team-Meeting im Raum „Spree“. Übrigens: Bei uns duzen sich alle. Bis gleich! Lena (Teamleiterin Daten)",
    en: "Hi {name}, welcome to TechCycle! Today is your first day. Please check in at reception on the ground floor at 9. At 10 we have our team meeting in room 'Spree'. By the way: everyone says 'du' here. See you soon! Lena (team lead, data)",
    step: "c3_msg", next: "c3_reception", star: "c3_msg", words: "c3_msg", go: "Zum Empfang",
    check: [
      { q: "Wann sollst du am Empfang sein?", en: "When should you be at reception?", opts: ["um 7:45 Uhr", "um 10 Uhr", "um 9 Uhr"], a: 2 },
      { q: "Wie heißt der Raum für das Meeting?", en: "What is the meeting room called?", opts: ["Spree", "Empfang", "Havel"], a: 0 },
      { q: "Was sagst du zu Lena?", en: "What do you say to Lena?", opts: ["„Sie“", "„du“"], a: 1, why: { 0: "„Bei uns duzen sich alle.“ duzen = du sagen." } },
    ],
  },
  c3_murat: {
    from: "Murat", time: "09:41",
    de: "Hey {name}! Ich bin Murat, auch Team Daten. Kaffee vor dem Meeting? Ich bin in der Küche.",
    en: "Hey {name}! I'm Murat, also team data. Coffee before the meeting? I'm in the kitchen.",
  },
};

export const BRANDT = {
  id: "brandt", name: "Frau Brandt", role: "Empfang", color: "#0f766e", du: false,
  labels: { greet: "grüßen", name: "Name", who: "zu wem?", thanks: "danken" },
  ai: {
    who: "Frau Brandt, receptionist at the TechCycle office in Berlin. Friendly, professional, uses 'Sie'.",
    scene: "It is 9:00. A new employee arrives for their first day. Ask their name and who they are here for. Then give them their employee badge (Mitarbeiterausweis) and tell them team Daten sits straight ahead, then left.",
    goals: { greet: "greets you", name: "tells you their name", who: "says they are new or names Lena Wolf / team Daten", thanks: "thanks you" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Morgen! Willkommen bei TechCycle. Wie kann ich Ihnen helfen?", en: "Good morning! Welcome to TechCycle. How can I help you?",
      replies: [
        { de: "Guten Morgen! Ich bin {name} Mansour. Ich bin neu hier.", ok: true, next: "who", goals: ["greet", "name"] },
        { de: "Ich möchte einen Kaffee.", why: "First say who you are: 'Ich bin … Ich bin neu hier.'", react: "Kaffee gibt es in der Küche. Aber wer sind Sie?" },
        { de: "Wo ist die Toilette?", why: "First introduce yourself: 'Guten Morgen! Ich bin …'", react: "Den Gang entlang, links. Und Sie sind …?" },
      ],
      accept: ["ich bin", "ich heiße", "mein name", "heiße"], acceptNext: "who", acceptGoals: ["greet", "name"],
      hint: "Say who you are: 'Guten Morgen! Ich bin … Ich bin neu hier.'" },
    who: { say: "Ah, schön! Heute ist Ihr erster Tag? Zu wem möchten Sie?", en: "Ah, nice! Today is your first day? Who are you here to see?",
      replies: [
        { de: "Zu Lena Wolf, Team Daten.", ok: true, next: "badge", goals: ["who"] },
        { de: "Ja! Ich arbeite im Team Daten.", ok: true, next: "badge", goals: ["who"] },
        { de: "Zu Frau Schulz.", why: "Frau Schulz is your landlady! Your boss is Lena Wolf.", react: "Frau Schulz? Die arbeitet hier nicht." },
      ],
      accept: ["lena", "wolf", "team", "daten"], acceptNext: "badge", acceptGoals: ["who"],
      hint: "Say who you're meeting: 'Zu Lena Wolf, Team Daten.'" },
    badge: { say: "Hier ist Ihr Mitarbeiterausweis. Team Daten sitzt geradeaus, dann links.", en: "Here is your employee badge. Team Daten sits straight ahead, then left.",
      replies: [
        { de: "Vielen Dank!", ok: true, end: true, goals: ["thanks"] },
        { de: "Danke schön, bis später!", ok: true, end: true, goals: ["thanks"] },
        { de: "Rechts?", why: "geradeaus = straight ahead, links = left. Say thank you.", react: "Nein, geradeaus, dann links." },
      ],
      accept: ["danke"], acceptEnd: true, acceptGoals: ["thanks"],
      hint: "Thank her: 'Vielen Dank!'" },
  },
};

export const LENA = {
  id: "lena", name: "Lena", role: "Teamleiterin Daten", color: "#1d4ed8", du: true,
  labels: { greet: "grüßen (du)", feel: "wie geht's?", way: "Weg zur Arbeit", desk: "nach dem Platz fragen" },
  ai: {
    who: "Lena Wolf, 34, team lead of the data team at TechCycle in Berlin. Warm, direct, says 'du' to everyone and wants 'du' back.",
    scene: "It is 9:10, the new team member's first day. Greet them, ask how they are and how they came to work. Their desk and laptop are ready next to you. Remind them: first the IT e-mail, at 10 the stand-up in room Spree.",
    goals: { greet: "greets you using du", feel: "says how they are", way: "says how they came to work", desk: "asks where their desk or place is" },
  },
  first: "start",
  nodes: {
    start: { say: "Hallo {name}! Ich bin Lena. Schön, dass du da bist! Wie geht's dir?", en: "Hi {name}! I'm Lena. Great that you're here! How are you?",
      replies: [
        { de: "Hallo Lena! Gut, danke. Und dir?", ok: true, next: "way", goals: ["greet", "feel"] },
        { de: "Guten Tag, Frau Wolf. Wie geht es Ihnen?", why: "Lena says 'du'. Answer with du: 'Hallo Lena! Gut, danke. Und dir?'", react: "Haha, Frau Wolf! Sag einfach Lena. Wir duzen uns hier." },
        { de: "Ich bin gut.", why: "'Ich bin gut' = 'I am good (at something)'. Say 'Mir geht's gut' or 'Gut, danke.'", react: "Du bist gut? Super! Aber wie geht's dir?" },
      ],
      accept: ["gut", "super", "danke", "geht", "toll"], acceptNext: "way", acceptGoals: ["greet", "feel"],
      hint: "Answer: 'Gut, danke. Und dir?'" },
    way: { say: "Mir geht's auch gut, danke! Wie bist du heute gekommen?", en: "I'm good too, thanks! How did you get here today?",
      replies: [
        { de: "Mit der U-Bahn. Das war einfach.", ok: true, next: "desk", goals: ["way"] },
        { de: "Mit dem Fahrrad.", ok: true, next: "desk", goals: ["way"] },
        { de: "Ich bin gestern.", why: "She asks how (wie) you came: 'Mit der U-Bahn / mit dem Bus / zu Fuß.'", react: "Gestern? Nein, heute! Mit dem Bus? Mit der U-Bahn?" },
      ],
      accept: ["mit", "u-bahn", "bus", "fahrrad", "zu fuß", "s-bahn", "auto"], acceptNext: "desk", acceptGoals: ["way"],
      hint: "Say how you came: 'Mit der U-Bahn.' / 'Mit dem Bus.' / 'Zu Fuß.'" },
    desk: { say: "Prima! Dein Laptop ist schon da. Hast du noch Fragen?", en: "Great! Your laptop is already here. Any questions?",
      replies: [
        { de: "Ja: Wo ist mein Platz?", ok: true, next: "end", goals: ["desk"] },
        { de: "Wo ist mein Schreibtisch?", ok: true, next: "end", goals: ["desk"] },
        { de: "Nein, tschüss!", why: "Ask about your desk: 'Wo ist mein Platz?'", react: "Tschüss? Du fängst doch gerade erst an! Haha." },
      ],
      accept: ["platz", "schreibtisch", "tisch", "wo ist"], acceptNext: "end", acceptGoals: ["desk"],
      hint: "Ask: 'Wo ist mein Platz?'" },
    end: { say: "Hier, direkt neben mir. Lies bitte zuerst die E-Mail von der IT. Um zehn ist unser Stand-up!", en: "Here, right next to me. Please read the IT e-mail first. Stand-up at ten!",
      replies: [{ de: "Alles klar, danke!", ok: true, end: true }, { de: "Super, bis gleich!", ok: true, end: true }],
      accept: [""], acceptEnd: true },
  },
};

export const IT_MAIL = {
  from: "IT-Support", subject: "Dein Zugang",
  de: "Hallo {name}, willkommen! Dein Benutzername ist {user}. Dein Startpasswort ist Willkommen2026. Bitte ändere es heute. Das neue Passwort braucht: mindestens 12 Zeichen, mindestens eine Zahl, einen Großbuchstaben und ein Sonderzeichen (zum Beispiel ! oder -). Bei Fragen: Raum 1.08. Viele Grüße, dein IT-Support",
  en: "Hi {name}, welcome! Your user name is {user}. Your start password is Willkommen2026. Please change it today. The new password needs: at least 12 characters, at least one number, a capital letter and a special character (e.g. ! or -). Questions: room 1.08. Best, your IT support",
  pw: { q: "Welches neue Passwort ist gut?", en: "Which new password is OK?", opts: ["berlin2026", "Kreuzberg-Spree7", "SPREEKREUZBERG", "Kaffee!7"], a: 1,
    why: { 0: "Nur 10 Zeichen, kein Großbuchstabe, kein Sonderzeichen.", 2: "Keine Zahl und kein Sonderzeichen.", 3: "Nur 8 Zeichen. Es braucht mindestens 12." } },
  room: { q: "Wo ist der IT-Support?", en: "Where is IT support?", opts: ["am Empfang", "im Raum Spree", "im Raum 1.08"], a: 2 },
};
export const CALENDAR = {
  rows: [["10:00", "Daily Stand-up", "Raum Spree"], ["12:00", "Mittagessen mit dem Team", "Kantine"], ["14:00", "Einführung: Daten-Plattform", "Raum Havel"], ["16:30", "Feierabend", ""]],
  q: { q: "Was machst du um 14 Uhr?", en: "What do you do at 2 pm?", opts: ["Mittagessen", "die Einführung", "das Stand-up"], a: 1, why: { 0: "Mittagessen ist um 12 Uhr.", 2: "Das Stand-up ist um 10 Uhr." } },
};

export const MURAT = {
  id: "murat", name: "Murat", role: "Data Engineer", color: "#b45309", du: true,
  labels: { greet: "Hallo", order: "Bestellung verstehen", own: "dein Getränk" },
  ai: {
    who: "Murat, 29, data engineer at TechCycle, from Hamburg, funny and relaxed, says 'du'.",
    scene: "Office kitchen, 9:50. You meet the new colleague and ask them to make you a coffee with the machine: a cappuccino without sugar (einen Cappuccino ohne Zucker), because you have to make a quick phone call. Then ask what they drink.",
    goals: { greet: "says hello", order: "repeats or confirms your order (Cappuccino ohne Zucker)", own: "says what they drink" },
  },
  first: "start",
  nodes: {
    start: { say: "Hey {name}! Willkommen im Team! Kannst du mir einen Cappuccino machen? Ohne Zucker, bitte. Ich muss kurz telefonieren.", en: "Hey {name}! Welcome to the team! Can you make me a cappuccino? Without sugar, please. I have to make a quick call.",
      replies: [
        { de: "Hallo Murat! Klar: einen Cappuccino ohne Zucker.", ok: true, next: "own", goals: ["greet", "order"] },
        { de: "Mit Zucker?", why: "Listen again: 'ohne Zucker' = without sugar.", react: "Nein, ohne Zucker! Ich bin schon süß genug. Haha." },
        { de: "Ich trinke keinen Kaffee.", why: "He asks you to make one for him. Say 'Klar!' and repeat the order.", react: "Kein Problem, aber kannst du MIR einen machen? Cappuccino, ohne Zucker." },
      ],
      accept: ["cappuccino", "klar", "ohne zucker", "okay", "gerne", "mach"], acceptNext: "own", acceptGoals: ["greet", "order"],
      hint: "Confirm: 'Klar: einen Cappuccino ohne Zucker.'" },
    own: { say: "Danke! Und was trinkst du?", en: "Thanks! And what do you drink?",
      replies: [
        { de: "Ich trinke einen Tee.", ok: true, end: true, goals: ["own"] },
        { de: "Für mich einen Espresso.", ok: true, end: true, goals: ["own"] },
        { de: "Ich bin ein Kaffee.", why: "'Ich bin' = I am. Say 'Ich trinke …' or 'Für mich …'.", react: "Du bist ein Kaffee? Dann bist du heute sehr wach!" },
      ],
      accept: ["trinke", "für mich", "tee", "kaffee", "espresso", "wasser", "cappuccino"], acceptEnd: true, acceptGoals: ["own"],
      hint: "Say: 'Ich trinke einen Tee.' or 'Für mich einen Espresso.'" },
  },
};

export const COFFEE = {
  drinks: ["Espresso", "Kaffee", "Cappuccino", "Latte macchiato", "Heißes Wasser"], drink: 2,
  sugar: ["ohne Zucker", "wenig Zucker", "viel Zucker"], sug: 0,
  whyDrink: "Murat wollte einen Cappuccino.", whySugar: "Murat hat gesagt: ohne Zucker.",
};

export const STANDUP = {
  intro: { who: "Lena", de: "Guten Morgen, Team! Kurze Runde: Was macht ihr heute? Murat, fang du an.", en: "Good morning, team! Quick round: what are you doing today? Murat, you start." },
  murat: { who: "Murat", de: "Heute baue ich die neue Daten-Pipeline. Um 14 Uhr habe ich einen Termin mit der IT.", en: "Today I'm building the new data pipeline. At 2 pm I have a meeting with IT." },
  q: { q: "Was macht Murat um 14 Uhr?", en: "What is Murat doing at 2 pm?", opts: ["Mittagessen", "einen Termin mit der IT", "die Pipeline bauen"], a: 1, why: { 0: "Er sagt: „Um 14 Uhr habe ich einen Termin mit der IT.“", 2: "Die Pipeline baut er heute. Um 14 Uhr hat er einen Termin." } },
  turn: { who: "Lena", de: "Danke, Murat! Und du, {name}? Was machst du heute?", en: "Thanks, Murat! And you, {name}? What are you doing today?" },
  rule: "Das Verb steht auf <b>Platz 2</b>. Steht „Heute“ vorne, kommt „ich“ nach dem Verb.",
  ruleEn: "The verb is in position 2. If 'Heute' comes first, 'ich' moves after the verb.",
  sentences: [
    { tiles: ["Heute", "lese", "ich", "die Dokumentation."], ok: ["Heute lese ich die Dokumentation.", "Ich lese heute die Dokumentation."], en: "Today I'm reading the documentation." },
    { tiles: ["Dann", "analysiere", "ich", "die Verkaufsdaten."], ok: ["Dann analysiere ich die Verkaufsdaten.", "Ich analysiere dann die Verkaufsdaten."], en: "Then I'm analysing the sales data." },
    { tiles: ["Um 14 Uhr", "habe", "ich", "eine Einführung."], ok: ["Um 14 Uhr habe ich eine Einführung.", "Ich habe um 14 Uhr eine Einführung."], en: "At 2 pm I have an introduction." },
  ],
  end: { who: "Lena", de: "Super, danke! Herzlich willkommen im Team, {name}!", en: "Great, thanks! A warm welcome to the team, {name}!" },
};

export const WORDS = {
  c3_msg: [{ id: "empfang", de: "der Empfang", en: "reception" }, { id: "erdgeschoss", de: "das Erdgeschoss", en: "ground floor" }, { id: "duzen", de: "duzen", en: "to say 'du'" }, { id: "teamleiterin", de: "die Teamleiterin", en: "team lead (f)" }],
  c3_reception: [{ id: "ausweis", de: "der Mitarbeiterausweis", en: "employee badge" }, { id: "geradeaus", de: "geradeaus", en: "straight ahead" }, { id: "links", de: "links", en: "left" }, { id: "neu", de: "Ich bin neu hier.", en: "I'm new here." }],
  c3_lena: [{ id: "wie-gehts", de: "Wie geht's dir?", en: "How are you? (du)" }, { id: "mir-gehts-gut", de: "Mir geht's gut.", en: "I'm fine." }, { id: "schreibtisch", de: "der Schreibtisch", en: "desk" }, { id: "mit-der-ubahn", de: "mit der U-Bahn", en: "by U-Bahn" }],
  c3_desk: [{ id: "passwort", de: "das Passwort", en: "password" }, { id: "zeichen", de: "das Zeichen", en: "character" }, { id: "grossbuchstabe", de: "der Großbuchstabe", en: "capital letter" }, { id: "sonderzeichen", de: "das Sonderzeichen", en: "special character" }, { id: "einfuehrung", de: "die Einführung", en: "introduction / onboarding" }],
  c3_coffee: [{ id: "ohne-zucker", de: "ohne Zucker", en: "without sugar" }, { id: "kueche", de: "die Küche", en: "kitchen" }, { id: "fuer-mich", de: "Für mich …", en: "For me … (ordering)" }],
  c3_meeting: [{ id: "besprechung", de: "die Besprechung", en: "meeting" }, { id: "daten", de: "die Daten", en: "data" }, { id: "analysieren", de: "analysieren", en: "to analyse" }, { id: "feierabend", de: "der Feierabend", en: "end of the workday" }],
};

export const MISSIONS = [
  { id: "c3-day", de: "Sag drei Sätze über deinen Arbeitstag: „Heute … ich …“, „Dann … ich …“, „Um … Uhr … ich …“.", en: "Say three sentences about your workday, verb in position 2." },
  { id: "c3-cal", de: "Schreib deine Termine von morgen auf Deutsch (Uhrzeit + was).", en: "Write tomorrow's appointments in German (time + what)." },
  { id: "c3-words", de: "Benutz heute fünf Büro-Wörter: der Schreibtisch, das Passwort, der Termin, die Besprechung, der Feierabend.", en: "Use five office words today." },
];
