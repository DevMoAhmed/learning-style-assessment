// Chapter 6 "Der verschwundene Laptop": a small detective case. weil-clauses, Perfekt, prepositions of place, times.

export const CHAPTER = { n: 6, id: "ch6", title: "Der verschwundene Laptop", en: "The missing laptop", level: "A2+", sub: "Ein Kriminalfall im Büro: Spuren suchen, Zeugen fragen, Lügen finden." };

export const MESSAGES = {
  c6_welcome: {
    from: "Lena Wolf", time: "17:40",
    de: "{name}, Hilfe! Mein Laptop ist weg! Ich war nur kurz in der Küche. Auf meinem Schreibtisch steht jetzt ein anderer Laptop. Die Präsentation für Grünwerk ist auf meinem Laptop, und ich brauche sie morgen um neun. Kannst du mir bitte helfen? Ich bin noch im Büro. Lena",
    en: "{name}, help! My laptop is gone! I was only in the kitchen for a moment. Now there's a different laptop on my desk. The presentation for Grünwerk is on my laptop and I need it tomorrow at nine. Can you please help me? I'm still in the office. Lena",
    step: "c6_msg", next: "c6_scene", star: "c6_msg", words: "c6_msg", go: "Den Fall übernehmen",
    check: [
      { q: "Was ist passiert?", en: "What happened?", opts: ["Lenas Laptop ist kaputt.", "Lenas Laptop ist verschwunden.", "Lena hat ihr Passwort vergessen."], a: 1, why: { 0: "„weg“ = nicht mehr da. Kaputt ist etwas anderes.", 2: "Vom Passwort schreibt sie nichts." } },
      { q: "Was steht jetzt auf ihrem Schreibtisch?", en: "What is on her desk now?", opts: ["nichts", "eine Tasse Kaffee", "ein anderer Laptop"], a: 2 },
      { q: "Bis wann braucht sie die Präsentation?", en: "By when does she need the presentation?", opts: ["bis heute Abend um neun", "bis morgen früh um neun", "bis Freitag"], a: 1, why: { 0: "Sie schreibt: morgen um neun." } },
    ],
  },
};

// ---------- three clues ----------
export const CLUES = {
  desk: {
    title: "Der fremde Laptop", sub: "auf Lenas Schreibtisch", icon: "ti-device-laptop",
    note: "Auf Lenas Tisch steht ein Laptop von Grünwerk.",
    q: { q: "Wem gehört dieser Laptop?", en: "Who does this laptop belong to?", opts: ["der Firma Grünwerk", "Lena Wolf", "der Spreebank"], a: 0, why: { 1: "Lies den Aufkleber: „Eigentum der …“", 2: "Lies den Aufkleber: „Eigentum der …“" } },
  },
  plan: {
    title: "Raum Spree: heute", sub: "der Plan am Whiteboard", icon: "ti-calendar",
    note: "Von 16 bis 17 Uhr waren Lena und Herr Albrecht im Raum Spree.",
    rows: [["10:00–10:30", "Stand-up", "Team Daten"], ["13:00–14:00", "Vorstellungsgespräch", "Frau Brandt"], ["16:00–17:00", "Grünwerk: Herr Albrecht", "Lena"]],
    q: { q: "Wer war zuletzt mit Lena im Raum Spree?", en: "Who was in room Spree with Lena last?", opts: ["Murat", "Frau Brandt", "Herr Albrecht"], a: 2, why: { 0: "Murat steht nur im Stand-up um 10 Uhr (Team Daten).", 1: "Frau Brandt hatte den Raum von 13 bis 14 Uhr." } },
  },
  log: {
    title: "Türprotokoll", sub: "Eingang und Ausgang, heute Nachmittag", icon: "ti-door",
    note: "Herr Albrecht ist um 17:08 Uhr gegangen. Murat war von 16:20 bis 16:45 Uhr draußen.",
    rows: [["15:52", "Eingang", "Albrecht (Besuch)"], ["16:20", "Ausgang", "Murat"], ["16:45", "Eingang", "Murat"], ["17:08", "Ausgang", "Albrecht (Besuch)"]],
    q: { q: "Wann hat Herr Albrecht das Büro verlassen?", en: "When did Herr Albrecht leave the office?", opts: ["um acht nach fünf", "um acht vor fünf", "um fünf nach acht"], a: 0, why: { 1: "acht VOR fünf = 16:52. Im Protokoll steht 17:08.", 2: "fünf nach acht = 20:05. Im Protokoll steht 17:08." } },
  },
};

