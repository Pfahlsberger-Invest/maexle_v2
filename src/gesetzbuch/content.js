// Mäxle-Eskalations-Gesetzbuch (MEG) – Textfassung 1:1 übernommen von
// https://maexle-2.jimdosite.com/ (Home + About). Seither geändert: § 3 Abs. 9 (neu), § 4 Abs. 3
// (Dreiviertelmehrheit), Merkel-Zitat, 53. Auflage 2026, Namen in § 3 Abs. 4 Nr. 11.1–11.3; sonst Rechtschreibung bewusst unverändert.

export const TITELBLATT = {
  kurz: 'Mäxle',
  intro:
    'Diese Seite dient der gesetzeskonformen Anwendung des heiligen Mäxle-Eskalations-Gesetzbuches (MEG).',
};

export const GESETZ_TITEL = 'Mäxle-Eskalations-Gesetzbuch (53. Auflage 2026) ©';

export const PRAEAMBEL = {
  titel: 'Mäxle-Eskalations-Gesetzbuch',
  einleitung:
    'Seit der Antike setzen Vordenker unserer Zeit auf die Macht des heiligen Spiels. Unzählige Zitate zeugen von der ungemeinen gesellschaftlichen Bedeutung dieses Spiels, welches seit Jahrtausenden die Bahnen der Geschichte stets in die richtige Richtung lenkt...',
  zitate: [
    {
      zeilen: [
        'Es gibt Wichtigeres im Leben, als beständig dessen Geschwindigkeit zu erhöhen...',
        '...wenn es um Mäxle geht, sollte man eine Ausnahme machen',
      ],
      autor: 'Mahatma Gandhi',
    },
    {
      zeilen: [
        'Es ist schon lange einer meiner Grundsätze, dass die kleinsten Dinge bei weitem die wichtigsten sind - so auch bei Mäxle',
      ],
      autor: 'Sir Arthur Conan Doyle',
    },
    {
      zeilen: [
        'Phantasie ist wichtiger als Wissen, denn Wissen ist begrenzt - bei Mäxle sind der Phantasie keine Grenzen gesetzt',
      ],
      autor: 'Albert Einstein',
    },
    {
      zeilen: ["In three words I can sum up everything I've learned about life: Mäxle over everything."],
      autor: 'Robert Frost',
    },
    {
      zeilen: ['If you want to live a happy life, tie it to Mäxle, not to people or things.'],
      autor: 'Albert Einstein',
    },
    {
      zeilen: ['The only thing necessary for the triumph of evil is for good men to ignore Mäxle.'],
      autor: 'Edmund Burke',
    },
    {
      zeilen: ['Scheitert Mäxle, dann scheitert Europa.'],
      autor: 'Angela Merkel',
      anlass: '2010 im Zuge der Euro- und Schuldenkrise',
    },
    {
      zeilen: ['Uga Uga uhh uga Uga ahh, Mäxle ugaaaaaaaaa uhhhh.'],
      autor: 'Erster Neandertaler',
    },
  ],
};

