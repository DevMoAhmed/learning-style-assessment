// Chapter 8 "Jetzt hilfst du": your cousin Karim arrives and you teach him. Everything from chapters 1 to 7 comes back, mixed.

export const CHAPTER = { n: 8, id: "ch8", title: "Jetzt hilfst du", en: "Now you help", level: "B1", sub: "Dein Cousin Karim kommt nach Berlin. Du erklärst ihm die Stadt, auf Deutsch." };

export const MESSAGES = {
  c8_welcome: {
    from: "Karim", time: "11:20",
    de: "Hallo {name}! Ich bin gerade gelandet und so aufgeregt! In einer halben Stunde bin ich am Hauptbahnhof. Kannst du mich dort abholen? Mein Koffer ist sehr schwer. Und bitte sprich nur Deutsch mit mir: Ich habe sechs Monate gelernt, aber ich vergesse immer alles. Bis gleich! Karim",
    en: "Hi {name}! I've just landed and I'm so excited! In half an hour I'll be at the main station. Can you pick me up there? My suitcase is very heavy. And please speak only German with me: I've been learning for six months, but I always forget everything. See you soon! Karim",
    step: "c8_msg", next: "c8_station", star: "c8_msg", words: "c8_msg", go: "Karim am Bahnhof treffen",
    check: [
      { q: "Wann ist Karim am Hauptbahnhof?", en: "When will Karim be at the main station?", opts: ["in 30 Minuten", "um halb eins", "in anderthalb Stunden"], a: 0, why: { 1: "„In einer halben Stunde“ ist eine Dauer: 30 Minuten. „Halb eins“ ist eine Uhrzeit.", 2: "Eine halbe Stunde = 30 Minuten." } },
      { q: "Worum bittet er dich?", en: "What does he ask you for?", opts: ["Du sollst seinen Koffer kaufen.", "Du sollst ihn abholen und Deutsch sprechen.", "Du sollst ihm ein Hotel suchen."], a: 1, why: { 0: "Sein Koffer ist schwer. Er braucht keinen neuen.", 2: "Von einem Hotel schreibt er nichts." } },
      { q: "Was ist sein Problem mit Deutsch?", en: "What's his problem with German?", opts: ["Er hat nie gelernt.", "Er vergisst alles schnell.", "Er findet Deutsch langweilig."], a: 1, why: { 0: "Er hat sechs Monate gelernt.", 2: "Das sagt er nicht. Er ist aufgeregt." } },
    ],
  },
};

