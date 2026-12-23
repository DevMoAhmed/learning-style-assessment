// Chapter 7 "Das Angebot": a server emergency, a salary talk and a party on the roof. Konjunktiv II, Passiv, obwohl/deshalb, sequence words.

export const CHAPTER = { n: 7, id: "ch7", title: "Das Angebot", en: "The offer", level: "B1", sub: "Server retten, Gehalt verhandeln, auf dem Dach feiern." };

export const MESSAGES = {
  c7_welcome: {
    from: "Lena Wolf", time: "09:10",
    de: "Guten Morgen {name}! Du bist jetzt seit neun Monaten bei uns, und heute um 15 Uhr ist dein Jahresgespräch. Frau Dr. Keller aus der Personalabteilung kommt auch dazu. Überleg dir bitte drei gute Argumente: Was hast du geschafft, und was wünschst du dir? Danach feiern wir alle zusammen auf der Dachterrasse. Lena",
    en: "Good morning {name}! You've been with us for nine months now, and your annual review is today at 3 pm. Dr. Keller from HR is joining too. Please think of three good arguments: what have you achieved, and what would you like? Afterwards we're all celebrating on the roof terrace. Lena",
    step: "c7_msg", next: "c7_alarm", star: "c7_msg", words: "c7_msg", go: "An den Schreibtisch",
    check: [
      { q: "Was ist heute um 15 Uhr?", en: "What is at 3 pm today?", opts: ["das Jahresgespräch", "die Party", "ein Kundenmeeting"], a: 0, why: { 1: "Die Party ist danach.", 2: "Heute geht es um dich: das Jahresgespräch." } },
      { q: "Wer ist Frau Dr. Keller?", en: "Who is Dr. Keller?", opts: ["eine Kundin", "eine Kollegin aus der Personalabteilung", "eine Ärztin"], a: 1, why: { 0: "Lena schreibt: aus der Personalabteilung.", 2: "Dr. ist hier ein akademischer Titel. Sie arbeitet in der Personalabteilung." } },
      { q: "Was sollst du vorbereiten?", en: "What should you prepare?", opts: ["einen Kuchen", "drei Folien", "drei Argumente"], a: 2 },
    ],
  },
};

// ---------- ticket triage ----------
export const TRIAGE = {
  secs: 100,
  buckets: [
    { id: "now", de: "Sofort", sub: "dringend", icon: "ti-urgent" },
    { id: "today", de: "Heute", sub: "wichtig", icon: "ti-calendar" },
    { id: "later", de: "Später", sub: "kann warten", icon: "ti-clock-pause" },
  ],
  items: [
    { from: "Grünwerk GmbH", de: "Seit zehn Minuten können unsere Kunden nichts mehr bestellen! Bitte helfen Sie uns!", a: "now", why: "Niemand kann bestellen: Das ist ein Notfall, also sofort." },
    { from: "Murat", de: "Das Dashboard ist offline, und der Server im Keller wird immer heißer!", a: "now", why: "Der Server wird heißer: Das kann nicht warten." },
    { from: "Lager", de: "Wir können keine Pakete mehr verschicken, weil das System nicht funktioniert.", a: "now", why: "Das Lager steht still: sofort." },
    { from: "Frau Brandt", de: "Könnten Sie mir bis heute Abend die Zahlen für August schicken?", a: "today", why: "„bis heute Abend“ = heute, aber nicht sofort." },
    { from: "Spreebank", de: "Die Rechnung muss spätestens heute bezahlt werden.", a: "today", why: "„spätestens heute“ = heute." },
    { from: "Lena", de: "Schickst du mir vor dem Gespräch um 15 Uhr noch deine Folien? Vormittags brauche ich sie nicht.", a: "today", why: "Vor 15 Uhr reicht: heute, aber nicht sofort." },
    { from: "Team Produkt", de: "Irgendwann hätten wir gern eine neue Farbe für das Logo. Es eilt nicht.", a: "later", why: "„Es eilt nicht“ = später." },
    { from: "Tim, Praktikant", de: "Hättest du nächste Woche mal Zeit für ein gemeinsames Mittagessen?", a: "later", why: "„nächste Woche“ = später." },
  ],
};

