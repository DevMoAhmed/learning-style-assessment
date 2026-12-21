// Chapter 5 "Der Kunde": a client day at TechCycle. Phone German, formal e-mail, describing a chart, Perfekt, presenting.

export const CHAPTER = { n: 5, id: "ch5", title: "Der Kunde", en: "The client", level: "A2", sub: "Telefon, E-Mail, Präsentation: Deutsch im Job." };

export const MESSAGES = {
  c5_welcome: {
    from: "Lena Wolf", time: "08:55",
    de: "Guten Morgen {name}! Heute um 14 Uhr kommt unser Kunde Grünwerk. Kannst du im Meeting unsere Verkaufszahlen vom ersten Halbjahr präsentieren? Herr Albrecht von Grünwerk ruft dich vorher noch an. Danach schick ihm bitte eine kurze Bestätigung per E-Mail. Du schaffst das! Lena",
    en: "Good morning {name}! Today at 2 pm our client Grünwerk is coming. Can you present our sales figures for the first half of the year in the meeting? Herr Albrecht from Grünwerk will call you before that. Afterwards please send him a short confirmation by e-mail. You can do it! Lena",
    step: "c5_msg", next: "c5_call", star: "c5_msg", words: "c5_msg", go: "Ab an den Schreibtisch",
    check: [
      { q: "Wann kommt der Kunde?", en: "When is the client coming?", opts: ["um 4 Uhr", "um 14 Uhr", "um 10 Uhr"], a: 1, why: { 0: "14 Uhr = 2 pm. Auf Deutsch sagt man im Büro meistens 14 Uhr." } },
      { q: "Was sollst du präsentieren?", en: "What should you present?", opts: ["die Verkaufszahlen", "das Passwort", "den Kalender"], a: 0 },
      { q: "Wer ruft dich an?", en: "Who will call you?", opts: ["Murat", "Frau Brandt", "Herr Albrecht"], a: 2 },
    ],
  },
};

export const ANSWER = {
  q: "Das Telefon klingelt. Wie meldest du dich?", en: "The phone rings. How do you answer?",
  opts: ["Hallo?", "TechCycle, {name} Mansour, guten Tag!", "Ja, wer ist da?"], a: 1,
  why: { 0: "Im Büro meldet man sich mit Firma und Namen: „TechCycle, … Mansour, guten Tag!“", 2: "Das klingt unhöflich. Im Büro: Firma + Name + guten Tag." },
};