// ---------- witnesses ----------
export const BRANDT = {
  id: "brandt6", name: "Frau Brandt", role: "Empfang · Zeugin", du: false,
  labels: { when: "Wann?", how: "Was hatte er dabei?" },
  ai: {
    level: "an A2",
    who: "Frau Brandt, about 45, receptionist at TechCycle, precise and friendly, uses Sie.",
    scene: "Evening at the office reception. A laptop is missing; the learner is investigating. You saw: Herr Albrecht (client from Grünwerk) left shortly after five. He was in a hurry because he had another appointment. He carried a laptop under his arm. Only tell what you are asked.",
    goals: { when: "asks when Herr Albrecht (or the visitor) left, or whether you saw something", how: "asks what he had with him, or what you noticed about him" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Abend! Ich habe es schon gehört: Lenas Laptop ist weg. Wie kann ich helfen?", en: "Good evening! I've already heard: Lena's laptop is gone. How can I help?",
      replies: [
        { de: "Wann ist Herr Albrecht gegangen?", ok: true, next: "when", goals: ["when"] },
        { de: "Haben Sie heute Nachmittag etwas gesehen?", ok: true, next: "when", goals: ["when"] },
        { de: "Wann hat Herr Albrecht gegangen?", why: "gehen = movement → Perfekt with SEIN: 'Wann IST er gegangen?'", react: "Sie meinen: Wann IST er gegangen?" },
        { de: "Hast du den Laptop genommen?", why: "Frau Brandt uses 'Sie', and don't accuse her. Ask what she saw: 'Haben Sie etwas gesehen?'", react: "Also bitte! Ich habe nichts genommen." },
      ],
      accept: ["wann", "gesehen", "gegangen", "bemerkt", "albrecht"], acceptNext: "when", acceptGoals: ["when"],
      hint: "Ask in the Perfekt: 'Wann ist Herr Albrecht gegangen?'" },
    when: { say: "Herr Albrecht ist kurz nach fünf gegangen. Er hatte es sehr eilig, weil er noch einen Termin hatte.", en: "Herr Albrecht left shortly after five. He was in a big hurry because he had another appointment.",
      replies: [
        { de: "Hatte er etwas dabei?", ok: true, next: "how", goals: ["how"] },
        { de: "Was hat er mitgenommen?", ok: true, next: "how", goals: ["how"] },
        { de: "Was hat er mitgenehmt?", why: "nehmen → genommen (irregular): 'Was hat er mitgenommen?'", react: "Mitge… was? Ach so, mitgenommen!" },
      ],
      accept: ["dabei", "mitgenommen", "tasche", "laptop", "in der hand"], acceptNext: "how", acceptGoals: ["how"],
      hint: "Ask: 'Hatte er etwas dabei?' (Did he have anything with him?)" },
    how: { say: "Ja, einen Laptop! Er hatte ihn unter dem Arm. Eine Tasche hatte er nicht.", en: "Yes, a laptop! He had it under his arm. He didn't have a bag.",
      replies: [
        { de: "Das ist sehr interessant. Vielen Dank, Frau Brandt!", ok: true, end: true },
        { de: "Danke, das hilft mir sehr!", ok: true, end: true },
      ],
      accept: ["danke", "interessant", "hilft"], acceptEnd: true, hint: "Say thanks: 'Vielen Dank, das hilft mir!'" },
  },
};
export const MURAT = {
  id: "murat6", name: "Murat", role: "Data Engineer · Zeuge", du: true,
  labels: { alibi: "Wo war er?", saw: "Was hat er gesehen?" },
  ai: {
    level: "an A2",
    who: "Murat, 29, data engineer, usually relaxed and funny, says 'du'. Tonight he is nervous because he hides a secret (a birthday cake for Lena).",
    scene: "Evening in the office kitchen. A laptop is missing and the learner asks you questions. LIE about one thing: claim you were in the office the whole afternoon and never went out. Do NOT reveal the cake. You did see that Lena was in the kitchen shortly after five, making tea.",
    goals: { alibi: "asks where you were or what you did this afternoon", saw: "asks whether you saw something or saw Lena or the laptop" },
  },
  first: "start",
  nodes: {
    start: { say: "Äh … hallo {name}! Noch so spät hier? Ich habe … nichts gemacht!", en: "Uh … hi {name}! Still here so late? I … didn't do anything!",
      replies: [
        { de: "Wo warst du heute Nachmittag?", ok: true, next: "alibi", goals: ["alibi"] },
        { de: "Was hast du heute Nachmittag gemacht?", ok: true, next: "alibi", goals: ["alibi"] },
        { de: "Wo bist du heute Nachmittag?", why: "The afternoon is over → past: 'Wo WARST du heute Nachmittag?'", react: "Jetzt? Ich bin hier. Du meinst: Wo ich WAR?" },
      ],
      accept: ["wo warst", "was hast", "nachmittag", "gemacht"], acceptNext: "alibi", acceptGoals: ["alibi"],
      hint: "Ask: 'Wo warst du heute Nachmittag?'" },
    alibi: { say: "Ich? Ich war den ganzen Nachmittag im Büro! Ich bin nicht rausgegangen. Keine Minute!", en: "Me? I was in the office all afternoon! I didn't go out. Not for a minute!",
      replies: [
        { de: "Aha. Und hast du Lena gesehen?", ok: true, next: "saw", goals: ["saw"] },
        { de: "Hast du etwas gesehen?", ok: true, next: "saw", goals: ["saw"] },
        { de: "Hast du Lena gesehst?", why: "sehen → gesehen: 'Hast du Lena gesehen?'", react: "Gese… was? Gesehen!" },
      ],
      accept: ["gesehen", "lena", "laptop"], acceptNext: "saw", acceptGoals: ["saw"],
      hint: "Ask: 'Hast du etwas gesehen?'" },
    saw: { say: "Ja, Lena war kurz nach fünf hier in der Küche und hat Tee gemacht. Mehr weiß ich nicht. Wirklich nicht!", en: "Yes, Lena was here in the kitchen shortly after five, making tea. That's all I know. Really!",
      replies: [
        { de: "Du bist so nervös. Na gut, bis später!", ok: true, end: true },
        { de: "Hm. Danke, Murat.", ok: true, end: true },
      ],
      accept: ["danke", "nervös", "später", "gut"], acceptEnd: true, hint: "Say: 'Danke, Murat.'" },
  },
};
export const LENA = {
  id: "lena6", name: "Lena", role: "Teamleiterin · ihr Laptop ist weg", du: true,
  labels: { put: "Wo war der Laptop?", look: "Wie sieht er aus?" },
  ai: {
    level: "an A2",
    who: "Lena Wolf, 34, your team lead, warm, a bit stressed tonight, says 'du'.",
    scene: "Evening at the office. Your laptop is gone. Facts: the meeting with Herr Albrecht ended at five. You put your laptop on your desk, then went to the kitchen to make tea. When you came back after five minutes, a different laptop was there. Your laptop is grey and looks exactly like the Grünwerk one, no sticker.",
    goals: { put: "asks where the laptop was / where you put it / what happened", look: "asks what the laptop looks like" },
  },
  first: "start",
  nodes: {
    start: { say: "Danke, dass du noch da bist! Was möchtest du wissen?", en: "Thanks for still being here! What would you like to know?",
      replies: [
        { de: "Wohin hast du deinen Laptop gestellt?", ok: true, next: "put", goals: ["put"] },
        { de: "Wo hast du den Laptop zuletzt gesehen?", ok: true, next: "put", goals: ["put"] },
        { de: "Wo hast du den Laptop gestellt?", why: "stellen = you move it somewhere → WOHIN: 'Wohin hast du den Laptop gestellt?' (Wo = where it stands.)", react: "Du meinst: WOHIN habe ich ihn gestellt?" },
      ],
      accept: ["wohin", "zuletzt", "gestellt", "passiert", "wo war"], acceptNext: "put", acceptGoals: ["put"],
      hint: "Ask: 'Wohin hast du deinen Laptop gestellt?' or 'Wo hast du ihn zuletzt gesehen?'" },
    put: { say: "Um fünf war das Meeting zu Ende. Ich habe meinen Laptop auf den Schreibtisch gestellt und bin in die Küche gegangen. Fünf Minuten später war er weg.", en: "The meeting was over at five. I put my laptop on the desk and went to the kitchen. Five minutes later it was gone.",
      replies: [
        { de: "Wie sieht dein Laptop aus?", ok: true, next: "look", goals: ["look"] },
        { de: "Kannst du deinen Laptop beschreiben?", ok: true, next: "look", goals: ["look"] },
        { de: "Wie aussieht dein Laptop?", why: "aussehen is separable: 'Wie SIEHT dein Laptop AUS?'", react: "Haha, fast! Wie SIEHT er AUS?" },
      ],
      accept: ["sieht", "aussehen", "beschreib", "farbe"], acceptNext: "look", acceptGoals: ["look"],
      hint: "Ask: 'Wie sieht dein Laptop aus?'" },
    look: { say: "Er ist grau und ganz normal. Er sieht genauso aus wie der Laptop da auf meinem Tisch, aber er hat keinen Aufkleber.", en: "It's grey and perfectly normal. It looks exactly like the laptop there on my desk, but it has no sticker.",
      replies: [
        { de: "Alles klar. Ich finde ihn!", ok: true, end: true },
        { de: "Danke, Lena. Mach dir keine Sorgen!", ok: true, end: true },
        { de: "Mach dich keine Sorgen!", why: "sich Sorgen machen → Dativ: 'Mach DIR keine Sorgen!'", react: "Danke … aber es heißt: Mach DIR keine Sorgen!" },
      ],
      accept: ["danke", "klar", "sorgen", "finde"], acceptEnd: true, hint: "Say: 'Mach dir keine Sorgen!'" },
  },
};