// ---------- server room ----------
export const SERVER = {
  intro: "Hier ist Murat! Ich stehe im Stau, du musst mir helfen. Hör gut zu.",
  introEn: "Murat here! I'm stuck in traffic, you have to help me. Listen carefully.",
  text: "Zuerst schaltest du die Lüftung ein. Dann ziehst du in Rack B das gelbe Kabel heraus. Danach startest du Rack C neu, auf keinen Fall Rack A! Zum Schluss prüfst du am Terminal, ob alles wieder funktioniert.",
  textEn: "First switch on the ventilation. Then pull out the yellow cable in rack B. After that restart rack C, by no means rack A! Finally check at the terminal whether everything works again.",
  order: ["fan", "rackB", "rackC", "terminal"],
  done: { fan: "Die Lüftung läuft. Es wird kühler.", rackB: "Das gelbe Kabel ist draußen.", rackC: "Rack C startet neu …" },
  early: "Stopp! Das war nicht die richtige Reihenfolge. Fang bitte noch einmal von vorne an!",
  never: "Nein! Auf keinen Fall Rack A! Fang bitte noch einmal von vorne an!",
  cable: { q: "Welches Kabel ziehst du heraus?", en: "Which cable do you pull out?", opts: ["das blaue Kabel", "das gelbe Kabel", "das grüne Kabel"], a: 1, why: { 0: "Halt! Murat hat eine andere Farbe gesagt. Hör noch einmal zu.", 2: "Halt! Murat hat eine andere Farbe gesagt. Hör noch einmal zu." } },
  report: {
    q: "Alles grün! Schreib Murat eine kurze Nachricht", en: "All green! Write Murat a short message: everything works again.",
    answers: ["Alles funktioniert wieder.", "Es funktioniert wieder.", "Der Server funktioniert wieder.", "Das Dashboard funktioniert wieder.", "Alles läuft wieder.", "Der Server läuft wieder.", "Das Dashboard läuft wieder."],
    why: "Sag, dass alles wieder funktioniert. Benutz das Wort „wieder“.",
  },
};

export const STATUS = {
  to: "Grünwerk GmbH", subject: "Störung behoben",
  parts: [
    "Sehr geehrte Damen und Herren,\n\nheute Morgen ist unser Server ausgefallen, ",
    { opts: ["obwohl", "weil", "deshalb"], a: 1, why: { 0: "obwohl = trotz. Hier kommt der Grund: weil.", 2: "Nach „deshalb“ steht das Verb auf Platz 2. Hier steht es am Ende: weil." } },
    " die Lüftung nicht funktioniert hat. Das Problem ",
    { opts: ["wurde", "hat", "war"], a: 0, why: { 1: "Passiv: Das Problem wurde … gefunden. (Das Problem findet nicht selbst!)", 2: "Passiv Vergangenheit: wurde + Partizip." } },
    " schnell gefunden und ",
    { opts: ["beheben", "behebt", "behoben"], a: 2, why: { 0: "wurde + Partizip II: behoben.", 1: "wurde + Partizip II: beheben → behoben." } },
    ".\n\n",
    { opts: ["Weil", "Obwohl", "Deshalb"], a: 1, why: { 0: "Heißer Server, aber keine Daten verloren: Das ist ein Gegensatz → Obwohl.", 2: "Das Verb „war“ steht am Ende, also ein Nebensatz: Obwohl." } },
    " der Server sehr heiß war, sind keine Daten verloren gegangen. Sie können ",
    { opts: ["also", "weil", "trotzdem nicht"], a: 0, why: { 1: "Nach „weil“ steht das Verb am Ende. Hier kommt die Folge: also.", 2: "Doch! Alles funktioniert wieder." } },
    " ab sofort wieder bestellen.\n\nWir ",
    { opts: ["entschuldigen Sie", "entschuldigen uns", "entschuldigen"], a: 1, why: { 0: "sich entschuldigen: Wir entschuldigen uns.", 2: "sich entschuldigen braucht „uns“: Wir entschuldigen uns." } },
    " für die Störung.\n\nMit freundlichen Grüßen\n{name} Mansour",
  ],
};

