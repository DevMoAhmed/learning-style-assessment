// Speaking drills (answer a prompt out loud) and shadowing sentences (listen and repeat).
// keywords: lowercase stems a good answer should contain (loose grading).

export const DRILLS = [
  {
    id: 's1', level: 'A1', title: 'Introduce yourself',
    prompt: 'Stellen Sie sich bitte vor.', en: 'Please introduce yourself.',
    hints: ['Ich heiße …', 'Ich komme aus …', 'Ich arbeite als …'],
    model: 'Ich heiße Mohamed. Ich komme aus Ägypten. Ich arbeite als Datenanalyst.',
    keywords: ['heiße', 'komme', 'arbeite']
  },
  {
    id: 's2', level: 'A1', title: 'Your job',
    prompt: 'Was machen Sie beruflich?', en: 'What do you do for a living?',
    hints: ['Ich bin …', 'Ich arbeite bei …', 'Ich mache …'],
    model: 'Ich bin Datenanalyst. Ich arbeite bei einer Firma für generalüberholte Elektronik. Ich mache Berichte und Dashboards.',
    keywords: ['arbeite', 'firma', 'bericht', 'daten']
  },
  {
    id: 's3', level: 'A1', title: 'Where you live',
    prompt: 'Wo wohnen Sie? Wie ist die Stadt?', en: 'Where do you live? What is the city like?',
    hints: ['Ich wohne in …', 'Die Stadt ist …', 'Ich wohne gern / nicht so gern dort.'],
    model: 'Ich wohne in Kairo. Das ist die Hauptstadt von Ägypten. Die Stadt ist sehr groß und laut, aber ich wohne gern dort.',
    keywords: ['wohne', 'stadt', 'ist']
  },
  {
    id: 's4', level: 'A1', title: 'Languages',
    prompt: 'Welche Sprachen sprechen Sie?', en: 'Which languages do you speak?',
    hints: ['Ich spreche …', 'Ich lerne …', 'Mein Deutsch ist …'],
    model: 'Ich spreche Arabisch und Englisch. Jetzt lerne ich Deutsch. Mein Deutsch ist noch nicht so gut, aber ich lerne jeden Tag.',
    keywords: ['spreche', 'arabisch', 'englisch', 'lerne', 'deutsch']
  },
  {
    id: 's5', level: 'A1', title: 'Your workday',
    prompt: 'Wie sieht Ihr Arbeitstag aus?', en: 'What does your working day look like?',
    hints: ['Ich fange um … an.', 'Zuerst …', 'Dann …', 'Um … habe ich Feierabend.'],
    model: 'Ich fange um neun Uhr an. Zuerst lese ich meine E-Mails. Dann prüfe ich die Daten und mache Berichte. Um fünf Uhr habe ich Feierabend.',
    keywords: ['fange', 'zuerst', 'dann', 'feierabend']
  },
  {
    id: 's6', level: 'A1', title: 'Tools you use',
    prompt: 'Mit welchen Programmen arbeiten Sie?', en: 'Which programs do you work with?',
    hints: ['Ich arbeite mit …', 'Jeden Tag benutze ich …', 'Manchmal …'],
    model: 'Ich arbeite mit Excel, SQL und Python. Jeden Tag benutze ich Dashboards. Manchmal automatisiere ich Aufgaben.',
    keywords: ['arbeite', 'benutze', 'excel', 'sql']
  },
  {
    id: 's7', level: 'A2', title: 'Ask a colleague for help',
    prompt: 'Sie haben ein Problem mit einer Formel. Bitten Sie Ihre Kollegin Lena um Hilfe.', en: 'You have a problem with a formula. Ask your colleague Lena for help.',
    hints: ['Hast du kurz Zeit?', 'Ich habe ein Problem mit …', 'Kannst du mir helfen?'],
    model: 'Hallo Lena, hast du kurz Zeit? Ich habe ein Problem mit einer Formel in Excel. Sie funktioniert nicht. Kannst du mir bitte helfen?',
    keywords: ['zeit', 'problem', 'formel', 'helfen']
  },
  {
    id: 's8', level: 'A2', title: 'You will be late',
    prompt: 'Sie kommen zehn Minuten zu spät zum Meeting. Sagen Sie es Ihrem Team.', en: 'You will be ten minutes late for the meeting. Tell your team.',
    hints: ['Es tut mir leid, …', 'Ich komme … Minuten später.', 'Mein Internet …', 'Fangt bitte schon an.'],
    model: 'Hallo zusammen, es tut mir leid, aber ich komme zehn Minuten später. Mein Internet funktioniert gerade nicht. Fangt bitte schon an.',
    keywords: ['leid', 'spät', 'minuten', 'fang']
  },
  {
    id: 's9', level: 'A2', title: 'Reschedule a meeting',
    prompt: 'Sie können am Dienstag nicht. Schlagen Sie Ihrem Chef einen neuen Termin vor.', en: 'You cannot make it on Tuesday. Suggest a new time to your boss.',
    hints: ['Leider kann ich am … nicht.', 'Können wir den Termin verschieben?', 'Passt Ihnen …?'],
    model: 'Herr Klein, leider kann ich am Dienstag nicht. Können wir den Termin verschieben? Passt Ihnen Mittwoch um zehn Uhr?',
    keywords: ['leider', 'verschieben', 'termin', 'passt']
  },
  {
    id: 's10', level: 'A2', title: 'Start a phone call',
    prompt: 'Sie rufen einen Kunden an. Beginnen Sie das Gespräch.', en: 'You are calling a customer. Open the conversation.',
    hints: ['Guten Tag, hier ist …', 'Ich rufe wegen … an.', 'Haben Sie kurz Zeit?'],
    model: 'Guten Tag, hier ist Mohamed von TechCycle. Ich rufe wegen Ihrer Bestellung an. Haben Sie kurz Zeit?',
    keywords: ['tag', 'hier', 'rufe', 'bestellung']
  },
  {
    id: 's11', level: 'A2', title: 'Explain a report',
    prompt: 'Erklären Sie Ihrem Team den Bericht von dieser Woche.', en: 'Explain this week’s report to your team.',
    hints: ['Der Bericht zeigt …', 'Wir haben … Retouren.', 'Das sind … Prozent mehr / weniger als …'],
    model: 'Der Bericht zeigt die Retouren von dieser Woche. Wir haben 120 Retouren, das sind zehn Prozent weniger als letzte Woche. Die meisten Retouren sind Handys.',
    keywords: ['bericht', 'zeigt', 'prozent', 'als']
  },
  {
    id: 's12', level: 'A2', title: 'A problem with an order',
    prompt: 'Ein Kunde hat ein defektes Gerät bekommen. Erklären Sie das Problem Ihrer Kollegin.', en: 'A customer received a faulty device. Explain the problem to your colleague.',
    hints: ['Der Kunde hat … bestellt.', 'Das Gerät ist defekt: …', 'Er möchte …'],
    model: 'Der Kunde hat letzte Woche einen Laptop bestellt. Der Laptop ist defekt, der Bildschirm funktioniert nicht. Er möchte sein Geld zurück.',
    keywords: ['kunde', 'bestellt', 'defekt', 'möchte']
  },
  {
    id: 's13', level: 'A2', title: 'Last weekend (Perfekt)',
    prompt: 'Was haben Sie am Wochenende gemacht?', en: 'What did you do at the weekend?',
    hints: ['Am Samstag habe ich …', 'Dann bin ich … gegangen.', 'Am Sonntag habe ich …'],
    model: 'Am Samstag habe ich lange geschlafen. Dann habe ich Freunde getroffen und wir haben Fußball gespielt. Am Sonntag habe ich Deutsch gelernt.',
    keywords: ['habe', 'samstag', 'sonntag', 'dann']
  },
  {
    id: 's14', level: 'A2', title: 'Your plans',
    prompt: 'Was sind Ihre Pläne für nächstes Jahr?', en: 'What are your plans for next year?',
    hints: ['Nächstes Jahr möchte ich …', 'Ich will …', 'Danach …'],
    model: 'Nächstes Jahr möchte ich mein Deutsch verbessern. Ich will die B1-Prüfung machen. Danach möchte ich in Deutschland arbeiten.',
    keywords: ['möchte', 'will', 'deutsch', 'jahr']
  },
  {
    id: 's15', level: 'A2', title: 'Why Germany?',
    prompt: 'Warum möchten Sie in Deutschland arbeiten?', en: 'Why do you want to work in Germany?',
    hints: ['Ich möchte in Deutschland arbeiten, weil …', 'Außerdem …', 'Ich möchte auch …'],
    model: 'Ich möchte in Deutschland arbeiten, weil es dort viele Stellen für Datenanalysten gibt. Außerdem finde ich die Arbeitskultur gut. Ich möchte auch neue Erfahrungen sammeln.',
    keywords: ['möchte', 'weil', 'deutschland', 'erfahrung']
  },
  {
    id: 's16', level: 'B1', title: 'Strengths and weaknesses',
    prompt: 'Was sind Ihre Stärken und Schwächen?', en: 'What are your strengths and weaknesses?',
    hints: ['Meine Stärke ist, dass …', 'Ich kann gut …', 'Meine Schwäche ist, dass …'],
    model: 'Meine Stärke ist, dass ich sehr genau arbeite. Ich kann Daten schnell analysieren und Prozesse automatisieren. Meine Schwäche ist, dass ich manchmal zu viel auf einmal mache.',
    keywords: ['stärke', 'schwäche', 'dass', 'kann']
  },
  {
    id: 's17', level: 'B1', title: 'Give your opinion',
    prompt: 'Was ist besser: Homeoffice oder Büro? Begründen Sie Ihre Meinung.', en: 'What is better: working from home or the office? Give reasons for your opinion.',
    hints: ['Meiner Meinung nach …', '…, weil …', 'Aber …'],
    model: 'Meiner Meinung nach ist Homeoffice besser, weil ich mich zu Hause gut konzentrieren kann. Ich spare auch Zeit, denn ich muss nicht fahren. Aber manchmal vermisse ich meine Kollegen.',
    keywords: ['meinung', 'weil', 'besser', 'aber']
  },
  {
    id: 's18', level: 'B1', title: 'A project you are proud of',
    prompt: 'Erzählen Sie von einem Projekt, auf das Sie stolz sind.', en: 'Tell us about a project you are proud of.',
    hints: ['Letztes Jahr habe ich …', 'Früher …', 'Jetzt …'],
    model: 'Letztes Jahr habe ich einen Bericht automatisiert. Früher hat das Team jede Woche drei Stunden dafür gebraucht. Jetzt läuft der Bericht automatisch und alle sparen Zeit.',
    keywords: ['habe', 'automatisiert', 'früher', 'jetzt']
  },
  {
    id: 's19', level: 'B1', title: 'Calm an unhappy customer',
    prompt: 'Ein Kunde ist verärgert, weil seine Erstattung noch nicht da ist. Antworten Sie höflich.', en: 'A customer is upset because his refund has not arrived yet. Reply politely.',
    hints: ['Es tut mir sehr leid, dass …', 'Ich prüfe sofort …', 'Normalerweise dauert …', 'Ich melde mich …'],
    model: 'Es tut mir sehr leid, dass Sie noch warten müssen. Ich prüfe sofort Ihre Rücksendung. Die Erstattung dauert normalerweise fünf bis sieben Werktage. Ich melde mich heute noch bei Ihnen.',
    keywords: ['leid', 'prüfe', 'erstattung', 'melde']
  },
  {
    id: 's20', level: 'B1', title: 'End of the interview',
    prompt: 'Haben Sie noch Fragen an uns?', en: 'Do you have any questions for us?',
    hints: ['Ja, ich habe eine Frage: …', 'Wie sieht … aus?', 'Kann man auch …?'],
    model: 'Ja, ich habe zwei Fragen. Wie sieht ein normaler Arbeitstag im Team aus? Und kann man auch teilweise im Homeoffice arbeiten?',
    keywords: ['frage', 'wie', 'arbeit', 'kann']
  }
];