// Statements that go into the notebook. `by` = which interview gives them.
export const SAID = [
  { id: "brandt", by: "brandt", who: "Frau Brandt", de: "„Herr Albrecht ist kurz nach fünf gegangen. Er hatte einen Laptop unter dem Arm.“" },
  { id: "murat", by: "murat", who: "Murat", de: "„Ich war den ganzen Nachmittag im Büro. Ich bin nicht rausgegangen.“" },
  { id: "lena", by: "lena", who: "Lena", de: "„Ich habe meinen Laptop auf den Schreibtisch gestellt und bin in die Küche gegangen.“" },
];
export const PROOF = [
  { id: "desk", t: "Aufkleber", de: "„Eigentum der Grünwerk GmbH“" },
  { id: "plan", t: "Plan", de: "16–17 Uhr: Lena und Herr Albrecht" },
  { id: "log", t: "Türprotokoll", de: "Ausgang 16:20 · Eingang 16:45: Murat" },
];
export const CONTRA = {
  q: "Eine Aussage stimmt nicht. Welcher Beweis zeigt das?", en: "One statement is not true. Which piece of evidence proves it?",
  a: ["murat", "log"], why: "Murat war nicht den ganzen Nachmittag im Büro: Er war von 16:20 bis 16:45 Uhr draußen!",
  wrongWhy: { brandt: "Das stimmt: Laut Türprotokoll ist er um 17:08 Uhr gegangen. Das ist kurz nach fünf.", lena: "Das stimmt: Auch Murat hat Lena in der Küche gesehen." },
};
export const CONFESS = {
  lines: [
    { de: "Okay, okay! Ich war draußen, weil ich eine Torte für Lena gekauft habe. Sie hat morgen Geburtstag! Die Torte steht im Kühlschrank.", en: "OK, OK! I was outside because I bought a cake for Lena. It's her birthday tomorrow! The cake is in the fridge." },
    { de: "Bitte sag ihr nichts! Es soll eine Überraschung sein.", en: "Please don't tell her! It's supposed to be a surprise." },
  ],
  q: { q: "Warum hat Murat gelogen?", en: "Why did Murat lie?", opts: ["weil er den Laptop genommen hat", "weil er Lena überraschen möchte", "weil er zu spät gekommen ist"], a: 1, why: { 0: "Nein, Murat hat eine Torte gekauft. Der Laptop ist woanders.", 2: "Darum geht es nicht. Denk an die Torte!" } },
  rule: "Nach <b>weil</b> steht das Verb <b>ganz am Ende</b>: …, weil er es eilig <b>hatte</b>.",
  ruleEn: "After 'weil' the verb goes to the very end.",
  solve: { q: "Was ist wirklich passiert? Bau die Lösung", tiles: ["Herr Albrecht", "hat", "den falschen Laptop", "mitgenommen,", "weil", "er", "es eilig", "hatte."], ok: ["Herr Albrecht hat den falschen Laptop mitgenommen, weil er es eilig hatte."], en: "Herr Albrecht took the wrong laptop because he was in a hurry." },
};