// ---------- prepare the talk ----------
export const ARGS = {
  items: [
    { id: "dash", de: "Ich habe das neue Dashboard gebaut. Es wird jeden Tag von vierzig Kollegen benutzt.", good: true },
    { id: "server", de: "Heute Morgen habe ich den Server repariert, bevor Daten verloren gegangen sind.", good: true },
    { id: "client", de: "Ich habe unsere Zahlen auf Deutsch beim Kunden präsentiert, obwohl ich erst kurz hier war.", good: true },
    { id: "rent", de: "Meine Wohnung ist teuer, und mein Handy ist alt.", why: "Das ist dein privates Problem. Sag, was du für die Firma getan hast." },
    { id: "murat", de: "Murat arbeitet viel weniger als ich.", why: "Nie schlecht über Kollegen sprechen! Sprich über deine eigene Arbeit." },
    { id: "quit", de: "Wenn ich nicht mehr Geld bekomme, gehe ich morgen.", why: "Das ist eine Drohung. Das macht das Gespräch kaputt." },
  ],
  rule: "Höflich mit <b>Konjunktiv II</b>: ich <b>würde</b> … + Infinitiv am Ende, ich <b>hätte</b> gern …, <b>könnten</b> wir …?",
  ruleEn: "Polite requests: würde + infinitive at the end, hätte gern, könnten wir …?",
  sentences: [
    { tiles: ["Ich", "würde", "gern", "mehr Verantwortung", "übernehmen."], ok: ["Ich würde gern mehr Verantwortung übernehmen."], en: "I would like to take on more responsibility." },
    { tiles: ["Könnten", "wir", "auch über", "mein Gehalt", "sprechen?"], ok: ["Könnten wir auch über mein Gehalt sprechen?"], en: "Could we also talk about my salary?" },
  ],
  say: { de: "Ich würde gern mehr Verantwortung übernehmen.", en: "I would like to take on more responsibility." },
};

