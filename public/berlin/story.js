// Chapter 1 "Ankunft": all words, texts, puzzles and characters. No code logic here.

export const CHAPTER = { id: "ch1", title: "Ankunft", en: "Arrival", level: "A1" };

// ---------- phone messages ----------
export const MESSAGES = {
  welcome: {
    from: "Frau Schulz", time: "17:02",
    de: "Hallo! Willkommen in Berlin. Ich warte um 18 Uhr vor dem Haus: Adalbertstraße 12. Nehmen Sie die U5 bis Alexanderplatz und dann die U8 bis Kottbusser Tor. Bis später! H. Schulz",
    en: "Hello! Welcome to Berlin. I'll wait at 6 pm in front of the house: Adalbertstraße 12. Take the U5 to Alexanderplatz and then the U8 to Kottbusser Tor. See you later! H. Schulz",
    check: [
      { q: "Wo wartet Frau Schulz?", en: "Where is Frau Schulz waiting?", opts: ["vor dem Haus, Adalbertstraße 12", "am Hauptbahnhof", "im Späti"], a: 0 },
      { q: "Um wie viel Uhr?", en: "At what time?", opts: ["um 8 Uhr", "um 18 Uhr", "um 17 Uhr"], a: 1 },
      { q: "Wo steigst du in die U8 um?", en: "Where do you change to the U8?", opts: ["Kottbusser Tor", "Hauptbahnhof", "Alexanderplatz"], a: 2 },
    ],
  },
  street: {
    from: "Frau Schulz", time: "17:41",
    de: "Sind Sie schon in Kreuzberg? Kaufen Sie doch im Späti etwas ein. Die Läden sind heute zu! Ich stehe vor Nummer 12.",
    en: "Are you in Kreuzberg yet? Why not buy something at the Späti. The shops are closed today! I'm standing in front of number 12.",
  },
};

// ---------- ticket machine ----------
export const TICKET = {
  task: { de: "Deine Aufgabe: <b>eine Fahrt</b> nach Kreuzberg. Du bist <b>erwachsen</b>.", en: "Your task: one trip to Kreuzberg. You are an adult." },
  screens: [
    { id: "type", title: "Fahrkarte wählen", en: "Choose a ticket", opts: [
      { de: "Einzelfahrschein", ok: true },
      { de: "Kurzstrecke", why: "Kurzstrecke = nur 3 Stationen mit der U-Bahn. Kreuzberg ist weiter.", en: "Short trip = only 3 U-Bahn stops. Kreuzberg is further." },
      { de: "4-Fahrten-Karte", why: "Vier Fahrten? Du brauchst nur eine Fahrt.", en: "Four trips? You only need one." },
      { de: "24-Stunden-Karte", why: "Du fährst heute nur einmal. Eine Fahrt = Einzelfahrschein.", en: "You only ride once today. One trip = single ticket." },
    ] },
    { id: "zone", title: "Tarifbereich", en: "Fare zone", opts: [
      { de: "Berlin AB", ok: true },
      { de: "Berlin BC", why: "Hauptbahnhof und Kreuzberg sind in Zone A. BC hat kein A.", en: "Both stations are in zone A. BC has no A." },
      { de: "Berlin ABC", why: "ABC brauchst du zum Flughafen BER. Hier reicht AB.", en: "ABC is for the BER airport. AB is enough here." },
    ] },
    { id: "fare", title: "Tarif", en: "Fare type", opts: [
      { de: "Regeltarif", ok: true },
      { de: "Ermäßigt", why: "Ermäßigt ist für Kinder von 6 bis 14 Jahren. Du bist erwachsen.", en: "Reduced is for children aged 6–14. You are an adult." },
    ] },
  ],
  price: 380, // cents
  coins: [200, 100, 50, 20, 10],
};