// ---------- phone call (blurred: listen first) ----------
export const CALL = {
  id: "albrecht6", name: "Herr Albrecht", role: "Grünwerk GmbH · am Telefon", du: false, blur: true,
  labels: { ask: "höflich fragen", where: "Wo ist er?", bye: "Auf Wiederhören" },
  ai: {
    level: "an A2",
    who: "Herr Albrecht, about 50, sales manager at Grünwerk GmbH, polite, uses Sie, a bit scatterbrained.",
    scene: "Phone call in the evening. By mistake you took Lena Wolf's laptop instead of yours. You notice it only when asked, and you are embarrassed. You are in Kreuzberg, in the Adalbertstraße. When asked where exactly, say word for word: 'Ich stehe auf der Straßenseite von Haus Nummer 12, zwischen einem Pflanzkasten und einer Laterne.' You wear a suit; warn that many men wear suits there today.",
    goals: { ask: "politely says that you may have taken the wrong laptop, or asks you to check it", where: "asks where you are", bye: "says 'Auf Wiederhören' or 'Bis gleich' at the end" },
  },
  first: "start",
  nodes: {
    start: { say: "Albrecht, guten Abend!", en: "Albrecht, good evening!",
      replies: [
        { de: "Guten Abend, hier ist {name} Mansour von TechCycle. Kann es sein, dass Sie den falschen Laptop mitgenommen haben?", ok: true, next: "check", goals: ["ask"] },
        { de: "Guten Abend, Herr Albrecht! {name} Mansour hier. Könnten Sie bitte kurz Ihren Laptop prüfen?", ok: true, next: "check", goals: ["ask"] },
        { de: "Hallo, du hast unseren Laptop!", why: "He is a client: Sie, and politely. 'Kann es sein, dass Sie …?'", react: "Wie bitte? Wer ist denn da?" },
        { de: "Sie sind ein Dieb! Laptop zurück!", why: "It was probably a mistake. Ask politely: 'Kann es sein, dass Sie …?'", react: "Also, das ist ja unglaublich!" },
      ],
      accept: ["kann es sein", "könnten sie", "falschen laptop", "laptop"], acceptNext: "check", acceptGoals: ["ask"],
      hint: "Start politely: 'Kann es sein, dass Sie den falschen Laptop mitgenommen haben?'" },
    check: { say: "Moment, ich schaue mal nach. Oh nein! Das ist ja gar nicht mein Laptop! Das tut mir furchtbar leid!", en: "One moment, let me check. Oh no! This isn't my laptop at all! I'm terribly sorry!",
      replies: [
        { de: "Kein Problem, das kann passieren. Wo sind Sie gerade?", ok: true, next: "where", goals: ["where"] },
        { de: "Das macht nichts. Wo kann ich Sie treffen?", ok: true, next: "where", goals: ["where"] },
        { de: "Kein Problem. Wohin sind Sie gerade?", why: "Position (where someone IS) → WO: 'Wo sind Sie?' Wohin = where someone is GOING.", react: "Wohin? Nirgendwohin, ich stehe hier." },
      ],
      accept: ["wo sind", "wo kann", "wo genau", "treffen"], acceptNext: "where", acceptGoals: ["where"],
      hint: "Ask: 'Wo sind Sie gerade?'" },
    where: { say: "Ich bin noch in Kreuzberg, in der Adalbertstraße. Ich stehe auf der Straßenseite von Haus Nummer 12, zwischen einem Pflanzkasten und einer Laterne.", en: "I'm still in Kreuzberg, in Adalbertstraße. I'm standing on the same side of the street as number 12, between a planter and a street lamp.",
      replies: [
        { de: "Gut, ich komme sofort zu Ihnen. Bitte bleiben Sie dort.", ok: true, next: "suit" },
        { de: "Ich bin in zwanzig Minuten bei Ihnen.", ok: true, next: "suit" },
        { de: "Ich komme sofort zu Sie.", why: "zu + Dativ: zu Ihnen.", react: "Zu … mir? Ja, bitte!" },
      ],
      accept: ["komme", "bin in", "bleiben sie", "minuten"], acceptNext: "suit",
      hint: "Say: 'Ich komme sofort zu Ihnen.'" },
    suit: { say: "Vielen Dank! Ich trage einen Anzug. Aber Vorsicht: Hier tragen heute viele Männer einen Anzug!", en: "Thank you so much! I'm wearing a suit. But careful: a lot of men are wearing suits here today!",
      replies: [
        { de: "Alles klar, bis gleich! Auf Wiederhören!", ok: true, end: true, goals: ["bye"] },
        { de: "Kein Problem, ich finde Sie. Auf Wiederhören!", ok: true, end: true, goals: ["bye"] },
        { de: "Auf Wiedersehen!", why: "On the phone: 'Auf Wiederhören!'", react: "Am Telefon? Na, bis gleich dann!" },
      ],
      accept: ["wiederhören", "bis gleich", "bis dann"], acceptEnd: true, acceptGoals: ["bye"], hint: "End the call: 'Auf Wiederhören!'" },
  },
};
export const NOTES = [
  { q: "Auf welcher Straßenseite steht Herr Albrecht?", en: "On which side of the street is Herr Albrecht?", opts: ["auf der Seite vom Späti", "auf der Seite von Haus Nummer 12", "mitten auf der Straße"], a: 1, why: { 0: "Der Späti ist gegenüber von Haus Nummer 12." } },
  { q: "Wo genau?", en: "Where exactly?", opts: ["neben einem Mülleimer", "vor der U-Bahn", "zwischen einem Pflanzkasten und einer Laterne"], a: 2, why: { 0: "Vom Mülleimer hat er nichts gesagt.", 1: "Von der U-Bahn hat er nichts gesagt." } },
];