// ---------- the salary talk: every answer moves the trust meter ----------
export const TALK = {
  start: 50,
  rounds: [
    { who: "keller", de: "Guten Tag! Schön, dass wir uns kennenlernen. Wie geht es Ihnen bei TechCycle?", en: "Hello! Nice to meet you. How are you getting on at TechCycle?",
      opts: [
        { de: "Sehr gut, danke. Ich habe in neun Monaten viel gelernt, und das Team ist toll.", v: 12, re: "Das freut mich sehr!" },
        { de: "Gut.", v: 2, re: "Aha. Nur gut?", why: "Zu kurz. In so einem Gespräch sagst du ein, zwei Sätze mehr." },
        { de: "Es geht so. Der Kaffee ist schlecht.", v: -8, re: "Oh. Das ist … schade.", why: "Beginn positiv. Kritik kommt später, und nicht über den Kaffee." },
      ] },
    { who: "lena", de: "Erzähl doch mal: Worauf bist du besonders stolz?", en: "Tell us: what are you particularly proud of?",
      opts: [
        { de: "Auf das neue Dashboard. Es wird jeden Tag von vierzig Kollegen benutzt.", v: 14, re: "Stimmt, ich benutze es auch jeden Morgen!" },
        { de: "Ich weiß nicht. Das haben die anderen gemacht.", v: -6, re: "Sei nicht so bescheiden!", why: "Hier darfst du zeigen, was DU gemacht hast: „Ich habe … gebaut.“" },
        { de: "Ich bin stolz für mein Dashboard.", v: 3, re: "Du meinst: stolz AUF dein Dashboard. Ja, das ist super!", why: "stolz sein AUF + Akkusativ." },
      ] },
    { who: "keller", de: "Und gab es auch etwas, was schwierig war?", en: "And was there anything that was difficult?",
      opts: [
        { de: "Am Anfang war die Sprache schwer. Deshalb lerne ich jeden Tag Deutsch.", v: 14, re: "Das merkt man. Ihr Deutsch ist wirklich gut geworden!" },
        { de: "Nein, ich mache nie Fehler.", v: -10, re: "Nie? Das glaube ich nicht ganz.", why: "Niemand ist perfekt. Nenn ein Problem und deine Lösung: „Deshalb …“" },
        { de: "Ja, alles war schwierig.", v: -5, re: "Alles? Oh je.", why: "Nenn EIN Problem und sag, was du dagegen tust." },
      ] },
    { who: "lena", de: "Was wünschst du dir für das nächste Jahr?", en: "What would you like for the coming year?",
      opts: [
        { de: "Ich würde gern mehr Verantwortung übernehmen und ein eigenes Projekt leiten.", v: 14, re: "Das finde ich eine sehr gute Idee!" },
        { de: "Ich will Chef werden.", v: -4, re: "Haha, langsam!", why: "„Ich will“ klingt sehr direkt. Höflicher: „Ich würde gern …“" },
        { de: "Nichts. Alles soll so bleiben.", v: 0, re: "Wirklich gar nichts?", why: "Das ist deine Chance! „Ich würde gern …“" },
      ] },
  ],
  // free typing: a polite sentence with a number
  ask: {
    de: "Kommen wir zum Gehalt. Im Moment verdienen Sie 3.200 Euro. Was stellen Sie sich vor?", en: "Let's talk about salary. At the moment you earn 3,200 euros. What do you have in mind?",
    tip: "Schreib einen höflichen Satz mit einer Zahl: „Ich hätte gern …“ oder „Ich würde mir … wünschen“ oder „Ich stelle mir … vor“.",
    model: "Ich hätte gern 3.600 Euro.",
    min: 3300, max: 4000,
    low: "Sie verdienen schon 3.200 Euro. Sie dürfen ruhig etwas mehr sagen!",
    high: "Hm, das ist sehr viel. Bleiben Sie bitte realistisch.",
    rude: "Fast! Aber höflicher ist: „Ich hätte gern …“ oder „Ich stelle mir … vor“.",
    ok: "Danke, das ist eine klare Aussage. Und warum sollten wir Ihnen mehr bezahlen?",
    okEn: "Thank you, that's a clear statement. And why should we pay you more?",
  },
  why: {
    who: "keller",
    opts: [
      { de: "Weil ich gute Ergebnisse gebracht habe: Heute Morgen habe ich zum Beispiel den Server gerettet.", v: 16, re: "Ja, davon habe ich gehört. Sehr beeindruckend!" },
      { de: "Weil Berlin so teuer ist.", v: -6, re: "Das verstehe ich, aber das ist kein Argument für uns.", why: "Sprich über deine Leistung, nicht über deine Kosten." },
      { de: "Weil ich habe viel gearbeitet.", v: 4, re: "Weil Sie viel gearbeitet HABEN, richtig.", why: "Nach „weil“ steht das Verb am Ende: „Weil ich viel gearbeitet habe.“" },
    ],
  },
  counter: {
    who: "keller", de: "Ich könnte Ihnen heute {offer} Euro anbieten. Was sagen Sie dazu?", en: "Today I could offer you {offer} euros. What do you say?",
    opts: [
      { de: "Vielen Dank für das Angebot. Könnten wir uns in der Mitte treffen?", v: 10, plus: 100, re: "Sie verhandeln gut! Einverstanden." },
      { de: "Das ist ein faires Angebot. Ich nehme es gern an.", v: 6, plus: 0, re: "Wunderbar, das freut mich!" },
      { de: "Was? So wenig? Nein!", v: -14, plus: 0, re: "Dann bleibt es bei diesem Angebot.", why: "Bleib ruhig: „Vielen Dank. Könnten wir uns in der Mitte treffen?“" },
    ],
  },
  end: { who: "lena", de: "Herzlichen Glückwunsch! Ab nächstem Monat bekommst du {final} Euro und dein eigenes Projekt. Und jetzt: ab aufs Dach!", en: "Congratulations! From next month you get {final} euros and your own project. And now: up to the roof!" },
};