// ---------- U-Bahn ride ----------
export const RIDE = [
  { line: "U5", dir: "Hönow", color: "#8B5A2B", target: "Alexanderplatz",
    task: { de: "Steig am <b>Alexanderplatz</b> aus. Dort nimmst du die U8.", en: "Get off at Alexanderplatz. Change to the U8 there." },
    stations: ["Bundestag", "Brandenburger Tor", "Unter den Linden", "Museumsinsel", "Rotes Rathaus", "Alexanderplatz"],
    extra: { Alexanderplatz: "Übergang zur U2, U8 und zur S-Bahn." } },
  { line: "U8", dir: "Hermannstraße", color: "#2563EB", target: "Kottbusser Tor",
    task: { de: "Fahr bis <b>Kottbusser Tor</b>.", en: "Ride to Kottbusser Tor." },
    stations: ["Jannowitzbrücke", "Heinrich-Heine-Straße", "Moritzplatz", "Kottbusser Tor"],
    extra: { "Kottbusser Tor": "Übergang zur U1 und U3." } },
];
export const TRANSFER = {
  q: "Umsteigen am Alexanderplatz. Welche U8 nimmst du?", en: "Changing at Alexanderplatz. Which U8 do you take?",
  hint: "Kreuzberg ist im Süden von Berlin.", hintEn: "Kreuzberg is in the south of Berlin.",
  opts: [
    { de: "U8 Richtung Hermannstraße (Süden)", ok: true },
    { de: "U8 Richtung Wittenau (Norden)", why: "Wittenau ist im Norden. Kreuzberg ist im Süden.", en: "Wittenau is north. Kreuzberg is south." },
  ],
};

// ---------- Späti ----------
export const SHOP = {
  list: [
    { id: "water", de: "1 Flasche Wasser", need: 1 },
    { id: "croissant", de: "2 Croissants", need: 2 },
    { id: "sim", de: "1 SIM-Karte", need: 1, atCounter: true },
  ],
  shelf: [
    { de: "die Milch", en: "milk" }, { de: "die Tomaten", en: "tomatoes" },
    { de: "die Bohnen", en: "beans" }, { de: "die Sardinen", en: "sardines" },
  ],
  howMany: { q: "Wie viele Croissants nimmst du?", en: "How many croissants do you take?", opts: ["eins", "zwei", "drei"], a: 1 },
  total: { q: "Can hat gesagt, wie viel es kostet. Was zahlst du?", en: "Can said the price. What do you pay?", opts: ["13,28 €", "30,28 €", "13,82 €"], a: 0, say: "Das macht dreizehn Euro achtundzwanzig." },
};

// ---------- characters ----------
// Scripted fallback: nodes with replies (one or more ok) and accepted keywords for typed/spoken answers.
// AI mode: the same opening line, then Gemini plays the persona until all goals are done.
export const CAN = {
  id: "can", name: "Can", role: "Späti", color: "#166534", du: true,
  ai: {
    who: "Can, about 30, owner of a Späti (late-night kiosk) on Adalbertstraße in Berlin-Kreuzberg. Relaxed, friendly, a bit funny, says 'du'.",
    scene: "The player stands at your counter with 1 bottle of water (0,89 €) and 2 croissants (1,20 € each). They also need a prepaid SIM card (9,99 €), which is behind your counter. Total with SIM: 13,28 €.",
    goals: { greet: "greets you", sim: "asks for a SIM card in German", pay: "says how they pay (bar or mit Karte)", bye: "says goodbye" },
  },
  first: "start",
  nodes: {
    start: { say: "Hallo! Na, alles gut? Ist das alles?", en: "Hi! All good? Is that everything?",
      replies: [
        { de: "Hallo! Nein, ich brauche noch eine SIM-Karte.", ok: true, next: "sim", goals: ["greet", "sim"] },
        { de: "Ja, das ist alles. Tschüss!", why: "Look at your list: you still need a SIM card.", react: "Okay … und was steht noch auf deiner Liste?" },
        { de: "Ich bin eine SIM-Karte.", why: "'Ich bin …' = 'I am …'. Say 'Ich brauche …' (I need …).", react: "Haha, du bist eine SIM-Karte? Was brauchst du?" },
      ],
      accept: ["sim", "karte", "handy"], acceptNext: "sim", acceptGoals: ["greet", "sim"],
      hint: "Ask for a SIM card: 'Ich brauche eine SIM-Karte.'" },
    sim: { say: "Klar, Prepaid für 9,99 Euro. Das macht dreizehn Euro achtundzwanzig. Bar oder mit Karte?", en: "Sure, prepaid for €9.99. That's €13.28. Cash or card?",
      replies: [
        { de: "Mit Karte, bitte.", ok: true, next: "bye", goals: ["pay"] },
        { de: "Bar, bitte.", ok: true, next: "bye", goals: ["pay"] },
        { de: "Ich heiße Karte.", why: "'Ich heiße' = 'my name is'. Say 'Mit Karte, bitte.'", react: "Freut mich, Karte! Aber: bar oder mit Karte?" },
      ],
      accept: ["karte", "bar", "cash", "kreditkarte", "ec"], acceptNext: "bye", acceptGoals: ["pay"],
      hint: "Say how you pay: 'Mit Karte, bitte.' or 'Bar, bitte.'" },
    bye: { say: "Super, danke! Willkommen in Kreuzberg. Bis bald!", en: "Great, thanks! Welcome to Kreuzberg. See you soon!",
      replies: [
        { de: "Danke! Tschüss!", ok: true, end: true, goals: ["bye"] },
        { de: "Bis bald, Can!", ok: true, end: true, goals: ["bye"] },
        { de: "Guten Morgen!", why: "It's evening and you're leaving: say 'Tschüss!' or 'Bis bald!'", react: "Morgen? Es ist Abend! Haha." },
      ],
      accept: ["tschüss", "tschüs", "ciao", "bis bald", "wiedersehen", "danke", "bye"], acceptEnd: true, acceptGoals: ["bye"],
      hint: "Say goodbye: 'Tschüss!' or 'Bis bald!'" },
  },
};

