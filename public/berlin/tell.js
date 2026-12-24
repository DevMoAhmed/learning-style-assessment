// Retelling at the end of a chapter: the same story three times, each time with less time and fewer cues.
// cue = one word, start = how the sentence begins, key = stems that show the point was told.
export const TELL = {
  1: { q: "Erzähl Lena: Wie war dein erster Tag in Berlin?", en: "Tell Lena: what was your first day in Berlin like?", p: [
    { cue: "Fahrkarte", start: "Am Bahnhof habe ich …", de: "Am Bahnhof habe ich eine Fahrkarte gekauft.", en: "At the station I bought a ticket.", key: ["fahrkarte", "ticket"] },
    { cue: "U-Bahn", start: "Dann bin ich mit …", de: "Dann bin ich mit der U-Bahn gefahren.", en: "Then I took the U-Bahn.", key: ["u-bahn", "ubahn", "u bahn", "gefahren"] },
    { cue: "Späti", start: "Im Späti habe ich …", de: "Im Späti habe ich Wasser und Croissants gekauft.", en: "At the Späti I bought water and croissants.", key: ["späti", "wasser", "croissant"] },
    { cue: "Schlüssel", start: "In der Wohnung habe ich …", de: "In der Wohnung habe ich den Schlüssel gefunden.", en: "In the flat I found the key.", key: ["schlüssel"] } ] },
  2: { q: "Erzähl Frau Schulz: Wie war es im Bürgeramt?", en: "Tell Frau Schulz: how was it at the citizens' office?", p: [
    { cue: "Pass", start: "Ich habe meinen Pass …", de: "Ich habe meinen Pass und die Bestätigung mitgenommen.", en: "I took my passport and the confirmation with me.", key: ["pass", "bestätigung"] },
    { cue: "Nummer", start: "Im Bürgeramt habe ich …", de: "Im Bürgeramt habe ich eine Nummer gezogen und gewartet.", en: "At the office I took a number and waited.", key: ["nummer", "gewartet"] },
    { cue: "Formular", start: "Danach habe ich …", de: "Danach habe ich ein Formular ausgefüllt.", en: "After that I filled in a form.", key: ["formular", "ausgefüllt"] },
    { cue: "angemeldet", start: "Jetzt bin ich …", de: "Jetzt bin ich in Berlin angemeldet.", en: "Now I'm registered in Berlin.", key: ["angemeldet"] } ] },
  3: { q: "Erzähl Can: Wie war dein erster Arbeitstag?", en: "Tell Can: how was your first day at work?", p: [
    { cue: "Empfang", start: "Zuerst war ich …", de: "Zuerst war ich am Empfang und habe einen Ausweis bekommen.", en: "First I was at reception and got a badge.", key: ["empfang", "ausweis"] },
    { cue: "Lena", start: "Dann habe ich …", de: "Dann habe ich meine Teamleiterin Lena kennengelernt.", en: "Then I met my team lead Lena.", key: ["lena", "teamleiterin"] },
    { cue: "Kaffee", start: "In der Küche habe ich …", de: "In der Küche habe ich mit Murat Kaffee getrunken.", en: "In the kitchen I had coffee with Murat.", key: ["kaffee", "küche", "murat"] },
    { cue: "Besprechung", start: "Um zehn Uhr hatten wir …", de: "Um zehn Uhr hatten wir eine Besprechung.", en: "At ten we had a meeting.", key: ["besprechung", "meeting"] } ] },
  4: { q: "Erzähl Murat: Wie hast du dein Konto eröffnet?", en: "Tell Murat: how did you open your account?", p: [
    { cue: "Unterlagen", start: "Ich habe meinen Pass …", de: "Ich habe meinen Pass und den Arbeitsvertrag eingepackt.", en: "I packed my passport and the employment contract.", key: ["pass", "vertrag", "eingepackt"] },
    { cue: "Termin", start: "In der Bank hatte ich …", de: "In der Bank hatte ich einen Termin bei Frau Neumann.", en: "At the bank I had an appointment with Frau Neumann.", key: ["termin", "neumann"] },
    { cue: "Girokonto", start: "Ich habe ein …", de: "Ich habe ein kostenloses Girokonto eröffnet.", en: "I opened a free current account.", key: ["konto", "eröffnet"] },
    { cue: "Geldautomat", start: "Am Geldautomaten habe ich …", de: "Am Geldautomaten habe ich die PIN geändert.", en: "At the cash machine I changed the PIN.", key: ["geldautomat", "pin", "geändert"] } ] },
  5: { q: "Erzähl Lena: Wie war es mit dem Kunden?", en: "Tell Lena: how did it go with the client?", p: [
    { cue: "Anruf", start: "Zuerst hat Herr Albrecht …", de: "Zuerst hat Herr Albrecht angerufen.", en: "First Herr Albrecht called.", key: ["angerufen", "albrecht", "telefon"] },
    { cue: "E-Mail", start: "Dann habe ich …", de: "Dann habe ich den Termin per E-Mail bestätigt.", en: "Then I confirmed the appointment by e-mail.", key: ["mail", "bestätigt", "termin"] },
    { cue: "Zahlen", start: "Die Verkaufszahlen sind …", de: "Die Verkaufszahlen sind im Frühling gestiegen.", en: "The sales figures rose in spring.", key: ["zahlen", "gestiegen", "gesunken"] },
    { cue: "Präsentation", start: "Am Ende habe ich …", de: "Am Ende habe ich alles auf Deutsch präsentiert.", en: "In the end I presented everything in German.", key: ["präsentiert", "präsentation", "deutsch"] } ] },
  6: { q: "Erzähl Can den ganzen Fall!", en: "Tell Can the whole case!", p: [
    { cue: "verschwunden", start: "Lenas Laptop ist …", de: "Lenas Laptop ist aus dem Büro verschwunden.", en: "Lena's laptop disappeared from the office.", key: ["verschwunden", "weg"] },
    { cue: "Murat", start: "Murat hat gelogen, weil …", de: "Murat hat gelogen, weil die Torte eine Überraschung war.", en: "Murat lied because the cake was a surprise.", key: ["gelogen", "überraschung", "torte"] },
    { cue: "verwechselt", start: "Herr Albrecht hat …", de: "Herr Albrecht hat die Laptops verwechselt.", en: "Herr Albrecht mixed up the laptops.", key: ["verwechselt", "albrecht"] },
    { cue: "Straße", start: "Am Abend habe ich ihn …", de: "Am Abend habe ich ihn auf der Straße gefunden.", en: "In the evening I found him in the street.", key: ["straße", "gefunden", "abend"] } ] },
  7: { q: "Erzähl Frau Schulz von deinem großen Tag!", en: "Tell Frau Schulz about your big day!", p: [
    { cue: "Server", start: "Am Morgen ist der Server …", de: "Am Morgen ist der Server ausgefallen.", en: "In the morning the server went down.", key: ["server", "ausgefallen"] },
    { cue: "Keller", start: "Ich bin in den Keller …", de: "Ich bin in den Keller gegangen und habe ihn neu gestartet.", en: "I went to the basement and restarted it.", key: ["keller", "gestartet"] },
    { cue: "Gehalt", start: "Danach habe ich …", de: "Danach habe ich über mein Gehalt gesprochen.", en: "After that I talked about my salary.", key: ["gehalt", "angebot"] },
    { cue: "Dach", start: "Am Abend haben wir …", de: "Am Abend haben wir auf dem Dach gefeiert.", en: "In the evening we celebrated on the roof.", key: ["dach", "gefeiert"] } ] },
  8: { q: "Erzähl Lena: Wie hast du Karim geholfen?", en: "Tell Lena: how did you help Karim?", p: [
    { cue: "abgeholt", start: "Ich habe Karim vom …", de: "Ich habe Karim vom Bahnhof abgeholt.", en: "I picked Karim up from the station.", key: ["abgeholt", "bahnhof"] },
    { cue: "erklärt", start: "Ich habe ihm …", de: "Ich habe ihm den Fahrkartenautomaten erklärt.", en: "I explained the ticket machine to him.", key: ["erklärt", "automat"] },
    { cue: "übersetzt", start: "Im Späti habe ich …", de: "Im Späti habe ich für ihn übersetzt.", en: "At the Späti I translated for him.", key: ["übersetzt", "späti"] },
    { cue: "Bürgeramt", start: "Im Bürgeramt hat er …", de: "Im Bürgeramt hat er alle Unterlagen gezeigt.", en: "At the citizens' office he showed all the documents.", key: ["bürgeramt", "unterlagen"] } ] },
};