export const SHADOW = [
  { id: 'sh1', level: 'A1', de: 'Guten Morgen, wie geht es Ihnen?', en: 'Good morning, how are you?' },
  { id: 'sh2', level: 'A1', de: 'Danke, mir geht es gut.', en: 'Thanks, I am fine.' },
  { id: 'sh3', level: 'A1', de: 'Ich heiße Mohamed und komme aus Ägypten.', en: 'My name is Mohamed and I come from Egypt.' },
  { id: 'sh4', level: 'A1', de: 'Ich arbeite als Datenanalyst.', en: 'I work as a data analyst.' },
  { id: 'sh5', level: 'A1', de: 'Das Meeting ist um zehn Uhr.', en: 'The meeting is at ten.' },
  { id: 'sh6', level: 'A1', de: 'Haben Sie heute Zeit?', en: 'Do you have time today?' },
  { id: 'sh7', level: 'A1', de: 'Ich brauche einen neuen Laptop.', en: 'I need a new laptop.' },
  { id: 'sh8', level: 'A1', de: 'Der Bericht ist fertig.', en: 'The report is finished.' },
  { id: 'sh9', level: 'A1', de: 'Kannst du mir bitte helfen?', en: 'Can you help me, please?' },
  { id: 'sh10', level: 'A1', de: 'Ich arbeite heute von zu Hause.', en: 'I am working from home today.' },
  { id: 'sh11', level: 'A1', de: 'Wie ist Ihre Telefonnummer?', en: 'What is your phone number?' },
  { id: 'sh12', level: 'A1', de: 'Mein Kollege heißt Jonas.', en: 'My colleague is called Jonas.' },
  { id: 'sh13', level: 'A1', de: 'Schönen Feierabend und bis morgen!', en: 'Have a nice evening and see you tomorrow!' },
  { id: 'sh14', level: 'A1', de: 'Das verstehe ich leider nicht.', en: 'Unfortunately I do not understand that.' },
  { id: 'sh15', level: 'A2', de: 'Können Sie das bitte noch einmal wiederholen?', en: 'Could you repeat that once more, please?' },
  { id: 'sh16', level: 'A2', de: 'Ich rufe Sie morgen um neun Uhr an.', en: 'I will call you tomorrow at nine.' },
  { id: 'sh17', level: 'A2', de: 'Leider kann ich am Dienstag nicht.', en: 'Unfortunately I cannot make it on Tuesday.' },
  { id: 'sh18', level: 'A2', de: 'Können wir das Meeting verschieben?', en: 'Can we postpone the meeting?' },
  { id: 'sh19', level: 'A2', de: 'Im Anhang finden Sie den Bericht.', en: 'Please find the report attached.' },
  { id: 'sh20', level: 'A2', de: 'Die Bestellung ist noch nicht angekommen.', en: 'The order has not arrived yet.' },
  { id: 'sh21', level: 'A2', de: 'Der Kunde möchte den Laptop zurückschicken.', en: 'The customer wants to send the laptop back.' },
  { id: 'sh22', level: 'A2', de: 'Ich habe die Zahlen schon geprüft.', en: 'I have already checked the figures.' },
  { id: 'sh23', level: 'A2', de: 'Die Retouren sind um zehn Prozent gesunken.', en: 'Returns have fallen by ten percent.' },
  { id: 'sh24', level: 'A2', de: 'Ich muss heute noch zwei E-Mails schreiben.', en: 'I still have to write two emails today.' },
  { id: 'sh25', level: 'A2', de: 'Wir haben einen Fehler in der Tabelle gefunden.', en: 'We found a mistake in the table.' },
  { id: 'sh26', level: 'A2', de: 'Ich lerne seit drei Monaten Deutsch.', en: 'I have been learning German for three months.' },
  { id: 'sh27', level: 'A2', de: 'Vielen Dank für Ihre schnelle Antwort.', en: 'Thank you very much for your quick reply.' },
  { id: 'sh28', level: 'A2', de: 'Am Wochenende habe ich einen Ausflug gemacht.', en: 'At the weekend I went on a trip.' },
  { id: 'sh29', level: 'A2', de: 'Entschuldigung, ich komme fünf Minuten später.', en: 'Sorry, I will be five minutes late.' },
  { id: 'sh30', level: 'A2', de: 'Das Dashboard zeigt die Verkäufe pro Tag.', en: 'The dashboard shows the sales per day.' },
  { id: 'sh31', level: 'B1', de: 'Ich komme später, weil mein Internet nicht funktioniert.', en: 'I will be late because my internet is not working.' },
  { id: 'sh32', level: 'B1', de: 'Ich glaube, dass der Bericht morgen fertig ist.', en: 'I think the report will be finished tomorrow.' },
  { id: 'sh33', level: 'B1', de: 'Wenn Sie Fragen haben, melden Sie sich gern bei mir.', en: 'If you have any questions, feel free to contact me.' },
  { id: 'sh34', level: 'B1', de: 'Ich habe den Prozess automatisiert, damit wir Zeit sparen.', en: 'I automated the process so that we save time.' },
  { id: 'sh35', level: 'B1', de: 'Meiner Meinung nach sollten wir die Daten noch einmal prüfen.', en: 'In my opinion we should check the data again.' },
  { id: 'sh36', level: 'B1', de: 'Könnten Sie mir bitte die Rechnung schicken?', en: 'Could you please send me the invoice?' },
  { id: 'sh37', level: 'B1', de: 'Die Erstattung dauert normalerweise fünf bis sieben Werktage.', en: 'The refund normally takes five to seven working days.' },
  { id: 'sh38', level: 'B1', de: 'Ich interessiere mich sehr für diese Stelle.', en: 'I am very interested in this position.' },
  { id: 'sh39', level: 'B1', de: 'Ich habe drei Jahre Erfahrung in der Datenanalyse.', en: 'I have three years of experience in data analysis.' },
  { id: 'sh40', level: 'B1', de: 'Ich würde gern in einem internationalen Team arbeiten.', en: 'I would like to work in an international team.' }
];