export const SCHULZ = {
  id: "schulz", name: "Frau Schulz", role: "Vermieterin", color: "#7c3aed", du: false,
  ai: {
    who: "Frau Helga Schulz, 68, landlady of Adalbertstraße 12 in Berlin-Kreuzberg. Warm but correct, a bit curious. Uses 'Sie' (formal) and expects 'Sie' back.",
    scene: "You meet the new tenant in front of the house at 18:00. You want to know who they are before you show the flat on the 2nd floor.",
    goals: { greet: "greets you politely", name: "tells you their name", origin: "says where they come from", job: "says what work they do" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Abend! Sind Sie der neue Mieter?", en: "Good evening! Are you the new tenant?",
      replies: [
        { de: "Guten Abend! Ja, ich bin {name}.", ok: true, next: "origin", goals: ["greet", "name"] },
        { de: "Hallo! Ja, ich heiße {name}.", ok: true, next: "origin", goals: ["greet", "name"] },
        { de: "Ja. Und du?", why: "Frau Schulz uses 'Sie'. With her, don't say 'du'.", react: "Oh … wir sagen hier „Sie“. Wie heißen Sie?" },
      ],
      accept: ["ich bin", "ich heiße", "heiße", "mein name"], acceptNext: "origin", acceptGoals: ["greet", "name"],
      hint: "Say your name: 'Ja, ich bin …' or 'Ich heiße …'" },
    origin: { say: "Freut mich! Ich bin Frau Schulz. Woher kommen Sie?", en: "Nice to meet you! I'm Frau Schulz. Where are you from?",
      replies: [
        { de: "Ich komme aus Ägypten.", ok: true, next: "job", goals: ["origin"] },
        { de: "Ich komme aus Kairo.", ok: true, next: "job", goals: ["origin"] },
        { de: "Ich wohne aus Ägypten.", why: "'wohnen' = to live. For origin say 'Ich komme aus …'.", react: "Sie wohnen aus …? Ah, Sie kommen aus Ägypten?" },
      ],
      accept: ["komme aus", "aus ägypten", "aus kairo", "aus egypt"], acceptNext: "job", acceptGoals: ["origin"],
      hint: "Say where you come from: 'Ich komme aus …'" },
    job: { say: "Ah, schön! Und was machen Sie beruflich?", en: "Ah, nice! And what do you do for work?",
      replies: [
        { de: "Ich arbeite als Datenanalyst.", ok: true, next: "end", goals: ["job"] },
        { de: "Ich bin Datenanalyst bei TechCycle.", ok: true, next: "end", goals: ["job"] },
        { de: "Ich bin Arbeit.", why: "'Ich bin Arbeit' = 'I am work'. Say 'Ich arbeite als …'.", react: "Sie sind … Arbeit? Was ist Ihr Beruf?" },
      ],
      accept: ["arbeite", "analyst", "entwickler", "ingenieur", "beruf", "ich bin"], acceptNext: "end", acceptGoals: ["job"],
      hint: "Say your job: 'Ich arbeite als …' / 'Ich bin …'" },
    end: { say: "Toll! Kommen Sie, die Wohnung ist im zweiten Stock.", en: "Great! Come, the flat is on the second floor.",
      replies: [{ de: "Danke, gerne!", ok: true, end: true }, { de: "Super, danke!", ok: true, end: true }],
      accept: [""], acceptEnd: true },
  },
};