// ---------- the roof ----------
export const R_MURAT = {
  id: "murat7", name: "Murat", role: "am Grill", du: true,
  labels: { fav: "was dir am besten gefallen hat", eat: "etwas essen" },
  ai: {
    level: "a B1",
    who: "Murat, 29, data engineer, funny, relaxed, says 'du'. He runs the barbecue.",
    scene: "Party on the roof terrace at sunset. You thank your colleague for saving the server this morning and ask what they liked best this year. Offer a sausage or grilled vegetables.",
    goals: { fav: "says what they liked best (Am besten hat mir … gefallen)", eat: "says what they would like to eat" },
  },
  first: "start",
  nodes: {
    start: { say: "Da ist ja unser Held! Ohne dich wäre der Server heute explodiert. Sag mal, was hat dir in diesem Jahr am besten gefallen?", en: "There's our hero! Without you the server would have exploded today. Tell me, what did you like best this year?",
      replies: [
        { de: "Am besten hat mir der Fall mit dem Laptop gefallen!", ok: true, next: "eat", goals: ["fav"] },
        { de: "Mir hat die Arbeit mit dir am besten gefallen.", ok: true, next: "eat", goals: ["fav"] },
        { de: "Ich habe der Fall am besten gefallen.", why: "gefallen: the thing is the subject, the person is Dativ: 'MIR hat der Fall am besten gefallen.'", react: "Moment: DIR hat der Fall gefallen, oder?" },
      ],
      accept: ["mir hat", "hat mir", "haben mir", "mir haben", "gefallen"], acceptNext: "eat", acceptGoals: ["fav"],
      hint: "'Am besten hat mir … gefallen.'" },
    eat: { say: "Haha, meine Torte! Das war die beste Lüge meines Lebens. Möchtest du eine Wurst oder lieber Gemüse vom Grill?", en: "Haha, my cake! That was the best lie of my life. Would you like a sausage or rather grilled vegetables?",
      replies: [
        { de: "Ich hätte gern Gemüse, bitte.", ok: true, end: true, goals: ["eat"] },
        { de: "Ich nehme lieber eine Wurst. Danke!", ok: true, end: true, goals: ["eat"] },
        { de: "Ich möchte lieber kein von beiden.", why: "kein + von beiden → 'keins von beiden'.", react: "Keins von beiden? Dann nimm wenigstens Torte!" },
      ],
      accept: ["wurst", "gemüse", "gern", "nehme"], acceptEnd: true, acceptGoals: ["eat"], hint: "'Ich hätte gern …, bitte.'" },
  },
};
export const R_CAN = {
  id: "can7", name: "Can", role: "aus dem Späti", du: true,
  labels: { rem: "sich erinnern", drink: "etwas trinken" },
  ai: {
    level: "a B1",
    who: "Can, 34, owner of the Späti in the Adalbertstraße, warm and funny, says 'du'. He brought the drinks.",
    scene: "Party on the roof. You remember the learner's first evening in Berlin: water, croissants and a lemon. Say how much their German has improved. Ask what they want to drink (Wasser, Limonade, Saft).",
    goals: { rem: "says that they remember, or says something about the first day", drink: "says what they want to drink" },
  },
  first: "start",
  nodes: {
    start: { say: "Na, Nachbar! Erinnerst du dich noch an deinen ersten Abend? Du hast bei mir Wasser und Croissants gekauft und fast nichts verstanden!", en: "Hey, neighbour! Do you still remember your first evening? You bought water and croissants from me and understood almost nothing!",
      replies: [
        { de: "Ja, ich erinnere mich gut daran. Ich war so müde!", ok: true, next: "drink", goals: ["rem"] },
        { de: "Natürlich! Damals konnte ich kaum Deutsch sprechen.", ok: true, next: "drink", goals: ["rem"] },
        { de: "Ja, ich erinnere gut.", why: "sich erinnern AN: 'Ich erinnere MICH gut daran.'", react: "Du erinnerst DICH! Und jetzt sprichst du schon so viel." },
      ],
      accept: ["erinnere mich", "damals", "ich war", "ich konnte", "natürlich"], acceptNext: "drink", acceptGoals: ["rem"],
      hint: "'Ich erinnere mich gut daran.'" },
    drink: { say: "Und jetzt verhandelst du auf Deutsch! Was möchtest du trinken: Wasser, Limonade oder Saft?", en: "And now you negotiate in German! What would you like to drink: water, lemonade or juice?",
      replies: [
        { de: "Ich hätte gern eine Limonade.", ok: true, end: true, goals: ["drink"] },
        { de: "Ein Glas Wasser, bitte. Wie am ersten Tag!", ok: true, end: true, goals: ["drink"] },
        { de: "Ich hatte gern ein Saft.", why: "Polite wish: 'hätte' (with ä), and der Saft → Akkusativ: 'einen Saft'.", react: "Du HATTEST? Oder du HÄTTEST gern einen Saft?" },
      ],
      accept: ["wasser", "limonade", "saft"], acceptEnd: true, acceptGoals: ["drink"], hint: "'Ich hätte gern …'" },
  },
};
export const STORY = {
  hello: { de: "Guten Abend, {name}! Ach, ich bin so stolz auf Sie! Erzählen Sie mir noch einmal alles, von Anfang an.", en: "Good evening, {name}! Oh, I'm so proud of you! Tell me everything once more, from the beginning." },
  order: {
    q: "Erzähl deine Geschichte in der richtigen Reihenfolge", en: "Tell your story in the right order.",
    tiles: ["Zuerst bin ich am Hauptbahnhof angekommen.", "Dann habe ich mich im Bürgeramt angemeldet.", "Danach habe ich bei TechCycle angefangen.", "Später habe ich ein Konto eröffnet.", "Dann habe ich einen verschwundenen Laptop gefunden.", "Und heute habe ich mein Gehalt verhandelt!"],
  },
  rule: "Denk an deine Kapitel: Ankunft, Anmeldung, erster Arbeitstag, Konto, Laptop, heute.", ruleEn: "Think of the chapters in order.",
  thanks: { de: "Wunderbar! Und wissen Sie noch, wie Sie vor meiner Tür standen, mit dem großen Koffer? Jetzt gehören Sie zu uns.", en: "Wonderful! And do you remember standing at my door with the big suitcase? Now you're one of us." },
};
export const TOAST = {
  lines: [
    { de: "Alle mal herhören! Vor neun Monaten kannte {name} hier niemanden. Heute wurde der Server gerettet, ein Projekt übernommen und auf Deutsch verhandelt.", en: "Listen, everyone! Nine months ago {name} knew nobody here. Today the server was saved, a project taken on and a negotiation held in German." },
    { de: "Auf {name}! Und jetzt möchten wir ein paar Worte von dir hören.", en: "To {name}! And now we'd like to hear a few words from you." },
  ],
  q: { q: "Alle heben das Glas. Was sagst du?", en: "Everyone raises their glass. What do you say?", opts: ["Guten Appetit!", "Zum Wohl!", "Gesundheit!"], a: 1, why: { 0: "Das sagt man vor dem Essen.", 2: "Das sagt man, wenn jemand niest." } },
  sentence: { tiles: ["Ich", "bin", "sehr froh,", "dass", "ich", "nach Berlin", "gekommen bin."], ok: ["Ich bin sehr froh, dass ich nach Berlin gekommen bin."], en: "I'm very glad that I came to Berlin." },
  rule: "Nach <b>dass</b> steht das Verb <b>ganz am Ende</b>.", ruleEn: "After 'dass' the verb goes to the end.",
  say: { de: "Berlin ist jetzt mein Zuhause.", en: "Berlin is my home now." },
};