export const CALL = {
  id: "albrecht", name: "Herr Albrecht", role: "Grünwerk GmbH · am Telefon", du: false, blur: true,
  labels: { time: "neue Uhrzeit", people: "nach Personen fragen", bye: "Auf Wiederhören" },
  ai: {
    who: "Herr Albrecht, about 50, sales manager at the client Grünwerk GmbH (garden supplies). Polite, formal (Sie), a bit hectic because he is stuck in traffic.",
    scene: "Phone call. You call the TechCycle employee who presents today. Your meeting today at 14:00 must move to 14:30 (say 'halb drei') because you are stuck in traffic (Stau). Two people come: Frau Lindner (your boss) and you. End the call with 'Auf Wiederhören'.",
    goals: { time: "confirms the new time 14:30 / halb drei", people: "asks how many people are coming", bye: "says 'Auf Wiederhören' at the end" },
  },
  first: "start",
  nodes: {
    start: { say: "Guten Tag! Hier ist Albrecht von der Firma Grünwerk. Es geht um unser Meeting heute. Leider stehen wir im Stau und schaffen 14 Uhr nicht. Geht es auch um halb drei?", en: "Hello! This is Albrecht from Grünwerk. It's about our meeting today. Unfortunately we're stuck in traffic and won't make it by 2. Is half past two (halb drei) OK too?",
      replies: [
        { de: "Ja, um halb drei geht es. Kein Problem.", ok: true, next: "people", goals: ["time"] },
        { de: "Ja, 14:30 Uhr passt gut.", ok: true, next: "people", goals: ["time"] },
        { de: "Ja, um 15:30 Uhr passt es.", why: "'halb drei' = half TO three = 2:30 (14:30), not 3:30!", react: "Nein, nein: halb drei. Also vierzehn Uhr dreißig." },
      ],
      accept: ["halb drei", "14:30", "14.30", "vierzehn uhr dreißig", "passt", "kein problem"], acceptNext: "people", acceptGoals: ["time"],
      hint: "Confirm: 'Ja, um halb drei geht es.' (halb drei = 14:30)" },
    people: { say: "Wunderbar, vielen Dank! Haben Sie noch eine Frage?", en: "Wonderful, thank you! Do you have any other question?",
      replies: [
        { de: "Ja: Wie viele Personen kommen?", ok: true, next: "count", goals: ["people"] },
        { de: "Wie viele Personen kommen zum Meeting?", ok: true, next: "count", goals: ["people"] },
        { de: "Wie alt sind Sie?", why: "Ask something useful for the meeting: 'Wie viele Personen kommen?'", react: "Äh … das ist eine sehr persönliche Frage!" },
      ],
      accept: ["wie viele", "personen", "leute", "wer kommt"], acceptNext: "count", acceptGoals: ["people"],
      hint: "Ask: 'Wie viele Personen kommen?'" },
    count: { say: "Wir kommen zu zweit: Frau Lindner, unsere Chefin, und ich.", en: "There will be two of us: Frau Lindner, our boss, and me.",
      replies: [
        { de: "Alles klar. Dann bis später. Auf Wiederhören!", ok: true, end: true, goals: ["bye"] },
        { de: "Gut, bis halb drei! Auf Wiederhören!", ok: true, end: true, goals: ["bye"] },
        { de: "Auf Wiedersehen!", why: "On the phone you don't SEE each other (sehen), you HEAR each other: 'Auf Wiederhören!'", react: "Haha, wir sehen uns ja gar nicht. Wir telefonieren!" },
        { de: "Tschüss, bis gleich!", why: "With a client, formal: 'Auf Wiederhören!'", react: "Äh … ja. Tschüss." },
      ],
      accept: ["wiederhören"], acceptEnd: true, acceptGoals: ["bye"],
      hint: "End the call: 'Auf Wiederhören!'" },
  },
};
export const NOTES = [
  { q: "Wann ist das Meeting jetzt?", en: "When is the meeting now?", opts: ["um 14:00 Uhr", "um 14:30 Uhr", "um 15:30 Uhr"], a: 1, why: { 0: "Das war der alte Termin. Herr Albrecht sagt: halb drei.", 2: "„halb drei“ = 14:30. Halb = 30 Minuten VOR der vollen Stunde." } },
  { q: "Wie viele Personen kommen von Grünwerk?", en: "How many people come from Grünwerk?", opts: ["zwei", "drei", "vier"], a: 0, why: { 1: "„zu zweit“ = zwei Personen: Frau Lindner und Herr Albrecht.", 2: "„zu zweit“ = zwei Personen." } },
  { q: "Warum kommen sie später?", en: "Why are they coming later?", opts: ["Sie sind krank.", "Sie stehen im Stau.", "Die U-Bahn fährt nicht."], a: 1 },
];

export const MAIL = {
  to: "Herr Albrecht (Grünwerk)", subject: "Termin heute, 14:30 Uhr",
  parts: [
    { opts: ["Sehr geehrte Herr Albrecht,", "Sehr geehrter Herr Albrecht,", "Hallo Albrecht,"], a: 1, why: { 0: "Herr → Sehr geehrter (mit -r). Frau → Sehr geehrte.", 2: "Einem Kunden schreibst du formell: „Sehr geehrter Herr Albrecht,“." } },
    "\nvielen Dank für ",
    { opts: ["deinen", "Ihr", "Ihren"], a: 2, why: { 0: "Einen Kunden siezt du: Ihr / Ihren (groß geschrieben).", 1: "der Anruf → für + Akkusativ: für Ihren Anruf." } },
    " Anruf. Hiermit bestätige ich unseren Termin heute ",
    { opts: ["am", "um", "im"], a: 1, why: { 0: "am + Tag (am Freitag). Uhrzeit → um.", 2: "im + Monat (im Mai). Uhrzeit → um." } },
    " 14:30 Uhr im Raum „Spree“.\nWir freuen uns auf ",
    { opts: ["Ihren Besuch.", "deinen Besuch.", "Ihre Besuch."], a: 0, why: { 1: "Formell: Ihren.", 2: "der Besuch → Akkusativ: Ihren Besuch." } },
    "\n",
    { opts: ["Mit freundlichen Grüßen", "Viele Grüß", "Mit freundliche Grüße"], a: 0, why: { 1: "Formell: „Mit freundlichen Grüßen“.", 2: "Mit + Dativ Plural: mit freundlichen Grüßen." } },
    "\n{name} Mansour\nTechCycle GmbH · Team Daten",
  ],
};