export const SCHULZ_FLAT = {
  say: "So, das ist Ihre Wohnung. Oh nein … der Schlüssel ist im Schlüsselkasten! Der alte Mieter, Jonas, hat den Code versteckt. Auf dem Tisch liegt sein Zettel.",
  en: "So, this is your flat. Oh no … the key is in the key box! The old tenant, Jonas, hid the code. His note is on the table.",
  ai: {
    who: "Frau Helga Schulz, 68, the landlady. Uses 'Sie'. She is in the flat with the new tenant.",
    scene: "The flat key is locked in a key box (Schlüsselkasten) with a 3-digit code. Clues: Jonas' note on the table; the code digits are: 1) how many animals go to Bremen in the book on the shelf (Die Bremer Stadtmusikanten), 2) the hour on the wall clock, 3) Jonas' mailbox number in his e-mail on the laptop. Give only small hints in simple German, never the digits themselves.",
    goals: { ask: "asks you a question in German" },
  },
  hints: [
    { q: "Wo ist der Zettel?", a: "Auf dem Tisch, neben dem Laptop." },
    { q: "Ich verstehe das Buch nicht.", a: "Lesen Sie langsam. Zählen Sie die Tiere: Esel, Hund …" },
    { q: "Wie spät ist es auf der Uhr?", a: "Schauen Sie auf den kleinen Zeiger. Nur die Stunde!" },
    { q: "Wo ist die E-Mail?", a: "Jonas hat den Laptop hier gelassen. Er steht auf dem Tisch." },
  ],
};

// ---------- the flat ----------
export const NOTE = {
  de: ["Hallo, neuer Mieter!", "Der Code für den Schlüsselkasten hat drei Zahlen:", "1. Wie viele Tiere gehen nach Bremen? (Das Buch im Regal)", "2. Wie spät ist es? (Die Uhr. Nur die Stunde!)", "3. Die Nummer von meinem Briefkasten. (Meine E-Mail im Laptop)", "Viel Glück! Jonas"],
  en: ["Hello, new tenant!", "The code for the key box has three numbers:", "1. How many animals go to Bremen? (The book on the shelf)", "2. What time is it? (The clock. Only the hour!)", "3. The number of my mailbox. (My e-mail on the laptop)", "Good luck! Jonas"],
};
export const CLOCK = { q: "Wie spät ist es?", en: "What time is it?", h: 7, opts: ["Es ist sieben Uhr.", "Es ist halb sieben.", "Es ist Viertel nach sieben.", "Es ist elf Uhr."], a: 0, digit: 7 };
export const EMAIL = {
  from: "Jonas Weber", subject: "Die Wohnung",
  de: "Hallo! Willkommen in meiner alten Wohnung. Ich wohne jetzt in Hamburg. Eine Bitte: Meine Post kommt noch in den Briefkasten. Mein Briefkasten hat die Nummer neun. Können Sie mir die Briefe schicken? Danke und viele Grüße, Jonas",
  en: "Hi! Welcome to my old flat. I live in Hamburg now. One request: my mail still arrives in the mailbox. My mailbox is number nine. Could you send me the letters? Thanks and best wishes, Jonas",
  q: "Welche Nummer hat Jonas' Briefkasten?", qEn: "Which number is Jonas' mailbox?", opts: ["neunzehn (19)", "neun (9)", "neunzig (90)"], a: 1, digit: 9,
};
export const CODE = "479";

