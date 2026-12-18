// Grammar topics with short explanations and practice items.
// mc:    {t:'mc', q, opts, a (index), why}
// type:  {t:'type', q, a:[accepted answers], why}
// order: {t:'order', words:[chunks], a:[all correct sentences], en, why}

export const TOPICS = [
  {
    id: 'artikel', title: 'der, die, das', level: 'A1',
    explain: [
      'Every German noun has a gender: der (masculine), die (feminine), das (neuter).',
      'Always learn a noun together with its article: der Bericht, die Datei, das Meeting.',
      'Nouns ending in -ung, -heit, -keit, -ion, -tät are die: die Bestellung, die Information.',
      'Nouns ending in -chen or -lein are das: das Brötchen, das Fräulein.',
      'Many English loanwords are das (das Team, das Meeting, das Update), but not all: der Computer, der Laptop, die E-Mail.',
      'In the plural the article is always die: die Berichte, die Dateien.'
    ],
    items: [
      { t: 'mc', q: '___ Bericht ist fertig.', opts: ['Der', 'Die', 'Das'], a: 0, why: 'Bericht is masculine: der Bericht.' },
      { t: 'mc', q: '___ Bestellung ist noch nicht da.', opts: ['Der', 'Die', 'Das'], a: 1, why: 'Nouns ending in -ung are always die: die Bestellung.' },
      { t: 'mc', q: '___ Meeting dauert eine Stunde.', opts: ['Der', 'Die', 'Das'], a: 2, why: 'das Meeting (neuter, like many English loanwords).' },
      { t: 'mc', q: '___ Rechnung liegt im Anhang.', opts: ['Der', 'Die', 'Das'], a: 1, why: '-ung = die: die Rechnung.' },
      { t: 'mc', q: '___ Dateien sind im Ordner.', opts: ['Der', 'Die', 'Das'], a: 1, why: 'Plural always takes die: die Dateien.' },
      { t: 'mc', q: '___ Brötchen ist für dich.', opts: ['Der', 'Die', 'Das'], a: 2, why: 'Nouns ending in -chen are always das.' },
      { t: 'type', q: '___ Computer ist kaputt. (der/die/das)', a: ['Der'], why: 'der Computer.' },
      { t: 'type', q: '___ Information ist wichtig. (der/die/das)', a: ['Die'], why: 'Nouns ending in -ion are die.' },
      { t: 'type', q: '___ Team ist sehr gut. (der/die/das)', a: ['Das'], why: 'das Team.' },
      { t: 'type', q: 'Wo ist ___ Laptop? (der/die/das)', a: ['der'], why: 'der Laptop (das Laptop also exists, but der is more common).' },
      { t: 'order', words: ['ist', 'Die Tabelle', 'sehr lang'], a: ['Die Tabelle ist sehr lang.'], en: 'The table is very long.', why: 'die Tabelle, verb in position 2.' },
      { t: 'order', words: ['ist', 'Der Kunde', 'sehr freundlich'], a: ['Der Kunde ist sehr freundlich.'], en: 'The customer is very friendly.', why: 'der Kunde, verb in position 2.' }
    ]
  },
  {
    id: 'praesens', title: 'Present tense', level: 'A1',
    explain: [
      'Take the stem (arbeiten → arbeit-) and add the ending: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.',
      'Stems ending in -t or -d add an extra e: du arbeitest, er arbeitet, sie findet.',
      'sein: ich bin, du bist, er ist, wir sind, ihr seid, sie/Sie sind.',
      'haben: ich habe, du hast, er hat, wir haben, ihr habt, sie/Sie haben.',
      'Some verbs change the vowel with du and er/sie/es: sprechen → er spricht, fahren → er fährt, lesen → er liest.'
    ],
    items: [
      { t: 'type', q: 'Ich ___ als Datenanalyst. (arbeiten)', a: ['arbeite'], why: 'ich + -e: ich arbeite.' },
      { t: 'type', q: 'Wir ___ heute ein Meeting. (haben)', a: ['haben'], why: 'wir haben.' },
      { t: 'type', q: 'Du ___ sehr schnell. (schreiben)', a: ['schreibst'], why: 'du + -st: du schreibst.' },
      { t: 'type', q: 'Er ___ den Bericht. (prüfen)', a: ['prüft'], why: 'er + -t: er prüft.' },
      { t: 'type', q: 'Frau Weber ___ Deutsch und Englisch. (sprechen)', a: ['spricht'], why: 'sprechen changes e → i with er/sie/es: sie spricht.' },
      { t: 'type', q: 'Was ___ Sie von Beruf? (sein)', a: ['sind'], why: 'Sie (formal) sind.' },
      { t: 'mc', q: 'Ich ___ heute müde.', opts: ['bin', 'ist', 'bist'], a: 0, why: 'ich bin.' },
      { t: 'mc', q: '___ du heute Zeit?', opts: ['Habt', 'Hast', 'Hat'], a: 1, why: 'du hast.' },
      { t: 'mc', q: 'Ihr ___ ein tolles Team.', opts: ['seid', 'sind', 'seit'], a: 0, why: 'ihr seid. (seit with t is a preposition: since.)' },
      { t: 'mc', q: 'Mein Kollege ___ jeden Tag mit dem Fahrrad.', opts: ['fahrt', 'fährt', 'fahren'], a: 1, why: 'fahren changes a → ä with er/sie/es: er fährt.' },
      { t: 'order', words: ['arbeitet', 'Mein Team', 'in Berlin'], a: ['Mein Team arbeitet in Berlin.'], en: 'My team works in Berlin.', why: 'Subject first, verb in position 2.' },
      { t: 'order', words: ['hat', 'Jonas', 'heute', 'viele Termine'], a: ['Jonas hat heute viele Termine.'], en: 'Jonas has a lot of appointments today.', why: 'er/sie (Jonas) hat. Time usually comes before the object.' }
    ]
  },
  {
    id: 'verb2', title: 'Verb in position 2', level: 'A1',
    explain: [
      'In a normal statement the conjugated verb is always the 2nd element.',
      'Position 1 can be the subject, a time, a place or an object: Ich arbeite heute. / Heute arbeite ich.',
      'If something else is in position 1, the subject moves right after the verb (inversion).',
      'One position can be several words: Am Montag | habe | ich ein Meeting.',
      'und, aber, oder, denn do not count as a position: Ich bin müde, aber ich arbeite noch.'
    ],
    items: [
      { t: 'order', words: ['arbeite', 'Heute', 'ich', 'im Büro'], a: ['Heute arbeite ich im Büro.'], en: 'Today I am working in the office.', why: 'Time in position 1, so the verb comes next, then the subject.' },
      { t: 'order', words: ['habe', 'Am Montag', 'ich', 'ein Meeting'], a: ['Am Montag habe ich ein Meeting.'], en: 'On Monday I have a meeting.', why: 'Am Montag is position 1, habe is position 2.' },
      { t: 'order', words: ['schreibe', 'Morgen', 'ich', 'den Bericht'], a: ['Morgen schreibe ich den Bericht.'], en: 'Tomorrow I will write the report.', why: 'Time first, then verb, then subject.' },
      { t: 'order', words: ['beginnt', 'Um neun Uhr', 'das Meeting'], a: ['Um neun Uhr beginnt das Meeting.'], en: 'The meeting starts at nine.', why: 'Um neun Uhr is one position; the verb follows directly.' },
      { t: 'mc', q: 'Heute ___ im Homeoffice.', opts: ['ich arbeite', 'arbeite ich', 'arbeiten ich'], a: 1, why: 'Heute is position 1, so the verb comes before ich.' },
      { t: 'mc', q: 'Am Freitag ___ eine Präsentation.', opts: ['wir haben', 'haben wir', 'wir hat'], a: 1, why: 'Inversion after a time expression: haben wir.' },
      { t: 'mc', q: 'Ich bin müde, aber ___ noch zwei E-Mails.', opts: ['ich schreibe', 'schreibe ich', 'schreiben ich'], a: 0, why: 'aber does not count as a position, so normal order: ich schreibe.' },
      { t: 'mc', q: 'Nach dem Meeting ___ Mittagspause.', opts: ['wir machen', 'machen wir', 'macht wir'], a: 1, why: 'Nach dem Meeting is position 1: machen wir.' },
      { t: 'type', q: 'Morgen ___ ich nach Berlin. (fahren)', a: ['fahre'], why: 'Verb in position 2: Morgen fahre ich …' },
      { t: 'type', q: 'Jeden Montag ___ wir den Wochenbericht. (machen)', a: ['machen'], why: 'wir machen, verb right after the time expression.' },
      { t: 'type', q: 'Um acht Uhr ___ mein Chef ins Büro. (kommen)', a: ['kommt'], why: 'mein Chef = er: kommt, in position 2.' }
    ]
  },
  {
    id: 'fragen', title: 'Questions', level: 'A1',
    explain: [
      'W-questions: question word in position 1, verb in position 2: Wann beginnt das Meeting?',
      'Question words: wer (who), was (what), wann (when), wo (where), woher (where from), wohin (where to), wie (how), warum (why), wie viele (how many).',
      'Yes/no questions start with the verb: Hast du Zeit? Ist der Bericht fertig?',
      'Polite requests often start with a modal verb: Können Sie mir helfen?',
      'To say yes to a negative question, use doch: Hast du keine Zeit? – Doch!'
    ],
    items: [
      { t: 'mc', q: '___ beginnt das Meeting? – Um zehn Uhr.', opts: ['Wo', 'Wann', 'Wer'], a: 1, why: 'Asking for a time: wann.' },
      { t: 'mc', q: '___ kommen Sie? – Aus Ägypten.', opts: ['Woher', 'Wohin', 'Wo'], a: 0, why: 'Asking for origin: woher.' },
      { t: 'mc', q: '___ ist dein Chef? – Herr Klein.', opts: ['Was', 'Wer', 'Wie'], a: 1, why: 'Asking for a person: wer.' },
      { t: 'mc', q: '___ Bestellungen haben wir heute? – 120.', opts: ['Wie viel', 'Wie viele', 'Wann'], a: 1, why: 'Countable plural nouns take wie viele.' },
      { t: 'type', q: '___ heißen Sie? – Ich heiße Mohamed. (question word)', a: ['Wie'], why: 'Wie heißen Sie? = What is your name?' },
      { t: 'type', q: '___ wohnen Sie? – In Kairo. (question word)', a: ['Wo'], why: 'Asking for a place: wo.' },
      { t: 'type', q: '___ du heute Zeit? (haben)', a: ['Hast'], why: 'Yes/no question: verb first, du hast.' },
      { t: 'type', q: '___ Sie mir bitte helfen? (können)', a: ['Können'], why: 'Polite request: Können Sie …?' },
      { t: 'order', words: ['beginnt', 'Wann', 'die Präsentation'], a: ['Wann beginnt die Präsentation?'], en: 'When does the presentation start?', why: 'Question word, then verb, then subject.' },
      { t: 'order', words: ['du', 'Kannst', 'mir', 'die Datei', 'schicken'], a: ['Kannst du mir die Datei schicken?'], en: 'Can you send me the file?', why: 'Yes/no question: verb first; the infinitive goes to the end.' },
      { t: 'order', words: ['arbeitest', 'Wie lange', 'du', 'schon', 'hier'], a: ['Wie lange arbeitest du schon hier?'], en: 'How long have you been working here?', why: 'Wie lange is position 1, the verb is position 2.' }
    ]
  },
  {
    id: 'trennbar', title: 'Separable verbs', level: 'A1',
    explain: [
      'Some verbs have a prefix that splits off: anrufen, anfangen, teilnehmen, zurückrufen, herunterladen.',
      'In the present tense the prefix goes to the very end: Ich rufe den Kunden an.',
      'With a modal verb the verb stays together at the end: Ich muss den Kunden anrufen.',
      'In the Perfekt, ge- goes between prefix and verb: angerufen, angefangen, teilgenommen.',
      'Separable prefixes: an-, auf-, aus-, ein-, mit-, vor-, zu-, zurück-. The prefixes be-, er-, ver- never separate: bestellen, verstehen.'
    ],
    items: [
      { t: 'type', q: 'Ich ___ den Kunden morgen an. (anrufen)', a: ['rufe'], why: 'ich rufe … an: the prefix an goes to the end.' },
      { t: 'type', q: 'Das Meeting ___ um neun Uhr an. (anfangen)', a: ['fängt'], why: 'es fängt … an (a → ä with er/sie/es).' },
      { t: 'type', q: 'Kannst du mich später ___? (zurückrufen)', a: ['zurückrufen'], why: 'After a modal the verb stays in one piece at the end.' },
      { t: 'type', q: 'Ich habe den Kunden gestern ___. (anrufen)', a: ['angerufen'], why: 'Perfekt: an + ge + rufen = angerufen.' },
      { t: 'mc', q: 'Ich ___ heute an einem Workshop teil.', opts: ['nehme', 'teilnehme', 'nimmt'], a: 0, why: 'teilnehmen splits: ich nehme … teil.' },
      { t: 'mc', q: 'Er muss die Präsentation morgen ___.', opts: ['stellt vor', 'vorstellen', 'vorgestellt'], a: 1, why: 'After a modal: infinitive at the end, written as one word.' },
      { t: 'mc', q: 'Ich ___ den Laptop heute zurück.', opts: ['schicke', 'zurückschicke', 'schickt'], a: 0, why: 'zurückschicken splits: ich schicke … zurück.' },
      { t: 'mc', q: 'Which verb is NOT separable?', opts: ['anrufen', 'verstehen', 'aufmachen'], a: 1, why: 'ver- never separates: ich verstehe.' },
      { t: 'order', words: ['rufe', 'Ich', 'den Kunden', 'an'], a: ['Ich rufe den Kunden an.'], en: 'I am calling the customer.', why: 'Verb in position 2, prefix at the end.' },
      { t: 'order', words: ['fängt', 'Die Schulung', 'um zehn Uhr', 'an'], a: ['Die Schulung fängt um zehn Uhr an.'], en: 'The training starts at ten.', why: 'fängt in position 2, an at the end.' },
      { t: 'order', words: ['muss', 'Ich', 'die Datei', 'herunterladen'], a: ['Ich muss die Datei herunterladen.'], en: 'I have to download the file.', why: 'Modal in position 2, infinitive (one word) at the end.' }
    ]
  },
  {
    id: 'modal', title: 'Modal verbs', level: 'A1',
    explain: [
      'können (can), müssen (must, have to), wollen (want), möchten (would like), dürfen (may, be allowed), sollen (should).',
      'The modal is in position 2 and the main verb goes to the end as an infinitive: Ich muss den Bericht schreiben.',
      'ich and er/sie/es have the same form, without -t: ich kann, er kann; ich muss, er muss.',
      'The vowel changes in the singular: können → ich kann, müssen → ich muss, dürfen → ich darf, wollen → ich will.',
      'möchten is the polite way to say what you want: ich möchte, du möchtest, er möchte.',
      'nicht müssen = do not have to; nicht dürfen = must not.'
    ],
    items: [
      { t: 'mc', q: 'Ich ___ heute bis 18 Uhr arbeiten.', opts: ['muss', 'musst', 'müssen'], a: 0, why: 'ich muss (no ending).' },
      { t: 'mc', q: '___ Sie mir bitte die Rechnung schicken?', opts: ['Können', 'Kann', 'Könnt'], a: 0, why: 'Sie können.' },
      { t: 'mc', q: 'Hier ___ man nicht rauchen.', opts: ['darf', 'dürft', 'darfst'], a: 0, why: 'man works like er: man darf.' },
      { t: 'mc', q: 'Ich ___ einen Kaffee, bitte.', opts: ['möchte', 'möchtet', 'mag'], a: 0, why: 'Ordering politely: ich möchte.' },
      { t: 'mc', q: 'Du ___ das heute nicht machen, es hat Zeit bis Freitag.', opts: ['darfst', 'musst', 'willst'], a: 1, why: 'nicht müssen = it is not necessary.' },
      { t: 'type', q: 'Er ___ sehr gut programmieren. (können)', a: ['kann'], why: 'er kann (same as ich kann).' },
      { t: 'type', q: 'Wir ___ das Problem schnell lösen. (müssen)', a: ['müssen'], why: 'wir müssen.' },
      { t: 'type', q: '___ du mit uns Mittag essen? (wollen)', a: ['Willst'], why: 'du willst; yes/no question, so verb first.' },
      { t: 'type', q: 'Ich ___ später in Deutschland arbeiten. (möchten)', a: ['möchte'], why: 'ich möchte.' },
      { t: 'order', words: ['muss', 'Ich', 'den Bericht', 'heute', 'fertig machen'], a: ['Ich muss den Bericht heute fertig machen.', 'Ich muss heute den Bericht fertig machen.'], en: 'I have to finish the report today.', why: 'Modal in position 2, infinitive at the end.' },
      { t: 'order', words: ['Sie', 'Können', 'mich', 'morgen', 'anrufen'], a: ['Können Sie mich morgen anrufen?'], en: 'Can you call me tomorrow?', why: 'Question: modal first, infinitive at the end. Short pronouns like mich come early.' }
    ]
  },
  {
    id: 'negation', title: 'nicht or kein?', level: 'A1',
    explain: [
      'kein negates a noun that would have ein or no article: Ich habe ein Auto → Ich habe kein Auto. Ich habe Zeit → Ich habe keine Zeit.',
      'kein has the same endings as ein: kein Bericht, keine Datei, kein Problem, keine Fehler (plural), keinen Laptop (accusative).',
      'nicht negates verbs, adjectives, adverbs, names and nouns with der/die/das: Das ist nicht richtig. Ich finde die Datei nicht.',
      'nicht usually goes at the end, but before adjectives, places and the second verb part: Ich komme nicht ins Büro. Ich kann heute nicht kommen.',
      'Answer a negative question with doch to mean yes: Kommst du nicht? – Doch!'
    ],
    items: [
      { t: 'mc', q: 'Ich habe heute ___ Zeit.', opts: ['nicht', 'keine', 'kein'], a: 1, why: 'Zeit has no article and is feminine: keine Zeit.' },
      { t: 'mc', q: 'Das ist ___ Problem.', opts: ['kein', 'keine', 'nicht'], a: 0, why: 'das Problem (neuter): kein Problem.' },
      { t: 'mc', q: 'Der Drucker funktioniert ___.', opts: ['kein', 'keine', 'nicht'], a: 2, why: 'Negating a verb: nicht.' },
      { t: 'mc', q: 'Ich finde die Datei ___.', opts: ['nicht', 'keine', 'kein'], a: 0, why: 'die Datei has a definite article, so use nicht.' },
      { t: 'type', q: 'Wir haben ___ Fehler gefunden. (kein, plural)', a: ['keine'], why: 'Plural: keine.' },
      { t: 'type', q: 'Das Meeting ist ___ wichtig. (nicht/kein)', a: ['nicht'], why: 'Negating an adjective: nicht wichtig.' },
      { t: 'type', q: 'Sie hat ___ Laptop dabei. (kein)', a: ['keinen'], why: 'der Laptop is the object (accusative): keinen Laptop.' },
      { t: 'type', q: 'Ich bin heute ___ im Büro. (nicht/kein)', a: ['nicht'], why: 'Negating a place: nicht im Büro.' },
      { t: 'type', q: 'Kommst du nicht zum Meeting? – ___, ich komme! (ja/doch)', a: ['Doch'], why: 'Yes to a negative question: doch.' },
      { t: 'order', words: ['komme', 'Ich', 'heute', 'nicht', 'ins Büro'], a: ['Ich komme heute nicht ins Büro.'], en: 'I am not coming to the office today.', why: 'nicht goes before the place.' },
      { t: 'order', words: ['habe', 'Ich', 'leider', 'keine Zeit'], a: ['Ich habe leider keine Zeit.'], en: 'Unfortunately I have no time.', why: 'keine Zeit negates the noun.' }
    ]
  },
  {
    id: 'akkusativ', title: 'Accusative', level: 'A1',
    explain: [
      'The direct object (who or what the action is done to) is in the accusative: Ich schreibe einen Bericht.',
      'Only masculine changes: der → den, ein → einen, kein → keinen, mein → meinen.',
      'die, das and the plural stay the same: Ich öffne die Datei / das Programm / die Dateien.',
      'Pronouns: mich, dich, ihn, sie, es, uns, euch, sie/Sie.',
      'Typical verbs with an accusative object: haben, brauchen, schreiben, anrufen, prüfen, finden, suchen.',
      'für, ohne, gegen, durch, um always take the accusative: für den Kunden, ohne meinen Laptop.'
    ],
    items: [
      { t: 'mc', q: 'Ich brauche ___ neuen Laptop.', opts: ['ein', 'einen', 'einem'], a: 1, why: 'der Laptop as object: einen.' },
      { t: 'mc', q: 'Kannst du ___ Bericht prüfen?', opts: ['der', 'den', 'dem'], a: 1, why: 'der Bericht as object: den Bericht.' },
      { t: 'mc', q: 'Herr Klein wartet. Ich rufe ___ gleich an.', opts: ['er', 'ihn', 'ihm'], a: 1, why: 'Accusative of er: ihn.' },
      { t: 'mc', q: 'Die Blumen sind für ___ Chefin.', opts: ['die', 'den', 'der'], a: 0, why: 'für + accusative; feminine stays die.' },
      { t: 'type', q: 'Wir haben ___ Termin am Montag. (ein)', a: ['einen'], why: 'der Termin as object: einen Termin.' },
      { t: 'type', q: 'Ich öffne ___ Datei. (der/die/das)', a: ['die'], why: 'die Datei: feminine does not change.' },
      { t: 'type', q: 'Kannst du ___ bitte zurückrufen? (ich)', a: ['mich'], why: 'Accusative of ich: mich.' },
      { t: 'type', q: 'Ich habe ___ Kunden schon angerufen. (der)', a: ['den'], why: 'der Kunde as object: den Kunden.' },
      { t: 'type', q: 'Ich kann nicht ohne ___ Laptop arbeiten. (mein)', a: ['meinen'], why: 'ohne + accusative, der Laptop: meinen.' },
      { t: 'order', words: ['schreibe', 'Ich', 'einen Bericht', 'für den Chef'], a: ['Ich schreibe einen Bericht für den Chef.', 'Ich schreibe für den Chef einen Bericht.'], en: 'I am writing a report for the boss.', why: 'einen Bericht = object; für + accusative.' },
      { t: 'order', words: ['sehe', 'Ich', 'ihn', 'morgen', 'im Meeting'], a: ['Ich sehe ihn morgen im Meeting.'], en: 'I will see him tomorrow in the meeting.', why: 'Short pronoun ihn comes right after the verb.' }
    ]
  },
  {
    id: 'dativ', title: 'Dative', level: 'A2',
    explain: [
      'The indirect object (to whom, for whom) is in the dative: Ich schicke dem Chef eine E-Mail.',
      'Articles: der → dem, das → dem, die → der, plural die → den (+ n on the noun: den Kollegen).',
      'ein → einem, eine → einer; mein → meinem, meine → meiner.',
      'Pronouns: mir, dir, ihm, ihr, ihm, uns, euch, ihnen/Ihnen.',
      'Always dative after mit, bei, von, zu, nach, aus, seit. Short forms: zum = zu dem, zur = zu der, beim = bei dem, vom = von dem.',
      'Where? = dative: im (in dem) Büro. Where to? = accusative: ins (in das) Büro.'
    ],
    items: [
      { t: 'mc', q: 'Ich arbeite mit ___ Kollegin zusammen.', opts: ['die', 'der', 'den'], a: 1, why: 'mit + dative, die Kollegin → der Kollegin.' },
      { t: 'mc', q: 'Ich schicke ___ Chef eine E-Mail.', opts: ['der', 'den', 'dem'], a: 2, why: 'To whom? der Chef → dem Chef.' },
      { t: 'mc', q: 'Kannst du ___ helfen?', opts: ['mich', 'mir', 'ich'], a: 1, why: 'helfen always takes the dative: mir.' },
      { t: 'mc', q: 'Ich bin heute nicht ___ Büro.', opts: ['im', 'ins', 'in'], a: 0, why: 'Where? → dative: in dem = im.' },
      { t: 'mc', q: 'Ich gehe jetzt ___ Meeting.', opts: ['zum', 'zur', 'zu'], a: 0, why: 'zu + dem (das Meeting) = zum.' },
      { t: 'type', q: 'Ich arbeite seit zwei Jahren bei ___ Firma. (diese)', a: ['dieser'], why: 'bei + dative, die Firma → dieser Firma.' },
      { t: 'type', q: 'Das Paket kommt aus ___ Lager. (das)', a: ['dem'], why: 'aus + dative, das Lager → dem Lager.' },
      { t: 'type', q: 'Ich fahre mit ___ Bus. (der)', a: ['dem'], why: 'mit + dative, der Bus → dem Bus.' },
      { t: 'type', q: 'Wie geht es ___? (du)', a: ['dir'], why: 'Dative of du: dir.' },
      { t: 'type', q: 'Der Chef dankt ___ Kollegen für ihre Arbeit. (die, plural)', a: ['den'], why: 'Plural dative: den Kollegen.' },
      { t: 'order', words: ['gebe', 'Ich', 'dem Kunden', 'die Rechnung'], a: ['Ich gebe dem Kunden die Rechnung.'], en: 'I give the customer the invoice.', why: 'Dative (person) usually before accusative (thing).' },
      { t: 'order', words: ['fahre', 'Ich', 'morgen', 'mit dem Zug', 'zum Kunden'], a: ['Ich fahre morgen mit dem Zug zum Kunden.'], en: 'Tomorrow I am taking the train to the customer.', why: 'Order: time – manner – place. mit and zu take the dative.' }
    ]
  },
  {
    id: 'zeit', title: 'Time: am, um, im, seit, vor', level: 'A2',
    explain: [
      'um + clock time: um 9 Uhr, um halb zehn.',
      'am + days and parts of the day: am Montag, am Morgen, am Wochenende (but: in der Nacht).',
      'im + months and seasons: im Mai, im Sommer. Years: 2025 or im Jahr 2025, never in 2025.',
      'seit + dative = since / for (still going on): Ich lerne seit drei Monaten Deutsch.',
      'vor + dative = ago: vor zwei Wochen. nach + dative = after: nach dem Meeting.',
      'von … bis = from … to: von 9 bis 17 Uhr. in + dative = in (the future): in einer Stunde.'
    ],
    items: [
      { t: 'mc', q: 'Das Meeting ist ___ 10 Uhr.', opts: ['am', 'um', 'im'], a: 1, why: 'Clock time: um.' },
      { t: 'mc', q: 'Ich habe ___ Montag frei.', opts: ['am', 'um', 'im'], a: 0, why: 'Days: am.' },
      { t: 'mc', q: 'Wir machen den Jahresbericht ___ Dezember.', opts: ['am', 'um', 'im'], a: 2, why: 'Months: im.' },
      { t: 'mc', q: 'Ich arbeite ___ zwei Jahren bei dieser Firma.', opts: ['vor', 'seit', 'für'], a: 1, why: 'Still true now: seit.' },
      { t: 'mc', q: 'Ich habe die E-Mail ___ einer Stunde geschickt.', opts: ['vor', 'seit', 'in'], a: 0, why: 'Finished in the past: vor = ago.' },
      { t: 'type', q: 'Ich arbeite von 9 ___ 17 Uhr.', a: ['bis'], why: 'von … bis.' },
      { t: 'type', q: 'Wir sprechen ___ dem Meeting. (after)', a: ['nach'], why: 'nach dem Meeting = after the meeting.' },
      { t: 'type', q: '___ Wochenende arbeite ich nicht. (am/um/im)', a: ['Am'], why: 'am Wochenende.' },
      { t: 'type', q: 'Der Bericht ist ___ einer Stunde fertig. (in/vor/seit)', a: ['in'], why: 'In the future: in einer Stunde.' },
      { t: 'type', q: 'Ich lerne ___ drei Monaten Deutsch. (seit/vor)', a: ['seit'], why: 'Started in the past and still going: seit.' },
      { t: 'order', words: ['beginnt', 'Die Schulung', 'am Dienstag', 'um neun Uhr'], a: ['Die Schulung beginnt am Dienstag um neun Uhr.'], en: 'The training starts on Tuesday at nine.', why: 'Day before clock time: am Dienstag um neun Uhr.' },
      { t: 'order', words: ['wohne', 'Ich', 'seit einem Jahr', 'in Kairo'], a: ['Ich wohne seit einem Jahr in Kairo.'], en: 'I have been living in Cairo for a year.', why: 'seit + dative: seit einem Jahr. Time before place.' }
    ]
  },
  {
    id: 'nebensatz', title: 'weil, dass, wenn', level: 'A2',
    explain: [
      'weil (because), dass (that), wenn (if / when), ob (whether) start a subordinate clause.',
      'In that clause the conjugated verb goes to the very end: …, weil ich heute viel Arbeit habe.',
      'Always put a comma before weil, dass, wenn, ob.',
      'With a modal, the modal goes last: …, weil ich den Bericht schreiben muss.',
      'Separable verbs join back together at the end: …, wenn der Kunde anruft.',
      'If the subordinate clause comes first, the main clause starts with the verb: Wenn ich Zeit habe, helfe ich dir.',
      'denn also means because, but keeps normal word order: …, denn ich habe viel Arbeit.'
    ],
    items: [
      { t: 'mc', q: 'Ich komme später, weil ___.', opts: ['ich habe einen Termin', 'ich einen Termin habe', 'habe ich einen Termin'], a: 1, why: 'After weil the verb goes to the end.' },
      { t: 'mc', q: 'Ich glaube, ___ der Bericht fertig ist.', opts: ['weil', 'dass', 'wenn'], a: 1, why: 'glauben, dass … = to believe that …' },
      { t: 'mc', q: '___ du Fragen hast, schreib mir.', opts: ['Wenn', 'Dass', 'Weil'], a: 0, why: 'wenn = if.' },
      { t: 'mc', q: 'Wenn ich Zeit habe, ___.', opts: ['ich helfe dir', 'helfe ich dir', 'ich dir helfe'], a: 1, why: 'The wenn-clause is position 1, so the main clause starts with the verb.' },
      { t: 'type', q: 'Ich bleibe heute zu Hause, weil ich krank ___. (sein)', a: ['bin'], why: 'Verb at the end: weil ich krank bin.' },
      { t: 'type', q: 'Er sagt, dass er morgen ___. (anrufen)', a: ['anruft'], why: 'Separable verbs join at the end: anruft.' },
      { t: 'type', q: 'Ich weiß nicht, ___ das Meeting heute stattfindet. (whether)', a: ['ob'], why: 'ob = whether.' },
      { t: 'type', q: 'Ich lerne Deutsch, ___ ich in Deutschland arbeiten möchte. (because)', a: ['weil', 'da'], why: 'weil (or da) + verb at the end.' },
      { t: 'order', words: ['Ich bin heute müde,', 'habe', 'weil', 'ich', 'viele Meetings'], a: ['Ich bin heute müde, weil ich viele Meetings habe.'], en: 'I am tired today because I have a lot of meetings.', why: 'weil sends the verb habe to the end.' },
      { t: 'order', words: ['Ich glaube,', 'dass', 'der Kunde', 'morgen', 'anruft'], a: ['Ich glaube, dass der Kunde morgen anruft.'], en: 'I think that the customer will call tomorrow.', why: 'dass sends the verb to the end; anrufen joins back together.' },
      { t: 'order', words: ['Wenn', 'ich', 'fertig bin,', 'schicke', 'ich', 'dir den Bericht'], a: ['Wenn ich fertig bin, schicke ich dir den Bericht.'], en: 'When I am finished, I will send you the report.', why: 'wenn-clause first, then the main clause starts with the verb.' }
    ]
  },
  {
    id: 'perfekt', title: 'Perfekt (past)', level: 'A2',
    explain: [
      'Perfekt = haben or sein (position 2) + Partizip II (at the end): Ich habe den Bericht geschrieben.',
      'Regular verbs: ge- + stem + -t: machen → gemacht, arbeiten → gearbeitet.',
      'Irregular verbs: ge- + stem + -en, often with a vowel change: schreiben → geschrieben, finden → gefunden.',
      'No ge- for verbs ending in -ieren or starting with be-, er-, ver-: analysiert, bestellt, verstanden.',
      'Separable verbs put ge in the middle: anrufen → angerufen.',
      'Use sein for movement from A to B and change of state (fahren, fliegen, kommen, gehen, umziehen, aufstehen), and with sein and bleiben.'
    ],
    items: [
      { t: 'mc', q: 'Ich ___ gestern lange gearbeitet.', opts: ['habe', 'bin', 'hat'], a: 0, why: 'arbeiten takes haben.' },
      { t: 'mc', q: 'Wir ___ nach Berlin geflogen.', opts: ['haben', 'sind', 'hat'], a: 1, why: 'Movement from A to B: sein.' },
      { t: 'mc', q: 'Hast du die E-Mail schon ___?', opts: ['gelest', 'gelesen', 'lesen'], a: 1, why: 'lesen is irregular: gelesen.' },
      { t: 'mc', q: 'Der Kunde hat zwei Laptops ___.', opts: ['gebestellt', 'bestellt', 'bestellen'], a: 1, why: 'Verbs with be- get no ge-: bestellt.' },
      { t: 'mc', q: 'Ich ___ heute früh aufgestanden.', opts: ['habe', 'bin', 'war'], a: 1, why: 'aufstehen is a change of state: sein.' },
      { t: 'type', q: 'Ich habe die Daten ___. (analysieren)', a: ['analysiert'], why: '-ieren verbs get no ge-: analysiert.' },
      { t: 'type', q: 'Er hat den Kunden ___. (anrufen)', a: ['angerufen'], why: 'Separable: an + ge + rufen.' },
      { t: 'type', q: 'Wir haben den Fehler ___. (finden)', a: ['gefunden'], why: 'Irregular: finden → gefunden.' },
      { t: 'type', q: 'Frau Weber ___ letzte Woche nach München gefahren. (sein)', a: ['ist'], why: 'fahren (A to B) takes sein: sie ist gefahren.' },
      { t: 'type', q: 'Was hast du am Wochenende ___? (machen)', a: ['gemacht'], why: 'Regular: ge + mach + t.' },
      { t: 'order', words: ['habe', 'Ich', 'den Bericht', 'gestern', 'geschrieben'], a: ['Ich habe den Bericht gestern geschrieben.', 'Ich habe gestern den Bericht geschrieben.'], en: 'I wrote the report yesterday.', why: 'habe in position 2, Partizip at the end.' },
      { t: 'order', words: ['ist', 'Das Paket', 'heute Morgen', 'angekommen'], a: ['Das Paket ist heute Morgen angekommen.'], en: 'The parcel arrived this morning.', why: 'ankommen takes sein; Partizip angekommen at the end.' }
    ]
  }
];
