// Grammar pool for mixed practice. Every check draws ONE sentence from a rule that is due, never the same kind twice in a row.
// from = chapter in which the rule was first met. s = [sentence, English, right answer, wrong, wrong].
export const GRAMMAR = {
  akk: { from: 1, name: "der wird den", why: "Wen oder was? = Akkusativ. Nur „der“ ändert sich: der → den, ein → einen.", s: [
    ["Ich brauche ___ Schlüssel.", "I need the key.", "den", "der", "dem"],
    ["Hast du ___ Fahrschein?", "Do you have a ticket?", "einen", "ein", "einem"],
    ["Ich nehme ___ Kaffee ohne Zucker.", "I'll have a coffee without sugar.", "einen", "eine", "ein"],
    ["Kennst du ___ neuen Kollegen?", "Do you know the new colleague?", "den", "der", "das"],
    ["Wir suchen ___ Ausgang.", "We're looking for the exit.", "den", "dem", "der"] ] },
  verb: { from: 1, name: "Verb-Endung", why: "ich -e, du -st, er/sie -t, wir/Sie -en.", s: [
    ["Du ___ aber schnell!", "You learn fast!", "lernst", "lernt", "lerne"],
    ["Karim ___ aus Kairo.", "Karim comes from Cairo.", "kommt", "kommst", "kommen"],
    ["Wo ___ Sie, Herr Becker?", "Where do you live, Herr Becker?", "wohnen", "wohnt", "wohnst"],
    ["Ich ___ als Datenanalyst.", "I work as a data analyst.", "arbeite", "arbeitet", "arbeiten"],
    ["Lena ___ gern Tee.", "Lena likes drinking tea.", "trinkt", "trinkst", "trinke"] ] },
  dat: { from: 2, name: "mit, bei, zu + Dativ", why: "Nach mit, bei, zu, von, nach, aus steht immer der Dativ: dem, der, den.", s: [
    ["Ich fahre mit ___ Bus.", "I take the bus.", "dem", "den", "der"],
    ["Er wohnt bei ___ Eltern.", "He lives with his parents.", "seinen", "seine", "sein"],
    ["Ich gehe zu ___ Bank.", "I go to the bank.", "der", "die", "den"],
    ["Das ist ein Brief von ___ Vermieterin.", "This is a letter from the landlady.", "der", "die", "dem"],
    ["Sie kommt aus ___ Küche.", "She comes out of the kitchen.", "der", "die", "das"] ] },
  v2: { from: 3, name: "Verb auf Platz 2", why: "Im Hauptsatz steht das Verb immer auf Platz 2: Heute GEHE ich …", s: [
    ["Heute ___ nach Hause.", "Today I'm going home.", "gehe ich", "ich gehe", "gehen ich"],
    ["Um zehn Uhr ___ das Meeting.", "The meeting starts at ten.", "beginnt", "ist beginnt", "das beginnt"],
    ["Morgens ___ immer Kaffee.", "In the morning I always drink coffee.", "trinke ich", "ich trinke", "ich"],
    ["Dann ___ in die Küche.", "Then we go to the kitchen.", "gehen wir", "wir gehen", "wir"],
    ["Am Montag ___ keine Zeit.", "I have no time on Monday.", "habe ich", "ich habe", "ich bin"] ] },
  dusie: { from: 3, name: "du oder Sie", why: "du → dir, dein. Sie → Ihnen, Ihr (immer groß).", s: [
    ["Frau Brandt, wie geht es ___?", "Frau Brandt, how are you?", "Ihnen", "dir", "ihr"],
    ["Lena, ist das ___ Laptop?", "Lena, is that your laptop?", "dein", "Ihr", "deine"],
    ["Herr Becker, ___ bitte einen Moment!", "Herr Becker, wait a moment please!", "warten Sie", "wartest du", "wart"],
    ["Murat, ___ mir bitte mal!", "Murat, help me please!", "hilf", "helfen Sie", "hilfst"],
    ["Guten Tag, ist das ___ Termin um drei?", "Hello, is this your appointment at three? (formal)", "Ihr", "dein", "du"] ] },
  modal: { from: 4, name: "Modalverben", why: "Modalverb auf Platz 2, das andere Verb im Infinitiv ganz am Ende.", s: [
    ["Ich muss heute ein Konto ___.", "I have to open an account today.", "eröffnen", "eröffne", "eröffnet"],
    ["Hier ___ man nicht rauchen.", "You're not allowed to smoke here.", "darf", "dürfen", "will"],
    ["___ ich Sie etwas fragen?", "May I ask you something?", "Darf", "Musst", "Will"],
    ["Kannst du mir bitte ___?", "Can you help me please?", "helfen", "hilfst", "geholfen"],
    ["Sie ___ hier unterschreiben, sonst geht es nicht.", "You have to sign here, otherwise it won't work.", "müssen", "muss", "möchte"] ] },
  perfekt: { from: 5, name: "haben oder sein", why: "Bewegung A → B oder Veränderung: sein. Fast alles andere: haben.", s: [
    ["Ich ___ gestern nach Potsdam gefahren.", "I went to Potsdam yesterday.", "bin", "habe", "war"],
    ["Wir ___ am Samstag gekocht.", "We cooked on Saturday.", "haben", "sind", "waren"],
    ["Die Zahlen ___ gestiegen.", "The figures have risen.", "sind", "haben", "werden"],
    ["Er hat die E-Mail schon ___.", "He has already written the e-mail.", "geschrieben", "schreiben", "geschreibt"],
    ["Wann ___ du aufgestanden?", "When did you get up?", "bist", "hast", "warst"] ] },
  neben: { from: 6, name: "weil, dass, ob", why: "Nach weil, dass, ob, wenn, obwohl steht das Verb ganz am Ende.", s: [
    ["Ich bleibe zu Hause, weil ich krank ___.", "I'm staying home because I'm ill.", "bin", "habe", "ist"],
    ["Ich glaube, dass er morgen ___.", "I think he's coming tomorrow.", "kommt", "er kommt", "kommen"],
    ["Weißt du, ___ der Späti offen ist?", "Do you know whether the Späti is open?", "ob", "wenn", "dass"],
    ["Er sagt, dass er keine Zeit ___.", "He says that he has no time.", "hat", "haben", "ist"],
    ["Sie lacht, weil Murat ___.", "She's laughing because Murat is telling a joke.", "einen Witz erzählt", "erzählt einen Witz", "hat ein Witz"] ] },
  wo: { from: 6, name: "Wo? oder Wohin?", why: "Wo? = Dativ (dem, der). Wohin? = Akkusativ (den, die, das).", s: [
    ["Der Laptop steht auf ___ Tisch.", "The laptop is on the table.", "dem", "den", "der"],
    ["Stell den Laptop auf ___ Tisch!", "Put the laptop on the table!", "den", "dem", "der"],
    ["Ich gehe jetzt in ___ Küche.", "I'm going into the kitchen now.", "die", "der", "dem"],
    ["Murat ist in ___ Küche.", "Murat is in the kitchen.", "der", "die", "das"],
    ["Das Bild hängt an ___ Wand.", "The picture hangs on the wall.", "der", "die", "den"] ] },
  konj: { from: 7, name: "würde, könnte, hätte", why: "Höflich bitten und wünschen: ich würde …, ich hätte gern …, könnten Sie …?", s: [
    ["___ Sie mir bitte helfen?", "Could you help me, please?", "Könnten", "Konnten", "Kannst"],
    ["Ich ___ gern einen Kaffee.", "I'd like a coffee.", "hätte", "hatte", "wäre"],
    ["Ich ___ gern mehr Verantwortung übernehmen.", "I'd like to take on more responsibility.", "würde", "wurde", "werde"],
    ["Das ___ super!", "That would be great!", "wäre", "war", "hätte"],
    ["An deiner Stelle ___ ich warten.", "In your place I would wait.", "würde", "wurde", "hätte"] ] },
  folge: { from: 7, name: "deshalb oder obwohl", why: "deshalb + Verb auf Platz 2 (Folge). obwohl + Verb am Ende (Gegensatz).", s: [
    ["Der Server war kaputt, ___ konnte niemand arbeiten.", "The server was down, so nobody could work.", "deshalb", "obwohl", "weil"],
    ["Ich gehe joggen, ___ es regnet.", "I go jogging although it's raining.", "obwohl", "deshalb", "aber"],
    ["Es ist spät, ___ gehe ich jetzt.", "It's late, that's why I'm going now.", "deshalb", "weil", "obwohl"],
    ["Er kauft das Auto, ___ es teuer ist.", "He's buying the car although it's expensive.", "obwohl", "deshalb", "denn"],
    ["Sie hat viel geübt, ___ spricht sie so gut.", "She practised a lot, that's why she speaks so well.", "deshalb", "dass", "obwohl"] ] },
};