// ---------- the search ----------
export const MEN = {
  manB: "Herr Albrecht? Nein, ich heiße Krüger. Ich stehe hier neben dem Mülleimer und warte auf mein Taxi.",
  manC: "Nein, tut mir leid. Haus Nummer 12 ist auf der anderen Straßenseite!",
  manD: "Albrecht? Nein. Ich warte hier vor dem Späti auf meine Frau.",
};
export const HINT = "Denk an seine Worte: auf der Seite von Haus Nummer 12, zwischen Pflanzkasten und Laterne.";

export const SWAP = {
  id: "swap6", name: "Herr Albrecht", role: "Grünwerk GmbH · Adalbertstraße", du: false,
  labels: { give: "Laptop geben", check: "prüfen, ob …", bye: "verabschieden" },
  ai: {
    level: "an A2",
    who: "Herr Albrecht, about 50, sales manager at Grünwerk GmbH, polite, uses Sie, relieved and embarrassed.",
    scene: "Night in the Adalbertstraße. The learner found you and brings your laptop. You give back Lena Wolf's laptop. If asked to check, say the screen shows 'Willkommen, Lena'.",
    goals: { give: "gives you your laptop or says here is your laptop", check: "asks to check, or says they check, whether it is the right laptop", bye: "says thank you / goodbye" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Abend! Sind Sie {name} Mansour? Zum Glück haben Sie mich gefunden!", en: "Good evening! Are you {name} Mansour? Luckily you've found me!",
      replies: [
        { de: "Ja, das bin ich. Hier ist Ihr Laptop.", ok: true, next: "give", goals: ["give"] },
        { de: "Guten Abend! Ich habe Ihnen Ihren Laptop mitgebracht.", ok: true, next: "give", goals: ["give"] },
        { de: "Ja. Hier ist dein Laptop.", why: "Formal: 'Ihr Laptop' (dein → Ihr).", react: "Äh … danke. MEIN Laptop, ja." },
        { de: "Ich habe Sie Ihren Laptop mitgebracht.", why: "Person = Dativ: 'Ich habe IHNEN Ihren Laptop mitgebracht.'", react: "Mir? Sie haben ihn MIR mitgebracht, sehr nett!" },
      ],
      accept: ["ihr laptop", "ihren laptop", "das bin ich", "mitgebracht"], acceptNext: "give", acceptGoals: ["give"],
      hint: "Say: 'Hier ist Ihr Laptop.'" },
    give: { say: "Wunderbar, vielen Dank! Und hier ist der Laptop von Frau Wolf.", en: "Wonderful, thank you! And here is Frau Wolf's laptop.",
      replies: [
        { de: "Danke! Darf ich kurz prüfen, ob es der richtige ist?", ok: true, next: "check", goals: ["check"] },
        { de: "Einen Moment, ich schaue kurz, ob alles funktioniert.", ok: true, next: "check", goals: ["check"] },
        { de: "Darf ich prüfen, ob ist es der richtige?", why: "ob = like weil: the verb goes to the end: '…, ob es der richtige IST.'", react: "Ob es der richtige IST? Aber natürlich!" },
      ],
      accept: ["prüfen", "ob ", "schaue", "richtige"], acceptNext: "check", acceptGoals: ["check"],
      hint: "Ask: 'Darf ich kurz prüfen, ob es der richtige ist?'" },
    check: { say: "Natürlich! Schauen Sie, auf dem Bildschirm steht: „Willkommen, Lena“.", en: "Of course! Look, the screen says: 'Willkommen, Lena'.",
      replies: [
        { de: "Ja, das ist er! Vielen Dank und einen schönen Abend!", ok: true, end: true, goals: ["bye"] },
        { de: "Perfekt! Dann bis morgen, Herr Albrecht!", ok: true, end: true, goals: ["bye"] },
        { de: "Ja, das ist es! Tschüssi!", why: "der Laptop → 'das ist ER'. And with a client: 'Einen schönen Abend!'", react: "Äh … ja. Tschüssi." },
      ],
      accept: ["danke", "schönen abend", "bis morgen", "wiedersehen"], acceptEnd: true, acceptGoals: ["bye"], hint: "Say: 'Vielen Dank und einen schönen Abend!'" },
  },
};