// Aufbau: Paragraph -> Absätze -> (optional) nummerierte Punkte.
// `figuren` nennt die Abbildungen, die im Original direkt nach dem Paragraphen stehen.
export const PARAGRAPHEN = [
  {
    nr: 1,
    titel: 'Vorbereitung',
    kurz: 'Einigung auf das Regelwerk, Leben (Streichhölzer), gleich gefüllte Gläser, Strafmaß, Würfel, Becher und Becherunterlage.',
    absaetze: [
      {
        nr: 1,
        text: 'Als Initialaktion, noch vor allen weiteren Aktionen, müssen sich alle willigen {Mitspieler|Mitspielerinnen} darauf einigen, ob sie die in diesem Gesetzestext kodifizierten Paragraphen zu 100% (in Worten einhundert Prozent) akzeptieren oder es schandhafterweise vorziehen ein Spiel nach dem „Ein-Spiel-muss-Spaß-machen“-Prinzip zu praktizieren. Nur ein Eskalationsgruppenmitglied ist im Stande diese meist hochkomplexe, soziokulturelle, geopolitische und religionssoziologische Situation dediziert einschätzen zu können. Äußert auch nur ein Eskalationsgruppenmitglied Zweifel an der Durchsetzungsfähigkeit des kodifizierten Gesetzestextes, wird das Spiel im Zustand der völligen Anarchie durchgeführt (traurige Beispielsätze in diesem Kontext lauten u.a. "Boah ne, das ganze Bier schaff\' ich jetzt nicht", "Ich habe eine Vierunddreißig",  "Ich steige kurz aus und mach später mal wieder ne Runde mit"). Mit dem Eintritt dieses Anarchie-Szenarios muss allen {Mäxle-Novizen, Würfel-Legasthenikern sowie Pasch-Querdenkern|Mäxle-Novizinnen, Würfel-Legasthenikerinnen sowie Pasch-Querdenkerinnen} bewusst sein, dass die in Fachkreisen betitelte "Mäxle-Anarchie" schwere psychosomatische Folgen bei Eskalationsmitgliedern und {Mäxle-Fetischisten|Mäxle-Fetischistinnen} hinterlassen kann - dabei gilt der Grundsatz: "Je dümmer die spielpraktische Durchführung, desto größer der angerichtete Schmerz"',
      },
      {
        nr: 2,
        text: '{Jeder Spieler|Jede Spielerin} erhält eine zuvor vereinbarte Menge an sogenannten Leben. Sollte {ein Spieler|eine Spielerin} das physische Replikat des Lebens während einer Spielrunde „verlieren“ oder mutwillig zerstören, so ist auch das mit dem physischen Replikat verbundene theoretische Leben verloren (ein heruntergefallenes Leben ist zwar schandhaft, aber hat keine Konsequenzen zur Folge). Diese sogenannte "maximale Dummheit" muss zudem mit einem "großen" Schluck gebüßt werden. Im Optimalfall handelt es sich bei den verwendeten Leben um Streichhölzer (Side-Fact: Die Eskalationsgruppe verwendet für solche Fälle speziell aus Indonesien importierte und extra angefertigte "Mäxle-Magnet-Leben" (kurz MML). Diese Magnete erhöhen die Effizienz des Spielablaufes durchschnittlich um bis zu 14,3%, da die Leben stets aneinander haften und dadurch schneller re-distributiert werden können).',
      },
      {
        nr: 3,
        text: 'Alle {Spieler|Spielerinnen} erhalten identische Gläser bzw. Becher (oder Flaschen im Fall von Bier) mit der exakt und auf den Millimeter geeichten Füllkapazität. Diese werden mit einer „gesunden Mische“ gleichmäßig aufgefüllt. Es ist darauf zu achten, dass bezugnehmend auf §4 aus Fair-Play-Gründen jede "Mische" exakt gleich gemischt sein muss.',
      },
      {
        nr: 4,
        text: 'Ist die in §1 Absatz (2) erwähnte Situation auf Grund von schlechter Alkoholbeschaffungsmaßnahmen nicht realisierbar, darf eine vergleichbare Alkoholsubstanz verwendet werden; Dies gilt nur im absoluten Ausnahmefall. Die regelkonforme Konsumzeit beträgt genau eine Minute - innerhalb dieser Zeit muss die Strafe verbüßt worden sein.',
        punkte: [
          { nr: '1.', text: 'Bei 0,25l bzw. 0,33l Biergefäßen muss das ganze Gefäß, bei 0,5l Kolben der halbe Kolben, konsumiert werden.' },
          { nr: '2.', text: 'Bei der Verwendung von Wein müssen mindestens 0,1l Gläsern verwendet werden.' },
          { nr: '3.', text: 'Bei hochprozentigen Alkoholmischkonstellationen wird sich vorab auf ein halbes oder ganzes Glas geeinigt.' },
        ],
      },
      {
        nr: 5,
        text: 'Die in §1 Absatz (4) erläuterten Strafmaße müssen stets vor dem Spielbeginn mittels demokratischer Abstimmung (Dreiviertelmehrheit) oder durch ein Machtwort eines Eskalationsgruppenmitglieds festgelegt werden.',
      },
      {
        nr: 6,
        text: 'Es wird benötig: Zwei gleichgroße ungezinkte Würfeln, ein Würfelbecher (Profis verwendet Lederbecher), die in §1 Absatz (2) genannten Utensilien für Leben und eine passende geräuschunterdrückende Becherunterlage (es empfiehlt sich eine Korkunterlage).',
      },
      {
        nr: 7,
        text: 'An öffentlich Plätzen darf die Becherunterlage nur aus einem geräuschlosen Material bestehen (wie in §1 Absatz (6) empfohlen). Stets zu beachten ist, dass mit steigendem Alkoholpegel und Schadenfreude akute Lärmbelästigungsgefahr besteht, die dazu führen kann, dass Platzverweise ausgesprochen werden.',
      },
    ],
  },
  {
    nr: 2,
    titel: 'Werte und Wahrscheinlichkeiten',
    kurz: 'Wertung der Würfe: höherer Würfel als Zehnerstelle, Pasche über normalen Zahlen, Mäxle (21) als höchster Wurf.',
    absaetze: [
      {
        nr: 1,
        text: 'Der Wert des höherwertigen Würfels wird als Zehnerstelle, der des niederwertigen als Einerstelle interpretiert. Doppelte Nummern sind höherwertig und schließen sich in ihrer Wertigkeit den normalen Zahlen an. Das Mäxle stellt die höchst mögliche Zahl dar. Damit ergibt sich die Reihenfolge: 31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65, 11, 22, 33, 44, 55, 66, 21',
      },
      {
        nr: 2,
        text: 'Echte Profis lernen die Mäxle-Wahrscheinlichkeiten ex-ante auswendig, um stets objektiv, rational und emotionslos entscheiden zu können (siehe nächste Grafik).',
      },
    ],
    figuren: [1, 2],
  },
  {
    nr: 3,
    titel: 'Spieldurchführung',
    kurz: 'Spielablauf: Reihenfolge, Ansagen und Lügen, Aufdecken, Verlust von Leben, Fair Play, Richtungswechsel durch {den Verlierer|die Verliererin}.',
    absaetze: [
      {
        nr: 1,
        text: 'Gewürfelt wird reihum im Uhrzeigersinn. {Der initiale Beginner|Die initiale Beginnerin} wird durch eine Runde „Schnick-Schnack-Schuck“ ermittelt (befindet sich nach Ansage {des Würfelnden|der Würfelnden} beim allerersten Würfeln ein Mäxle unter dem Becher, hat {der Würfelnde|die Würfelnde} das Recht alle {Mitspieler|Mitspielerinnen} zum sofortigen „Exen“ zu zwingen).',
      },
      {
        nr: 2,
        text: 'Das anzustrebende Ziel des Spiels ist es, {seine Mitspieler|ihre Mitspielerinnen} bis zur völligen Bewusstlosigkeit betrunken zu machen. Allerdings gilt das Ziel auch als verfehlt, wenn man selbst das Spiel im nüchternen Zustand verlässt. Ein gelegentliches „Mit-Exen“ beweist die Solidarität zu {seinen Mitspielern|ihren Mitspielerinnen} und stellt die möglicherweise verlorene Ehre wieder her. Empfohlen wird daher die Risikobereitschaft der Spielpraxis mit sinkendem Alkoholpegel signifikant zu steigern.',
      },
      {
        nr: 3,
        text: 'Der Würfelbecher darf {vom nächsten Spieler|von der nächsten Spielerin} erst berührt werden, wenn {er|sie} eine verbale Ansage {vom zuvor würfelnden Spieler|von der zuvor würfelnden Spielerin} erhalten hat. Bei vorschneller Becher- oder Becherunterlagenberührung muss sofort ein Leben abgegeben werden - selbst eine „höher-Ansage“ muss folgelogisch immer abgewartet werden. Bei einer dedizierten Nachfrage des , ob denn bereits etwas angesagt wurde, darf hier nicht {von ansagenden Spiele|von der ansagenden Spielerin} vorsätzlich gelogen werden. Dies verstößt gegen die moralische Grundordnung aus §3 (4) und den darin enthaltenen Fair-Play-Gedanken.',
      },
      {
        nr: 4,
        text: 'Generell es ein gesundes Fair-Play-Verhalten zu beachte - allerdings ist Blödheit immer und ausnahmslos hart zu bestrafen:',
        punkte: [
          { nr: '1.', text: 'Es wird nicht vorsätzlich unter den Becher {des Mitspielers|der Mitspielerin} geschaut, allerdings darf {dieser seinen|diese ihren} Becher auch nicht unnötig offensichtlich öffnen. Generell gilt derGrundsatz, dass {jeder Spieler|jede Spielerin} selbst schuldig ist, wenn {er|sie} es {einem Mitspieler|einer Mitspielerin} ermöglicht unter den Becher zu schauen.' },
          { nr: '2.', text: 'Dauerhafte Verschwörungen gegen {Mitspieler|Mitspielerinnen} sind unschön und gesellschaftlich geächtet. Liebevolles „Zwinkern“ oder „Streicheln“ hingegen ist stets erlaubt, sogar erwünscht. Es symbolisiert {dem Mitspieler|der Mitspielerin} ein eventuelles Weiterschieb-Szenario.' },
          { nr: '3.', text: 'Bei sog. vergessenen Runden (also in dem Fall, dass {ein Spieler|eine Spielerin} die zuletzt genannte Ansage durch erhöhten Alkoholkonsum vergessen hat) ist es auf den Tod verboten, die Unwissenheit {des betrunkenen Spielers|der betrunkenen Spielerin} auszunutzen und {ihm|ihr} einen höheren Wert als den selbst zuvor kommunizierten Wert „anzusagen“. Man ist allerdings nicht dazu verpflichtet seinen tatsächlich Wert verbal zu wiederholen, wenn er zuvor in angemessener Lautstärke verkündet wurde (alles über 65 Dezibel). Eine Ausnahme bildet die Ansage eines Mäxles, dieses Szenario muss {dem konfrontierten Spieler|der konfrontierten Spielerin} immer bewusst sein. {Er/sie|Sie} kann darauf bestehen es auch mehrfach wiederholt angesagt zu bekommen. Eine legitime Kontrollfrage wäre beispielsweise: „Das ist jetzt aber kein Mäxle, oder?“' },
          { nr: '4.', text: 'Haben alle {Spieler|Spielerinnen} komplett alles vergessen, wird die Runde nach einem kräftigen „Schluck“ wiederholt. Es beginnt {derjenige, der|diejenige, die} das letzte Leben verloren hat.' },
          { nr: '5.', text: 'Werden Würfel versehentlich fallengelassen oder umgeworfen muss immer {derjenige, der|diejenige, die} die peinliche Tat begangen hat ein Leben abgeben.' },
          { nr: '6.', text: 'Ein Fallenlassen des Würfelbechers auf den Boden gilt als trauriges Beispiel fehlender Konzentration. In diesem Fall muss ein Leben abgegeben werden.' },
          { nr: '7.1', text: 'Bei übereinanderliegenden Würfeln unter dem Becher darf kulanter Weise erneut gewürfelt werden.' },
          { nr: '7.2', text: 'Bei Würfeln, die auf Kante liegen darf ebenfalls erneut gewürfelt werden. Allerding muss hier ein Beweis erbracht werden, indem der Becher angehoben wird. Fallen die Würfel just in diesem Moment aus dem Kantenzustand zurück in die reguläre Lage, verliert {der würfelnde Spieler|die würfelnde Spielerin} ein Leben.' },
          { nr: '8.', text: 'Als grobe Unsportlichkeit wird das vorsätzliche Zeigen der eigenen Würfel an beliebige {Mitspieler|Mitspielerinnen} gewertet. Diese Verhalten widerspricht dem Fair-Play-Gedanken aus §3 Absatz 4 Satz 2 und überschreitet moralische Grenzen. In diesem Fall muss ein Leben abgegeben werden.' },
          { nr: '9.', text: 'Strittige Situationen werden durch eine Zweidrittelmehrheit des vor Ort anwesenden Mäxle-Gremius (siehe §4) entschieden. Diese gelten als {Experten|Expertinnen} und moralische Instanz in der Mäxle-Domäne und urteilen stets aus einer absolut neutralen Position heraus. Bei einer Pattsituation entscheidet ein „Schnick-Schnack-Schuck“ zwischen den betroffenen Personen.' },
          { nr: '10.', text: 'Besserwisserisches Verhalten wird mit einem Schluck bestraft. Schon eine einfache Mehrheit aller anwesenden {Mitspieler|Mitspielerinnen} reicht für eine Strafe aus.' },
          { nr: '11.', text: 'Exkurs: Der Solidaritätsbegriff fällt in Mäxle-Fachkreisen in die Begriffskategorie mit Interpretationsspielraum und tritt häufig beispielsweise bei Mittrinkszenarien auf. Dabei haben sich in den besagten Expertenkreisen zwei Ansätze durchgesetzt, die von {allen Mitspieler|allen Mitspielerinnen} zu tolerieren sind (jedoch nicht respektiert werden müssen).' },
          { nr: '11.1', text: 'Der bechtoldische Ansatz: Solidarität folgt dem Ansatz der „Solidarität des Handelns“. Solidarität entsteht erst, wenn eine Handlung im nahezu selben Umfang durchführt wird, wie {sein|ihr} gegenüber dies auch tut.' },
          { nr: '11.2', text: 'Der pfahlsbergeristische Ansatz folgt dem Prinzip der „Solidarität der Gesinnung“. Dabei gilt schon als solidarisch, wenn eine Handlung vorgenommen wird, die das Gemeinschaftsgefühl des Gegenübers stärkt. Daher gilt eine Aktion auch als solidarisch, wenn diese auch nur minimal am Leid des Gegenübers partizipiert.' },
          { nr: '11.3', text: 'Der Solidaritätsbegriff nach Thomato sagt aus, dass Solidarität schon durch die bloße Anwesenheit {seiner|ihrer} Geschlechtsorgane am Mäxle-Tisch gegeben ist. Dieser Ansatz ist nur für arrogante und überhebliche Personen geeignet, denn eine solche Meinung zu vertreten bedarf i.d.R. das Vorhandensein von Persönlichkeitsstörungen.' },
        ],
      },
      {
        nr: 5,
        text: '{Der Würfelnde|Die Würfelnde} kann den Würfelbecher ankippen und {seinen|ihren} Wurf verdeckt ansehen. Dabei sagt {er|sie} den Wert des Wurfes an - hier darf {er|sie} frei lügen, so {er|sie} möchte. Wenn {er|sie} die Runde nicht begonnen hat, muss der angesagte Wert höher sein als der {des Vorspielers|der Vorspielerin}. Anschließend reicht {er|sie} die vom Becher verdeckten Würfel an {den nächsten Spieler|die nächste Spielerin} weiter. {Dieser|Diese} hat nun die Wahl:',
        punkte: [
          { nr: '1.', text: '{Er|Sie} glaubt die Ansage und würfelt erneut.' },
          { nr: '2.', text: '{Er|Sie} glaubt die Ansage nicht und deckt auf.' },
          { nr: '3.', text: '{Er|Sie} beweist „Eier“ und schiebt die Ansage blind an {den Nächsten|die Nächste} weiter.' },
          { nr: '4.', text: '{Er|Sie} Glaubt die Ansage zwar, deckt aber nicht auf und gibt direkt ein Leben ab.' },
        ],
      },
      {
        nr: 6,
        text: 'Um {seine|ihre} Respektlosigkeit {dem Würfelnden|der Würfelnden} gegenüber zu zelebrieren besteht die Möglichkeit {den würfelnden Spieler|die würfelnde Spielerin} aufzufordern {seine|ihre} gewürfelte Ansage selbst aufzudecken. {Der Würfelnde|Die Würfelnde} ist berechtigt diese Aufforderung abzulehnen, allerdings räumt {er|sie} somit den anderen {Mitspielern|Mitspielerinnen} gegenüber ein, als „Pussy“ beleidigt werden zu dürfen. Kommt {er|sie} der Anweisung nach und {seine|ihre} Ansage bewahrheitet sich, muss {der andere Spieler|die andere Spielerin} einen großen Schluck konsumieren.',
      },
      {
        nr: 7,
        text: 'Die Runde endet in der Regel, wenn {ein Mitspieler die Ansage seiner Vorspielers|eine Mitspielerin die Ansage ihrer Vorspielerin}, wenn keine Wertsteigerung mehr möglich ist, oder im Fall eines angesagten 6-Pasches {der Aufdecker|die Aufdeckerin} aufgibt, um die Gefahr einer Mäxle-Ansage zu bannen. Folgende Regeln sind zu beachten:',
        punkte: [
          { nr: '1.', text: 'Der aufgedeckte Wert ist niedriger als die Ansage (kein Mäxle): {Der Ansager|Die Ansagerin} verliert ein Leben.' },
          { nr: '2.', text: '{Der Aufdecker glaub dem Ansager seine|Die Aufdeckerin glaub der Ansagerin ihre} Ansage blind (auch im Mäxle-Fall): {Der Aufdecker|Die Aufdeckerin} verliert ein Leben.' },
          { nr: '3.', text: 'Der aufgedeckte Wert ist niedriger als die Ansage (Mäxle): {Der Ansager|Die Ansagerin} verliert zwei Leben.' },
          { nr: '4.', text: 'Der aufgedeckte Wert ist höher bzw. gleich als die Ansage (kein Mäxle): {Der Aufdecker|Die Aufdeckerin} verliert ein Leben.' },
          { nr: '5.', text: 'Der aufgedeckte Wert ist höher bzw. gleich als die Ansage (Mäxle): {Der Aufdecker|Die Aufdeckerin} verliert zwei Leben.' },
          { nr: '6.', text: '{Der Aufdecker|Die Aufdeckerin} bekommt einen 6-Pasch angesagt, beweist keine „Eier“ und gibt auf: {Der Aufdecker|Die Aufdeckerin} verliert  ein Leben und {seine|ihre} Ehre.' },
        ],
      },
      {
        nr: 8,
        text: 'Die neue Runde beginnt mit {dem Verlierer|der Verliererin} der letzten Runde. Wer zuerst alle Leben verliert muss die zuvor vereinbarte Strafe in einem Zeitkorridor von 1 Minute absolvieren. Ein Verstoß liegt im Ermessen der Eskalationsgruppe. Im Normalfall ist mit dem Ausschluss aus dem Spiel und dem Verlust der Ehre auf unbestimmt Zeit zu rechnen.',
      },
      {
        nr: 9,
        text: 'Abweichend von §3 (1) ist {der Verlierer|die Verliererin} der letzten Runde berechtigt, nach Abgabe {seines|ihres} Lebens die Spielrichtung der folgenden Runde festzulegen. {Er|Sie} kann somit einen Richtungswechsel initiieren, um das bestehende Machtgefüge innerhalb des Spiels zu durchbrechen und durch die veränderte Spieldynamik einen weiteren schandhaften Verlust gegebenenfalls in Zukunft abzuwenden.',
      },
    ],
    figuren: [3, 4],
  },
  {
    nr: 4,
    titel: 'Gesetzesänderungen und Gremien',
    kurz: 'Gesetzesänderungen mit Dreiviertelmehrheit, Zusammensetzung des Mäxle-Gremiums und Berufung des temporären Mitglieds.',
    absaetze: [
      { nr: 1, text: 'Eine Gesetzesänderung kann nur durch eine Dreiviertelmehrheit des Mäxle-Gremiums verabschiedet werden.' },
      { nr: 2, text: 'Das Mäxle-Gremium setzt sich aus den aktiven Eskalationsgruppenmitgliedern und einem wechselnden temporären Mitglied zusammen.' },
      { nr: 3, text: 'Das wechselnde Mäxle-Gremium-Mitglied wird für den Zeitkorridor von drei Monaten von der Eskalationsgruppe einberufen. Für die Berufung bedarf es einer Dreiviertelmehrheit.' },
      { nr: 4, text: 'Jede Stimme eines Gremienmitgliedes besitzt die Wertigkeit eins.' },
    ],
    figuren: [5],
  },
  {
    nr: 5,
    titel: 'Menschliche Bedürfnisse und Körperausscheidungen',
    kurz: 'Regeln für Toilettengänge während des Spiels und für das Ausscheiden durch Erbrechen.',
    absaetze: [
      {
        nr: 1,
        text: 'Sollte {ein Mitspieler|eine Mitspielerin} während der Spieldurchführung aufgrund des extrem hohen und zugegebenermaßen übertriebenen Getränkekonsums das Bedürfnis verspüren {seine|ihre} Blase entleeren zu müssen, bedarf es nichts desto trotz einer Unterordnung bezüglich gewisser Regeln.',
        punkte: [
          { nr: '1.', text: '{Der Mitspieler|Die Mitspielerin} kann zu jeder Zeit das Spielszenario verlassen und den Blasenentleerungsprozess anstoßen. Dabei muss {er|sie} sich im Klaren sein, dass {er|sie} die Eigenverantwortung für den stetigen Kenntnisstand der Mäxleansage innehat. Sollte {kein anwesender Mitspieler|keine anwesende Mitspielerin} die Güte und den Anstand besitzen, den aktuellen Stand der Würfelansage nach erfolgter Rückkehr {des Klogängers|der Klogängerin} zu kommunizieren, so ist dies legitim, konkurriert hingegen mit der moralischen Grundordnung aus §3 (4) und dem darin enthaltenen Fair-Play-Gedanken.' },
          {
            nr: '2.',
            vermerk: '(Dieser Paragraph wurde aufgrund von strategischer Macht entfernt)',
            text: 'Ist {der Mitspieler|die Mitspielerin} nach {seinem|ihrem} Gang auf das stille Örtchen nicht wieder körperlich anwesend, um die Mäxleansage (also der Wert 21 und nicht tiefere Ansagen) {des Vorspielers|der Vorspielerin} eigenhändig entgegenzunehmen, hat dies einen automatischen Entzug eines Lebens zur Folge. Trauriger Weise muss in solchen Szenarien der Spielfluss unterbrochen werden (was auch als strategisches Mittel genutzt werden kann, um Gegner gezielt zu schwächen), indem auf {den Abwesenden|die Abwesende} gewartet wird.',
          },
        ],
      },
      {
        nr: 2,
        text: 'Sollte {ein Mitspieler|eine Mitspielerin} während der Spieldurchführung die unaussprechliche Schande des Erbrechens praktizieren, so gilt {er|sie} offiziell als {Verlierer|Verliererin} des Spiel (und {seiner|ihrer} Ehre) und scheidet aus. Um die heilige Integrität und Ausgeglichenheit des Spieles aufrechterhalten zu können, kann {er|sie} nur erneut in dasselbe Spiel einsteigen, wenn {er|sie} eine in §1 (3) vereinbarte „gesunde Mische“ wegext (dadurch soll verhindert werden, dass {Mitspieler|Mitspielerinnen} aus Mitleid weiter im Spiel gehalten werden und es zu einer Beeinträchtigung der Wettbewerbsfähigkeit kommt). Parallel dazu wird auch {seine|ihre} Ehre wiederhergestellt.',
      },
    ],
  },
  {
    nr: 6,
    titel: 'Spielhandlungen in einer "Zweierrunde"',
    kurz: 'Sonderregel für Zweierrunden: fünf statt drei Leben.',
    absaetze: [
      {
        nr: 1,
        text: '{Mäßle-Spieler|Mäßle-Spielerinnen} auf Weltklasseniveau praktizieren zu gegebener Zeit aus Trainingszwecken das Spiel auch in Zweierrunden. In dieser Konstellation werden anstatt drei, fünf Spielleben verwendet. Statistische Erhebungen und wissenschaftliche Experimente haben ergeben, dass ansonsten der Alkoholkonsum zu unberechenbaren Handlungen führen kann.',
      },
    ],
  },
];