export const WORDS = {
  c7_msg: [{ id: "jahresgespraech", de: "das Jahresgespräch", en: "annual review" }, { id: "personalabteilung", de: "die Personalabteilung", en: "HR department" }, { id: "schaffen", de: "etwas schaffen – hat geschafft", en: "to achieve, to manage" }],
  c7_alarm: [{ id: "dringend", de: "dringend", en: "urgent" }, { id: "eilt-nicht", de: "Es eilt nicht.", en: "There's no rush." }, { id: "spaetestens", de: "spätestens", en: "at the latest" }, { id: "verschicken", de: "verschicken", en: "to send out, to ship" }],
  c7_server: [{ id: "einschalten", de: "einschalten – hat eingeschaltet", en: "to switch on" }, { id: "herausziehen", de: "herausziehen", en: "to pull out" }, { id: "neu-starten", de: "neu starten", en: "to restart" }, { id: "auf-keinen-fall", de: "auf keinen Fall", en: "by no means" }, { id: "zum-schluss", de: "zuerst, dann, danach, zum Schluss", en: "first, then, after that, finally" }],
  c7_status: [{ id: "ausgefallen", de: "ausfallen – ist ausgefallen", en: "to fail, to go down" }, { id: "wurde-behoben", de: "Das Problem wurde behoben.", en: "The problem was fixed." }, { id: "obwohl", de: "obwohl", en: "although" }, { id: "stoerung", de: "die Störung", en: "disruption" }],
  c7_args: [{ id: "verantwortung", de: "Verantwortung übernehmen", en: "to take on responsibility" }, { id: "gehalt", de: "das Gehalt", en: "salary" }, { id: "wuerde-gern", de: "Ich würde gern …", en: "I would like to …" }],
  c7_talk: [{ id: "stolz-auf", de: "stolz sein auf (+ Akk.)", en: "to be proud of" }, { id: "vorstellen", de: "Ich stelle mir … vor.", en: "I have … in mind." }, { id: "angebot", de: "das Angebot", en: "offer" }, { id: "mitte", de: "Könnten wir uns in der Mitte treffen?", en: "Could we meet in the middle?" }],
  c7_roof: [{ id: "gefallen", de: "Mir hat … gefallen.", en: "I liked …" }, { id: "erinnern", de: "sich erinnern an (+ Akk.)", en: "to remember" }, { id: "zum-wohl", de: "Zum Wohl!", en: "Cheers!" }, { id: "zuhause", de: "das Zuhause", en: "home" }],
};

export const MISSIONS = [
  { id: "c7-args", de: "Schreib drei Argumente für DEIN nächstes Mitarbeitergespräch: „Ich habe … gebaut / verbessert / geschafft.“", en: "Write three arguments in German for your own next review." },
  { id: "c7-polite", de: "Sag drei Wünsche höflich und laut: „Ich hätte gern …“, „Ich würde gern …“, „Könnten Sie …?“", en: "Say three polite wishes aloud with Konjunktiv II." },
  { id: "c7-story", de: "Erzähl jemandem (oder deinem Handy) deine Berlin-Geschichte in sechs Sätzen im Perfekt.", en: "Tell someone, or your phone, your Berlin story in six Perfekt sentences." },
];