// ---------- the book: Die Bremer Stadtmusikanten (Grimm, public domain), retold at A1 ----------
export const BOOK = {
  title: "Die Bremer Stadtmusikanten", author: "nach den Brüdern Grimm", level: "A1",
  original: "Es hatte ein Mann einen Esel, der schon lange Jahre die Säcke unverdrossen zur Mühle getragen hatte, dessen Kräfte aber nun zu Ende gingen, so daß er zur Arbeit immer untauglicher ward.",
  originalNote: "Der echte erste Satz, Brüder Grimm, 1819 (gemeinfrei). Schwer! Deshalb lesen wir eine leichte Version.",
  pages: [
    "Ein Esel ist alt. Er kann nicht mehr gut arbeiten. Sein Herr will ihn nicht mehr. Der Esel denkt: „Ich gehe nach Bremen. Dort werde ich Stadtmusikant.“",
    "Auf dem Weg trifft er einen Hund. Der Hund ist auch alt und müde. „Komm mit nach Bremen!“, sagt der Esel. Dann treffen sie eine Katze und einen Hahn. Die Katze und der Hahn kommen auch mit.",
    "In der Nacht sind die Tiere im Wald. Sie sehen ein Licht. Es ist ein Haus. Im Haus sitzen Räuber am Tisch. Sie essen und trinken.",
    "Die Tiere haben einen Plan. Der Hund steht auf dem Esel, die Katze steht auf dem Hund, und der Hahn steht auf der Katze. Dann machen sie Musik: Der Esel schreit, der Hund bellt, die Katze miaut, und der Hahn kräht.",
    "Die Räuber haben Angst und laufen weg. Die Tiere essen und schlafen im Haus. Es gefällt ihnen dort. Sie gehen nie nach Bremen.",
  ],
  questions: [
    { q: "Wohin will der Esel gehen?", en: "Where does the donkey want to go?", opts: ["nach Berlin", "nach Bremen", "nach Hamburg"], a: 1 },
    { q: "Was will der Esel in Bremen werden?", en: "What does the donkey want to become in Bremen?", opts: ["Bäcker", "Räuber", "Stadtmusikant"], a: 2 },
    { q: "Wer sitzt im Haus am Tisch?", en: "Who sits at the table in the house?", opts: ["Räuber", "Musikanten", "Kinder"], a: 0 },
    { q: "Wie viele Tiere gehen nach Bremen? Schreib die Zahl als Wort.", en: "How many animals go to Bremen? Write the number as a word.", type: true, answers: ["vier"], digit: 4 },
  ],
  glossary: {
    ein: "a", eine: "a", einen: "a", esel: "donkey", ist: "is", alt: "old", er: "he", kann: "can", nicht: "not", mehr: "more / any more", gut: "well, good",
    arbeiten: "to work", sein: "his", herr: "master", will: "wants", ihn: "him", denkt: "thinks", ich: "I", gehe: "go", nach: "to (a city)", bremen: "Bremen (city)",
    dort: "there", werde: "will become", stadtmusikant: "town musician", auf: "on", dem: "the", weg: "way (auf dem Weg = on the way)", trifft: "meets",
    hund: "dog", der: "the", auch: "also", und: "and", müde: "tired", komm: "come", mit: "with / along", sagt: "says", dann: "then", treffen: "meet",
    sie: "they", katze: "cat", hahn: "rooster", die: "the", kommen: "come", in: "in", nacht: "night", sind: "are", tiere: "animals", im: "in the", wald: "forest",
    sehen: "see", licht: "light", es: "it", haus: "house", sitzen: "sit", räuber: "robbers", am: "at the", tisch: "table", essen: "eat", trinken: "drink",
    haben: "have", plan: "plan", steht: "stands", machen: "make", musik: "music", schreit: "brays / shouts", bellt: "barks", miaut: "meows", kräht: "crows",
    angst: "fear (Angst haben = be afraid)", laufen: "run", schlafen: "sleep", gefällt: "pleases (es gefällt ihnen = they like it)", ihnen: "them", nie: "never",
    gehen: "go", wohin: "where to", was: "what", wer: "who", wie: "how", viele: "many", "machen sie": "they make",
  },
};