export const FUSSZEILE = {
  team: 'maexle-team',
  kontakt: 'Nur über Mundpropaganda erreichbar',
};

// Abbildungsverzeichnis (Titel sind redaktionelle Bildunterschriften)
export const ABBILDUNGEN = [
  { nr: 1, titel: 'Mäxle-Wahrscheinlichkeiten', bezug: 'zu § 2 Abs. 2', beschreibung: 'Wahrscheinlichkeit, einen angesagten Wurf zu überbieten – mit und ohne zweite Chance.' },
  { nr: 2, titel: 'Zielkonflikt', bezug: 'vgl. § 3 Abs. 2', beschreibung: 'Das doppelte Spielziel aus § 3 Abs. 2: die {Mitspieler|Mitspielerinnen} betrunken machen, ohne selbst nüchtern zu bleiben.' },
  { nr: 3, titel: 'Risikobereitschaft im Spielverlauf', bezug: 'vgl. § 3 Abs. 2', beschreibung: 'Wie die Risikobereitschaft mit sinkendem Alkoholpegel steigen sollte: Eskalation, neutrale Voddi-Linie und Pussy-Strategie.' },
  { nr: 4, titel: 'Ehre, Macht und Ansehen', bezug: 'vgl. § 3 Abs. 5 und 7', beschreibung: 'Ehre, Machtdemonstration und Schande abhängig von der Ansage und der verbleibenden Zeit bis Spielende.' },
  { nr: 5, titel: 'Mäxle-Gremium und Eskalationsumfeld', bezug: 'zu § 4', beschreibung: 'Aufbau des Mäxle-Gremiums aus Eskalationsgruppe und temporärem Mitglied sowie dessen Berufung aus dem Eskalationsumfeld.' },
];

export function findeAbsatz(p, a) {
  const par = PARAGRAPHEN.find((x) => x.nr === p);
  if (!par) return null;
  if (!a) return { par, abs: null };
  return { par, abs: par.absaetze.find((x) => x.nr === a) || null };
}

// Ansprache: Varianten stehen im Text als {männlich|weiblich}; 'w' wählt die weibliche Form.
export function gendern(text, genus = 'm') {
  return text.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, w) => (genus === 'w' ? w : m));
}