// Sales of refurbished devices, first half of the year.
export const CHART = {
  title: "Verkaufte Geräte · 1. Halbjahr", months: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun"], vals: [1100, 1000, 1300, 1300, 1800, 1600], sum: "8.100",
  note: "Notiz von Lena: Juni → Lieferproblem, weniger Geräte im Lager.",
  vocab: [["steigen", "ist gestiegen", "↑"], ["sinken", "ist gesunken", "↓"], ["gleich bleiben", "ist gleich geblieben", "→"]],
  qs: [
    { q: "In welchem Monat waren die Verkäufe am höchsten?", en: "In which month were sales highest?", opts: ["im März", "im Mai", "im Juni"], a: 1, why: { 0: "März: 1.300. Schau, welcher Balken am höchsten ist.", 2: "Juni: 1.600. Es gibt einen höheren Balken." } },
    { q: "Was ist im April passiert?", en: "What happened in April?", opts: ["Die Verkäufe sind gestiegen.", "Die Verkäufe sind gleich geblieben.", "Die Verkäufe sind gesunken."], a: 1, why: { 0: "März 1.300, April 1.300: keine Veränderung.", 2: "März 1.300, April 1.300: keine Veränderung." } },
    { q: "Um wie viel Prozent sind die Verkäufe im März gestiegen?", en: "By what percent did sales rise in March?", opts: ["um 13 Prozent", "um 30 Prozent", "um 300 Prozent"], a: 1, why: { 0: "Von 1.000 auf 1.300 = plus 300. 300 von 1.000 = 30 Prozent.", 2: "300 Geräte mehr, aber das sind 30 Prozent (300 von 1.000)." } },
  ],
};