export const KARIM = {
  id: "karim", name: "Karim", role: "Dein Cousin · du", du: true,
  labels: { buy: "Fahrkarte erklären", stamp: "Entwerten erklären", way: "Weg erklären" },
  ai: {
    level: "a B1",
    who: "Karim, 22, the player's cousin from Cairo, just arrived in Berlin, cheerful and curious, speaks simple German (A2) and uses du.",
    scene: "At Berlin Hauptbahnhof next to the ticket machine. Karim has never used German public transport. The PLAYER is the expert and explains everything. Ask short curious questions, sometimes misunderstand a little so the player has to explain again.",
    goals: { buy: "explains how to buy a ticket at the machine", stamp: "explains that the ticket must be validated (entwerten) before the ride", way: "explains which train to take (U5, then U8 to Kottbusser Tor)" },
  },
  first: "start",
  nodes: {
    start: { say: "{name}! Endlich! Danke, dass du mich abholst. Sag mal, wie kaufe ich hier eine Fahrkarte?", en: "{name}! Finally! Thanks for picking me up. Tell me, how do I buy a ticket here?",
      replies: [
        { de: "Du gehst zum Automaten und wählst einen Einzelfahrschein.", ok: true, next: "stamp", goals: ["buy"] },
        { de: "Am Automaten. Du brauchst den Tarifbereich AB.", ok: true, next: "stamp", goals: ["buy"] },
        { de: "Du gehen zum Automaten und kaufen.", why: "Conjugate the verbs for du: 'Du GEHST zum Automaten und KAUFST …'", react: "Hm, sogar ich weiß: du gehst!" },
        { de: "Sie müssen zum Automaten gehen, Herr Karim.", why: "He is your cousin: use du. 'Du musst zum Automaten gehen.'", react: "Herr Karim? Wir sind doch eine Familie!" },
      ],
      accept: ["automat", "fahrschein", "fahrkarte", "ticket", "tarif"], acceptNext: "stamp", acceptGoals: ["buy"],
      hint: "Explain with du: 'Du gehst zum Automaten und …'" },
    stamp: { say: "Okay, ich habe eine! Kann ich jetzt einfach einsteigen?", en: "Okay, I've got one! Can I just get on now?",
      replies: [
        { de: "Nein, du musst sie zuerst entwerten.", ok: true, next: "way", goals: ["stamp"] },
        { de: "Moment! Ohne Stempel ist das schwarzfahren.", ok: true, next: "way", goals: ["stamp"] },
        { de: "Nein, du musst zuerst sie entwerten gehst.", why: "Modal verb + infinitive at the end: 'Du MUSST sie zuerst ENTWERTEN.'", react: "Entwerten gehst? Jetzt bin ich verwirrt." },
        { de: "Ja, steig einfach ein.", why: "Careful: without a stamp he pays a 60 euro fine. 'Du musst sie zuerst entwerten.'", react: "Wirklich? Da steht aber: Bitte entwerten!" },
      ],
      accept: ["entwert", "stempel", "strafe", "schwarzfahr"], acceptNext: "way", acceptGoals: ["stamp"],
      hint: "He has to validate it first: 'Du musst sie zuerst …'" },
    way: { say: "Gut, dass ich dich habe! Und wie kommen wir zu dir nach Kreuzberg?", en: "Good thing I have you! And how do we get to your place in Kreuzberg?",
      replies: [
        { de: "Mit der U5 bis Alexanderplatz, dann steigen wir um.", ok: true, end: true, goals: ["way"] },
        { de: "Wir nehmen die U5 und danach die U8 bis Kottbusser Tor.", ok: true, end: true, goals: ["way"] },
        { de: "Mit den U5 bis Alexanderplatz.", why: "mit + Dativ, die U-Bahn is feminine: 'mit DER U5'.", react: "Mit der U5, oder? Das habe ich im Kurs gelernt." },
      ],
      accept: ["u5", "u 5", "u8", "u 8", "alexanderplatz", "umsteigen", "kottbusser"], acceptEnd: true, acceptGoals: ["way"],
      hint: "Start with 'Mit der U5 bis …'" },
  },
};

// Karim repeats what he learned, with one mistake per sentence. You find it and correct it.
export const FIX = {
  hello: { de: "Ich erkläre es dir jetzt nochmal. Sag mir, wenn etwas falsch ist!", en: "I'll explain it back to you now. Tell me if something is wrong!" },
  items: [
    { tokens: ["Zuerst", "ich", "gehe", "zum", "Automaten."], bad: [1, 2], fix: ["gehe ich"], show: "Zuerst gehe ich zum Automaten.", en: "First I go to the machine.", why: "Platz 1 ist „Zuerst“. Dann kommt das Verb: gehe ich." },
    { tokens: ["Ich", "kaufe", "ein", "Fahrschein."], bad: [2], fix: ["einen"], show: "Ich kaufe einen Fahrschein.", en: "I buy a ticket.", why: "der Fahrschein, Akkusativ: einen." },
    { tokens: ["Dann", "muss", "ich", "ihn", "entwerte."], bad: [4], fix: ["entwerten"], show: "Dann muss ich ihn entwerten.", en: "Then I have to validate it.", why: "Nach „muss“ steht der Infinitiv: entwerten." },
    { tokens: ["Danach", "fahren", "wir", "mit", "den", "U-Bahn."], bad: [4], fix: ["der"], show: "Danach fahren wir mit der U-Bahn.", en: "After that we take the U-Bahn.", why: "mit + Dativ. die U-Bahn wird: mit der U-Bahn." },
  ],
};