// ---------- next morning: the report ----------
export const REPORT = {
  hello: { de: "Guten Morgen! Du hast ihn wirklich gefunden? Erzähl! Was ist passiert?", en: "Good morning! You really found it? Tell me! What happened?" },
  sentences: [
    { tiles: ["Er", "hat", "die Laptops", "verwechselt,", "weil", "sie", "gleich", "aussehen."], ok: ["Er hat die Laptops verwechselt, weil sie gleich aussehen."], en: "He mixed up the laptops because they look the same." },
    { tiles: ["Ich", "bin", "nach Kreuzberg", "gefahren,", "weil", "er", "dort", "gewartet hat."], ok: ["Ich bin nach Kreuzberg gefahren, weil er dort gewartet hat."], en: "I went to Kreuzberg because he was waiting there." },
  ],
  mail: {
    to: "Team Daten", subject: "Der Laptop ist wieder da",
    parts: [
      "Hallo zusammen,\n\nLenas Laptop ist wieder da! Herr Albrecht hat ihn aus Versehen ",
      { opts: ["mitgenommen", "mitnehmen", "mitgenehmt"], a: 0, why: { 1: "Perfekt: hat … mitgenommen.", 2: "nehmen – genommen: mitgenommen." } },
      ", ",
      { opts: ["deshalb", "weil", "aber"], a: 1, why: { 0: "Hier kommt der Grund, und das Verb steht am Ende: weil.", 2: "Hier kommt der Grund: weil." } },
      " er es eilig hatte. Die beiden Laptops sehen gleich aus. ",
      { opts: ["Weil", "Denn", "Deshalb"], a: 2, why: { 0: "Nach „weil“ steht das Verb am Ende. Hier steht „bekommen“ auf Platz 2: Deshalb.", 1: "Nach „denn“ steht zuerst das Subjekt. Hier kommt die Folge: Deshalb." } },
      " bekommen jetzt alle unsere Laptops einen Aufkleber.\n\nBitte prüft immer, ",
      { opts: ["ob", "dass", "wenn"], a: 0, why: { 1: "Ja oder nein? Dann „ob“: prüfen, ob …", 2: "Ja oder nein? Dann „ob“: prüfen, ob …" } },
      " ihr den richtigen Laptop habt.\n\nViele Grüße\n{name}",
    ],
  },
  bday: { q: "Und heute ist ein besonderer Tag für Lena. Was sagst du?", en: "And today is a special day for Lena. What do you say?", opts: ["Gute Besserung, Lena!", "Herzlichen Glückwunsch zum Geburtstag, Lena!", "Herzliches Beileid, Lena!"], a: 1, why: { 0: "Das sagt man, wenn jemand krank ist.", 2: "Oh nein! Das sagt man, wenn jemand gestorben ist." } },
  thanks: { de: "Oh, danke! Und eine Torte? Murat! Deshalb warst du gestern so nervös! Ihr seid die Besten.", en: "Oh, thank you! And a cake? Murat! That's why you were so nervous yesterday! You're the best." },
};