export const MURAT = {
  id: "murat5", name: "Murat", role: "Data Engineer · Küche", du: true,
  labels: { weekend: "Wochenende (Perfekt)", ask: "zurückfragen", luck: "danke sagen" },
  ai: {
    who: "Murat, 29, data engineer at TechCycle, from Hamburg, funny and relaxed, says 'du'.",
    scene: "Office kitchen, 13:45. Small talk about the weekend. You visited your family in Hamburg (walked along the Elbe, ate Fischbrötchen). Use the Perfekt tense and gently correct haben/sein. Wish your colleague luck for the 14:30 presentation.",
    goals: { weekend: "says what they did at the weekend in the Perfekt tense", ask: "asks you about your weekend", luck: "thanks you for the good-luck wish" },
  },
  first: "start",
  nodes: {
    start: { say: "Hey {name}! Na, was hast du am Wochenende gemacht?", en: "Hey {name}! So, what did you do at the weekend?",
      replies: [
        { de: "Ich habe ein Buch gelesen und Deutsch gelernt.", ok: true, next: "ask", goals: ["weekend"] },
        { de: "Ich bin nach Potsdam gefahren.", ok: true, next: "ask", goals: ["weekend"] },
        { de: "Ich habe nach Potsdam gefahren.", why: "fahren = movement from A to B → Perfekt with SEIN: 'Ich bin nach Potsdam gefahren.'", react: "Du HAST gefahren? Du meinst: Du BIST gefahren!" },
        { de: "Ich mache am Wochenende Sport.", why: "He asks about the past (hast … gemacht). Perfekt: 'Ich habe Sport gemacht.'", react: "Schön, aber was hast du gemacht? Das Wochenende ist vorbei!" },
      ],
      accept: [], acceptRe: "\\b(habe|hab|bin)\\b.*\\b(ge\\w+|\\w+iert|\\w+(ver|be|er)\\w+t)\\b", acceptNext: "ask", acceptGoals: ["weekend"],
      hint: "Perfekt: 'Ich habe … gemacht / gelesen.' or 'Ich bin … gefahren / gegangen.'" },
    ask: { say: "Cool! Ich war in Hamburg bei meiner Familie.", en: "Cool! I was in Hamburg with my family.",
      replies: [
        { de: "Schön! Was hast du in Hamburg gemacht?", ok: true, next: "luck", goals: ["ask"] },
        { de: "Und wie war es?", ok: true, next: "luck", goals: ["ask"] },
        { de: "Was machst du in Hamburg gestern?", why: "Past → Perfekt: 'Was hast du in Hamburg gemacht?'", react: "Gestern? Ich war am Wochenende da. Du meinst: Was ich gemacht HABE?" },
      ],
      accept: ["wie war", "was hast", "gemacht", "schön", "toll", "cool"], acceptNext: "luck", acceptGoals: ["ask"],
      hint: "Ask back: 'Was hast du gemacht?' or 'Wie war es?'" },
    luck: { say: "Wir sind an der Elbe spazieren gegangen und haben Fischbrötchen gegessen. Und jetzt: viel Glück bei der Präsentation!", en: "We went for a walk by the Elbe and ate fish rolls. And now: good luck with the presentation!",
      replies: [
        { de: "Danke! Ich bin ein bisschen nervös.", ok: true, end: true, goals: ["luck"] },
        { de: "Danke schön, Murat!", ok: true, end: true, goals: ["luck"] },
        { de: "Ich habe Glück gegessen.", why: "Just say thanks: 'Danke!'", react: "Glück gegessen? Haha, du bist lustig." },
      ],
      accept: ["danke"], acceptEnd: true, acceptGoals: ["luck"],
      hint: "Say thanks: 'Danke!'" },
  },
};

export const PRESENT = {
  intro: { who: "Lena", k: "lena", de: "Herzlich willkommen, Frau Lindner, Herr Albrecht! {name} zeigt Ihnen heute unsere Verkaufszahlen.", en: "Welcome, Frau Lindner, Herr Albrecht! {name} is showing you our sales figures today." },
  hello: { who: "Frau Lindner", k: "lindner", de: "Guten Tag! Wir sind gespannt.", en: "Hello! We're curious." },
  rule: "Perfekt: <b>haben</b> oder <b>sein</b> auf Platz 2, das <b>Partizip</b> (verkauft, gestiegen, gesunken) ganz am Ende. Steigen und sinken = Veränderung → <b>sein</b>.",
  ruleEn: "Perfekt: haben/sein in position 2, the participle at the very end. steigen/sinken (change of state) take sein.",
  sentences: [
    { tiles: ["Im Mai", "haben", "wir", "1.800 Geräte", "verkauft."], ok: ["Im Mai haben wir 1.800 Geräte verkauft.", "Wir haben im Mai 1.800 Geräte verkauft."], en: "In May we sold 1,800 devices." },
    { tiles: ["Im März", "sind", "die Verkäufe", "um 30 Prozent", "gestiegen."], ok: ["Im März sind die Verkäufe um 30 Prozent gestiegen.", "Die Verkäufe sind im März um 30 Prozent gestiegen."], en: "In March sales rose by 30 percent." },
    { tiles: ["Im Juni", "sind", "die Verkäufe", "leicht", "gesunken."], ok: ["Im Juni sind die Verkäufe leicht gesunken.", "Die Verkäufe sind im Juni leicht gesunken."], en: "In June sales fell slightly." },
  ],
  qs: [
    { who: "Herr Albrecht", k: "albrecht", q: "Und warum sind die Verkäufe im Juni gesunken?", en: "And why did sales fall in June?", opts: ["Wir haben im Juni Urlaub gemacht.", "Wir hatten weniger Geräte im Lager.", "Die Kunden sind nach Hamburg gefahren."], a: 1, why: { 0: "Schau auf Lenas Notiz: Juni → Lieferproblem.", 2: "Schau auf Lenas Notiz: Juni → weniger Geräte im Lager." } },
    { who: "Frau Lindner", k: "lindner", q: "Wie viele Geräte haben Sie im ersten Halbjahr insgesamt verkauft?", en: "How many devices did you sell in total in the first half-year?", opts: ["1.800", "8.100", "81.000"], a: 1, why: { 0: "1.800 ist nur der Mai. Insgesamt = alle Monate zusammen (Summe).", 2: "Zu viel! Schau auf die Summe unter dem Diagramm." } },
  ],
  thanks: { who: "Frau Lindner", k: "lindner", de: "Vielen Dank, das war sehr klar und interessant!", en: "Thank you very much, that was very clear and interesting!" },
  end: { who: "Lena", k: "lena", de: "Super gemacht, {name}! Deine erste Präsentation auf Deutsch. Jetzt hast du Feierabend verdient.", en: "Great job, {name}! Your first presentation in German. Now you've earned your evening off." },
};