// Can talks fast, Karim understands nothing: you pass it on with dass / ob.
export const MEDIATE = {
  rule: "Nach <b>dass</b> und <b>ob</b> steht das Verb ganz am Ende.", ruleEn: "After dass and ob the verb goes to the very end.",
  hello: { de: "Er spricht so schnell! Kannst du mir sagen, was er sagt?", en: "He speaks so fast! Can you tell me what he's saying?" },
  items: [
    { say: "Also, die SIM-Karte kostet neun Euro neunundneunzig, da sind aber schon zehn Euro Guthaben drauf!", q: "Was hat Can gesagt?", en: "What did Can say?", opts: ["Die Karte kostet 9,99 € und hat 10 € Guthaben.", "Die Karte kostet 10 € und hat 9,99 € Guthaben.", "Die Karte kostet 99 €."], a: 0, why: { 1: "Umgekehrt: Preis 9,99 €, Guthaben 10 €.", 2: "neun Euro neunundneunzig = 9,99 €." },
      s: { q: "Sag es Karim", tiles: ["Er sagt,", "dass", "die Karte", "zehn Euro Guthaben", "hat."], ok: ["Er sagt, dass die Karte zehn Euro Guthaben hat."], en: "He says that the card has ten euros of credit." } },
    { say: "Aber ohne Ausweis darf ich die Karte nicht verkaufen. Das ist Gesetz, tut mir leid!", q: "Was ist das Problem?", en: "What's the problem?", opts: ["Can hat keine Karten mehr.", "Karim braucht seinen Ausweis.", "Karim ist zu jung."], a: 1, why: { 0: "Er darf sie nicht verkaufen, wenn etwas fehlt. Was?", 2: "Vom Alter sagt er nichts." },
      s: { q: "Sag es Karim", tiles: ["Er sagt,", "dass", "du", "deinen Ausweis", "zeigen musst."], ok: ["Er sagt, dass du deinen Ausweis zeigen musst."], en: "He says that you have to show your ID." } },
  ],
  back: { de: "Ach so! Hier ist mein Pass. Frag ihn bitte: Kann ich mit Karte zahlen?", en: "I see! Here's my passport. Please ask him: can I pay by card?" },
  ask: { q: "Frag Can für Karim", tiles: ["Mein Cousin", "möchte wissen,", "ob", "er", "mit Karte", "zahlen kann."], ok: ["Mein Cousin möchte wissen, ob er mit Karte zahlen kann."], en: "My cousin would like to know whether he can pay by card." },
  yes: "Na klar! Und dein Deutsch ist richtig gut geworden. Weißt du noch, dein erster Tag hier?", yesEn: "Of course! And your German has got really good. Do you remember your first day here?",
};

// Explain-the-word: German definition → the word, from memory.
export const DEFINE = {
  hello: { de: "Hier stehen so viele lange Wörter! Ich sage dir, was ich meine, und du sagst mir das Wort.", en: "There are so many long words here! I'll tell you what I mean and you tell me the word." },
  items: [
    { q: "Das ziehst du am Automaten. Dann wartest du, bis man sie aufruft.", en: "You take it at the machine, then wait until it's called.", answers: ["die Wartenummer", "eine Wartenummer", "Wartenummer", "die Nummer", "eine Nummer"], why: "Sie beginnt mit W … und endet mit … nummer." },
    { q: "Ein Papier mit vielen leeren Feldern. Du schreibst deinen Namen hinein.", en: "A paper with many empty fields. You write your name in.", answers: ["das Formular", "ein Formular", "Formular"], why: "Es liegt auf dem Tisch links: F …" },
    { q: "Eine feste Uhrzeit bei einer Person oder einem Amt.", en: "A fixed time with a person or an office.", answers: ["der Termin", "ein Termin", "Termin"], why: "Ich habe um zehn Uhr einen T …" },
    { q: "Das Gegenteil von „verheiratet“.", en: "The opposite of 'married'.", answers: ["ledig", "nicht verheiratet"], why: "Fünf Buchstaben: l …" },
    { q: "Alle Papiere zusammen, die du für das Amt brauchst.", en: "All the papers together that you need for the office.", answers: ["die Unterlagen", "Unterlagen", "die Dokumente", "Dokumente"], why: "Ein Wort im Plural: Unter …" },
  ],
  steps: { q: "Erklär Karim die Reihenfolge", tiles: ["Zuerst ziehst du eine Nummer.", "Dann füllst du das Formular aus.", "Danach wartest du auf deine Nummer.", "Zum Schluss bekommst du die Bescheinigung."], ok: ["Zuerst ziehst du eine Nummer. Dann füllst du das Formular aus. Danach wartest du auf deine Nummer. Zum Schluss bekommst du die Bescheinigung."], en: "First, then, after that, finally." },
  stepsRule: { rule: "Achte auf die Signalwörter: zuerst, dann, danach, zum Schluss.", ruleEn: "Watch the signal words: first, then, after that, finally." },
};