export const WORDS = {
  c6_msg: [{ id: "weg", de: "weg sein", en: "to be gone" }, { id: "verschwunden", de: "verschwinden – ist verschwunden", en: "to disappear – has disappeared" }, { id: "schreibtisch-auf", de: "auf dem Schreibtisch", en: "on the desk" }],
  c6_scene: [{ id: "spur", de: "die Spur, -en", en: "clue, trace" }, { id: "eigentum", de: "das Eigentum", en: "property" }, { id: "gehoert-wem", de: "Wem gehört …?", en: "Who does … belong to?" }, { id: "verlassen", de: "verlassen – hat verlassen", en: "to leave – has left" }],
  c6_witness: [{ id: "zeuge", de: "der Zeuge / die Zeugin", en: "witness" }, { id: "eilig", de: "Ich habe es eilig.", en: "I'm in a hurry." }, { id: "dabeihaben", de: "etwas dabeihaben", en: "to have something with you" }, { id: "aussehen-wie", de: "aussehen wie", en: "to look like" }, { id: "sorgen", de: "Mach dir keine Sorgen!", en: "Don't worry!" }],
  c6_contra: [{ id: "luegen", de: "lügen – hat gelogen", en: "to lie – has lied" }, { id: "beweis", de: "der Beweis, -e", en: "proof, evidence" }, { id: "weil", de: "weil + Verb am Ende", en: "because (verb at the end)" }, { id: "ueberraschung", de: "die Überraschung", en: "surprise" }],
  c6_call: [{ id: "kann-es-sein", de: "Kann es sein, dass …?", en: "Could it be that …?" }, { id: "zwischen", de: "zwischen dem … und der …", en: "between the … and the …" }, { id: "strassenseite", de: "auf der anderen Straßenseite", en: "on the other side of the street" }, { id: "tut-leid", de: "Das tut mir furchtbar leid!", en: "I'm terribly sorry!" }],
  c6_swap: [{ id: "ob", de: "Ich prüfe, ob …", en: "I'm checking whether …" }, { id: "zum-glueck", de: "zum Glück", en: "luckily" }, { id: "mitbringen", de: "mitbringen – hat mitgebracht", en: "to bring along" }],
  c6_report: [{ id: "verwechseln", de: "verwechseln – hat verwechselt", en: "to mix up" }, { id: "aus-versehen", de: "aus Versehen", en: "by accident" }, { id: "deshalb", de: "deshalb", en: "that's why, therefore" }, { id: "glueckwunsch", de: "Herzlichen Glückwunsch!", en: "Congratulations!" }],
};

export const MISSIONS = [
  { id: "c6-weil", de: "Sag heute dreimal laut, WARUM du etwas machst: „Ich trinke Kaffee, weil ich müde bin.“", en: "Say aloud three times today WHY you do something, using weil with the verb at the end." },
  { id: "c6-where", de: "Beschreib, wo fünf Dinge in deinem Zimmer stehen: neben, auf, unter, zwischen, hinter.", en: "Describe where five things in your room are: neben, auf, unter, zwischen, hinter." },
  { id: "c6-day", de: "Schreib ein kleines Protokoll von deinem Tag: vier Uhrzeiten und was du gemacht hast (Perfekt).", en: "Write a small log of your day: four times and what you did, in the Perfekt." },
];