// ---------- words collected per scene (go to the in-game phone) ----------
export const WORDS = {
  message: [
    { id: "warten", de: "warten", en: "to wait" }, { id: "haus", de: "das Haus", en: "house" },
    { id: "umsteigen", de: "umsteigen", en: "to change (trains)" }, { id: "bis-spaeter", de: "Bis später!", en: "See you later!" },
  ],
  ticket: [
    { id: "fahrkarte", de: "die Fahrkarte", en: "ticket" }, { id: "einzelfahrschein", de: "der Einzelfahrschein", en: "single ticket" },
    { id: "tarifbereich", de: "der Tarifbereich", en: "fare zone" }, { id: "ermaessigt", de: "ermäßigt", en: "reduced (fare)" },
    { id: "erwachsen", de: "erwachsen", en: "adult" }, { id: "zahlen", de: "zahlen", en: "to pay" }, { id: "rueckgeld", de: "das Rückgeld", en: "change (money)" },
  ],
  validate: [{ id: "entwerten", de: "entwerten", en: "to validate (a ticket)" }, { id: "gleis", de: "das Gleis", en: "platform / track" }, { id: "ausgang", de: "der Ausgang", en: "exit" }],
  ride: [
    { id: "naechste-station", de: "nächste Station", en: "next stop" }, { id: "aussteigen", de: "aussteigen", en: "to get off" },
    { id: "zurueckbleiben", de: "Zurückbleiben, bitte!", en: "Stand back, please!" }, { id: "uebergang", de: "der Übergang", en: "connection / transfer" },
    { id: "richtung", de: "die Richtung", en: "direction" }, { id: "sueden", de: "der Süden", en: "south" },
  ],
  shop: [
    { id: "wasser", de: "das Wasser", en: "water" }, { id: "flasche", de: "die Flasche", en: "bottle" }, { id: "zitrone", de: "die Zitrone", en: "lemon" },
    { id: "milch", de: "die Milch", en: "milk" }, { id: "brauchen", de: "brauchen", en: "to need" }, { id: "bar", de: "bar", en: "in cash" },
    { id: "mit-karte", de: "mit Karte", en: "by card" }, { id: "das-macht", de: "Das macht …", en: "That comes to …" },
  ],
  schulz: [
    { id: "mieter", de: "der Mieter", en: "tenant" }, { id: "vermieterin", de: "die Vermieterin", en: "landlady" },
    { id: "woher", de: "Woher kommen Sie?", en: "Where are you from?" }, { id: "beruflich", de: "Was machen Sie beruflich?", en: "What do you do for work?" },
    { id: "wohnung", de: "die Wohnung", en: "flat" }, { id: "stock", de: "der Stock", en: "floor (storey)" },
  ],
  flat: [
    { id: "schluessel", de: "der Schlüssel", en: "key" }, { id: "zettel", de: "der Zettel", en: "note" }, { id: "uhr", de: "die Uhr", en: "clock / o'clock" },
    { id: "briefkasten", de: "der Briefkasten", en: "mailbox" }, { id: "regal", de: "das Regal", en: "shelf" },
  ],
  book: [
    { id: "esel", de: "der Esel", en: "donkey" }, { id: "hund", de: "der Hund", en: "dog" }, { id: "katze", de: "die Katze", en: "cat" },
    { id: "hahn", de: "der Hahn", en: "rooster" }, { id: "raeuber", de: "der Räuber", en: "robber" }, { id: "angst-haben", de: "Angst haben", en: "to be afraid" },
  ],
};

// ---------- real-life missions (end of chapter) ----------
export const MISSIONS = [
  { id: "list", de: "Schreib deine nächste Einkaufsliste auf Deutsch (mindestens 3 Dinge).", en: "Write your next shopping list in German (at least 3 things)." },
  { id: "intro", de: "Sag laut, wer du bist: Name, woher, Beruf. Drei Sätze, drei Mal.", en: "Say out loud who you are: name, where from, job. Three sentences, three times." },
  { id: "phone", de: "Stell dein Handy einen Tag auf Deutsch.", en: "Switch your phone to German for one day." },
];