export const HOME = {
  hello: { de: "Was für ein Tag! Jetzt drehen wir es um: Ich bin der Lehrer und prüfe dich. Alles aus acht Kapiteln, gemischt.", en: "What a day! Now we swap: I'm the teacher and I test you. Everything from eight chapters, mixed." },
  ask: { de: "Wahnsinn. Ich lerne jeden Tag zwei Stunden und vergesse alles. Wie machst du das?", en: "Amazing. I study two hours every day and forget everything. How do you do it?" },
  text: "Ich lerne nur zehn Minuten am Tag, aber fast jeden Tag. Ich lese die Wörter nicht zehnmal, sondern ich frage mich selbst: Wie heißt das? Wenn ich etwas vergesse, ist das nicht schlimm. Dann übe ich es am nächsten Tag nochmal. Und ich spreche laut, auch wenn ich Fehler mache.",
  textEn: "I only study ten minutes a day, but almost every day. I don't read the words ten times, I ask myself: what's that called? If I forget something, it's not bad. Then I practise it again the next day. And I speak aloud, even if I make mistakes.",
  qs: [
    { q: "Was macht man statt zehnmal lesen?", en: "What do you do instead of reading ten times?", opts: ["sich selbst fragen", "die Wörter abschreiben", "länger schlafen"], a: 0, why: { 1: "Vom Abschreiben steht nichts im Text.", 2: "Schlafen ist gut, aber das steht nicht im Text." } },
    { q: "Was macht man, wenn man ein Wort vergessen hat?", en: "What do you do when you've forgotten a word?", opts: ["Man lernt ein anderes Wort.", "Man übt es am nächsten Tag nochmal.", "Man macht eine Woche Pause."], a: 1, why: { 0: "Lies nochmal: „Dann übe ich es …“", 2: "Lies nochmal: „fast jeden Tag“." } },
  ],
  advice: { q: "Gib Karim einen Rat", tiles: ["An deiner Stelle", "würde", "ich", "jeden Tag", "zehn Minuten", "üben."], ok: ["An deiner Stelle würde ich jeden Tag zehn Minuten üben."], en: "In your place I would practise ten minutes every day." },
  rule: "„An deiner Stelle“ ist Platz 1. Dann kommt <b>würde</b>, und das zweite Verb steht am Ende.", ruleEn: "'An deiner Stelle' is position 1, then würde, and the second verb goes to the end.",
  thanks: { de: "Das probiere ich. Danke, {name}! Heute habe ich mehr gelernt als in einem Monat Kurs.", en: "I'll try that. Thanks, {name}! I learned more today than in a month of classes." },
};

export const WORDS = {
  c8_msg: [{ id: "gelandet", de: "landen – ist gelandet", en: "to land – has landed" }, { id: "abholen", de: "abholen", en: "to pick up (a person)" }, { id: "koffer", de: "der Koffer", en: "suitcase" }, { id: "aufgeregt", de: "aufgeregt", en: "excited" }],
  c8_station: [{ id: "erklaeren", de: "erklären", en: "to explain" }, { id: "schwarzfahren", de: "schwarzfahren", en: "to travel without a ticket" }, { id: "strafe", de: "die Strafe", en: "fine, penalty" }],
  c8_spati: [{ id: "er-sagt-dass", de: "Er sagt, dass …", en: "He says that …" }, { id: "guthaben", de: "das Guthaben", en: "credit (on a card)" }, { id: "uebersetzen", de: "übersetzen", en: "to translate" }],
  c8_amt: [{ id: "bedeuten", de: "bedeuten", en: "to mean" }, { id: "unterlagen", de: "die Unterlagen", en: "documents, papers" }, { id: "beantragen", de: "beantragen", en: "to apply for" }],
  c8_home: [{ id: "merken", de: "sich etwas merken", en: "to remember, to memorise something" }, { id: "vergessen", de: "vergessen – hat vergessen", en: "to forget – has forgotten" }, { id: "gewohnheit", de: "die Gewohnheit", en: "habit" }],
};

export const MISSIONS = [
  { id: "c8-teach", de: "Erklär heute jemandem drei deutsche Wörter. Oder erklär sie laut dir selbst.", en: "Teach someone three German words today. Or explain them aloud to yourself." },
  { id: "c8-ask", de: "Schau fünf Dinge in deinem Zimmer an und frag dich: Wie heißt das? Erst denken, dann nachschauen.", en: "Look at five things in your room and ask yourself: what's that called? Think first, then look it up." },
  { id: "c8-dass", de: "Erzähl weiter, was jemand gesagt hat: „Er sagt, dass …“ Dreimal.", en: "Pass on what someone said, using 'Er sagt, dass …', three times." },
];