export const WORDS = {
  c5_msg: [{ id: "kunde", de: "der Kunde / die Kundin", en: "client" }, { id: "verkaufszahlen", de: "die Verkaufszahlen", en: "sales figures" }, { id: "praesentieren", de: "präsentieren", en: "to present" }, { id: "halbjahr", de: "das Halbjahr", en: "half-year" }],
  c5_call: [{ id: "wiederhoeren", de: "Auf Wiederhören!", en: "Goodbye! (on the phone)" }, { id: "stau", de: "im Stau stehen", en: "to be stuck in traffic" }, { id: "halb-drei", de: "halb drei", en: "half past two (2:30)" }, { id: "zu-zweit", de: "zu zweit", en: "the two of us / two people" }],
  c5_mail: [{ id: "sehr-geehrter", de: "Sehr geehrter Herr … / Sehr geehrte Frau …", en: "Dear Mr … / Dear Ms …" }, { id: "bestaetigen", de: "bestätigen", en: "to confirm" }, { id: "mfg", de: "Mit freundlichen Grüßen", en: "Kind regards (formal)" }, { id: "anruf", de: "der Anruf", en: "phone call" }],
  c5_chart: [{ id: "gestiegen", de: "steigen – ist gestiegen", en: "to rise – has risen" }, { id: "gesunken", de: "sinken – ist gesunken", en: "to fall – has fallen" }, { id: "gleich-geblieben", de: "gleich bleiben", en: "to stay the same" }, { id: "prozent", de: "das Prozent", en: "percent" }],
  c5_murat: [{ id: "wochenende-gemacht", de: "Was hast du am Wochenende gemacht?", en: "What did you do at the weekend?" }, { id: "spazieren", de: "spazieren gehen", en: "to go for a walk" }, { id: "nervoes", de: "nervös", en: "nervous" }],
  c5_present: [{ id: "insgesamt", de: "insgesamt", en: "in total" }, { id: "lager", de: "das Lager", en: "warehouse / stock" }, { id: "verkauft", de: "verkaufen – hat verkauft", en: "to sell – has sold" }, { id: "gespannt", de: "Wir sind gespannt.", en: "We're curious / looking forward to it." }],
};

export const MISSIONS = [
  { id: "c5-weekend", de: "Erzähl im Perfekt, was du am Wochenende gemacht hast: drei Sätze (habe … gemacht, bin … gefahren).", en: "Tell what you did at the weekend in the Perfekt: three sentences." },
  { id: "c5-phone", de: "Üb laut den Telefon-Anfang und das Ende: „[Firma], [Name], guten Tag!“ … „Auf Wiederhören!“", en: "Practise the phone opening and closing aloud." },
  { id: "c5-chart", de: "Nimm ein Diagramm von deiner Arbeit und beschreib es in zwei Sätzen: „… ist gestiegen / gesunken.“", en: "Describe a chart from your real job in two German sentences." },
];
