window.villagers=[
{name:'Nora',job:'Bakerieier',sources:[
['Codex · anslag per modell','https://learn.chatgpt.com/docs/pricing'],
['OpenAI · delte grenser','https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits']
],lines:[
['Kan vi ta imot ordren?','Et firma vil ha 480 gaveesker innen fredag. Vi pakker 60 i timen og har 10 timer ledig. Men to av timene er allerede satt av til vask og klargjøring. Jeg vil ha en kalkulator som selgerne kan bruke før de lover levering.'],
['Fra samtale til program','I ChatGPT avklarer jeg reglene. Så gir jeg Codex, kodeverktøyet fra OpenAI, tilgang til en egen prosjektmappe med testdata. En kodeagent kan lese filene, skrive endringer og kjøre tester. Jeg ber om en plan før den endrer noe.'],
['Min første bestilling','«Lag en enkel nettside som virker lokalt. La meg skrive inn antall esker, esker per time, ledige timer og klargjøringstid. Vis kapasitet, manglende timer og siste mulige start. Spør hvis du mangler informasjon.»'],
['Hvilket spørsmål mangler?','Codex har fått antall timer, men ingen arbeidsplan. Hva må vi oppgi for å få en troverdig startdato?', ['Hvor mange farger siden skal ha','Fristen og når vi faktisk jobber'],1,'Åtte arbeidstimer kan gå over to dager. En pen dato på skjermen er verdiløs hvis programmet teller natta som arbeidstid.'],
['Slik sjekker vi koden','«Vis meg testene først. 480 esker skal akkurat gå. 481 skal gi kapasitetsvarsel. Null esker per time skal gi en forståelig feilmelding.» Jeg prøver alle tre selv før vi tar kalkulatoren i bruk.'],
['Hvor fort går Plus tom?','OpenAI anslår 18–150 lokale meldinger i Codex med GPT-6.3 Astra per fem timer på Plus. Spennet er stort. Modell, innstillinger og oppgave påvirker forbruket. Arbeid i skyen kan koste mer. Dette er et anslag, ikke en garanti.'],
['En formiddag med feilsøking','Tenk deg én ny beskjed hvert femte minutt. Ved 18 meldinger er du gjennom den lave enden av anslaget på omtrent halvannen time. Med små endringer kan du få langt flere. Det er også en ukegrense.'],
['Hva skjer etter fem timer?','Øktkvoten fylles på, men ukekvoten er brukt opp. Kan jeg straks fortsette på inkludert kapasitet?', ['Ja, ny økt gir en ny uke','Nei, begge må ha plass'],1,'Sjekk Settings → Usage for neste påfyll. Chat og Codex kan dele kapasitet avhengig av kontoen. Sjekk før du starter en stor jobb. Ekstra kreditter kan koste penger.'],
['Slik får jeg mer ut av økta','Jeg samler feil, forventet resultat og et eksempel i samme beskjed. Så ber jeg om én rettelse og én test. Jeg unngår å be om en full gjennomgang av alle filene etter hver lille fargeendring.'],
['Mitt valg','Jeg ville valgt Plus for å bygge og teste egne verktøy med Codex. Go passer bedre hvis du først og fremst trenger flere opplastinger og mer vanlig chat. Mål en reell arbeidsuke før du vurderer Pro.']
]},
{name:'Tor',job:'Verkstedleder',sources:[
['Anthropic · Claude Code og Pro','https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan'],
['Anthropic · forbruk i kodeprosjekter','https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code'],
['Pro · tidspunkt for påfyll','https://support.claude.com/en/articles/8325606-what-is-the-pro-plan']
],lines:[
['Hvor ble det av de to motorene?','Lageret mitt viser 14 motorer. Jeg teller 12. Vi leser inn en fil fra leverandøren hver morgen, og på tirsdag ble den samme leveransen lest inn to ganger. Jeg vil at Claude skal finne årsaken i programmet.'],
['Velg riktig arbeidsmåte','I Claude kan jeg skissere en lagervisning som et Artifact, en forhåndsvisning ved siden av praten. Med Claude Code kan jeg i stedet åpne det eksisterende prosjektet og la assistenten følge en leveranse gjennom flere kodefiler.'],
['Gi agenten et avgrenset oppdrag','«Bruk bare en kopi med oppdiktede varer. Finn hvor importen skjer. Vis hvilke filer du må endre. Skriv en test som leser inn samme leveranse to ganger. Vis at testen feiler før du retter koden.»'],
['Hva teller som en dublett?','To leveranser har samme dato, vare og antall. Er det nok til å slette den ene?', ['Ja, tallene er identiske','Nei, sjekk leveranse og linje-ID'],1,'To ekte leveranser kan se like ut. Vi bruker leverandørens unike leveransenummer og linjenummer sammen. Mangler de, legger vi raden til manuell kontroll.'],
['Git er sikkerhetsnettet','Før vi begynner lagrer jeg en versjon i Git, en såkalt commit. I VS Code kan jeg se nøyaktig hvilke linjer som endret seg. På GitHub kan en kollega lese endringen før den tas i bruk. En commit erstatter ikke en kopi av lagerdataene.'],
['Hvor fort går Pro tom?','Claude og Claude Code deler en femtimersgrense og en ukegrense på Pro. En stor feilsøking om morgenen kan derfor gi mindre plass til rapportskriving etter lunsj. Anthropic lover ikke et fast antall kodeoppdrag.'],
['Hvorfor koster «prøv igjen» så mye?','Etter at agenten har lest 20 filer og foreslått 15 endringer, kan den korte beskjeden trekke med seg mye av historikken. Lange feillogger, verktøy og modellvalg påvirker også hvor raskt du bruker opp kapasiteten.'],
['Gir ny samtale ny kvote?','Jeg åpner en tom samtale etter at ukekvoten er brukt opp. Hva får jeg tilbake?', ['Ledig plass i samtalen','Hele ukekvoten'],0,'Samtalens arbeidsminne og abonnementets forbruk er to forskjellige ting. En ny samtale fjerner gammel historikk. Den nullstiller ikke bruken på kontoen.'],
['Når grensa nærmer seg','Jeg ber agenten skrive et kort notat om feilen, filene og testen som gjenstår. I Claude Code kan /compact oppsummere historikken. Settings → Usage viser neste påfyll. Betalte tillegg kan gi ekstra kostnader.'],
['Mitt valg','Jeg ville prøvd en gratis skisse i Claude først. Pro er interessant når du vil endre et ekte prosjekt med Claude Code. Kjører du store jobber hele dagen, kan Pro bli trangt. Se hva som faktisk stopper deg før du oppgraderer.']
]},
{name:'Solveig',job:'Innkjøpsleder',sources:[
['Google · forbruk, økter og ukegrenser','https://support.google.com/gemini/answer/16275805?hl=no'],
['Google · tilgang per abonnement','https://one.google.com/intl/no_no/about/google-ai-plans/']
],lines:[
['Tre tilbud, tre prismodeller','Vi skal bytte bookingsystem. Én leverandør tar betalt per ansatt, én per bestilling og én har fastpris. Jeg bruker Gemini til å gjøre tilbudene sammenlignbare før møtet med ledelsen.'],
['Styrken ligger i dokumentene','Med Google AI Pro kan jeg jobbe med tilbudene i Disk, skrive beslutningsnotatet i Dokumenter og regne videre i Regneark. Jeg bruker bare filer virksomheten tillater i tjenesten. Her øver vi med oppdiktede tall.'],
['Bestill en etterprøvbar analyse','«Lag én rad per tilbud. Hent oppstartspris, løpende kostnad, bindingstid og prisjustering. Oppgi fil og sidetall for hver verdi. Skriv ukjent hvis noe mangler. Hold mine antakelser adskilt fra avtalevilkårene.»'],
['Hvilket tilbud er billigst?','A koster 1 000 kr per måned og 6 000 i oppstart. B koster 1 400 per måned uten oppstart. Hvem vinner første år?', ['A, lavest månedspris','B, lavest totalpris'],1,'A koster 18 000 og B 16 800 første år. Etter 15 måneder står de likt. Be Gemini vise både 12 og 36 måneder. Tidshorisonten kan snu anbefalingen.'],
['Fra engangsanalyse til verktøy','Jeg ber om en formel der antall måneder står i én egen celle. Så tester jeg 15 måneder. Begge skal vise 21 000. Hvis vi gjør dette ofte, kan vi be om et lite skript som leser inn en ny tilbudstabell.'],
['Hva tømmer Gemini raskest?','Google regner på hvor mye arbeid forespørselen krever. En lang samtale eller en stor fil ligger i mellomklassen i Googles eksempler. Deep Research ligger høyt fordi ett spørsmål kan starte mange søk og analyser.'],
['Hvilken kapasitet får du?','Google oppgir omtrent dobbelt standardnivå for AI Plus og fire ganger standardnivå for AI Pro i Gemini-appen. Påfyll skjer hver femte time fram til ukegrensa. Det gir ingen fast mengde rapporter eller kjøringer i et separat kodeverktøy.'],
['Én ny pris før møtet','Leverandøren endrer bare oppstartsprisen. Hvordan får vi oppdatert totalen med minst mulig ekstra KI-bruk?', ['Endre én celle i modellen','Kjør hele nettanalysen om igjen'],0,'Regnearket kan regne om selv. Spar den tunge undersøkelsen til du trenger nye kilder. Hvis kvoten er tom, kan du fortsatt kontrollere tallene i arket.'],
['Svakhet · manglende vedlegg','En henvisning til «pris etter avtale» kan skjule store tillegg. Jeg åpner sidene Gemini viser til og kontrollerer at både vedlegg og siste revisjon er med. En større kvote finner ikke en fil vi aldri ga tilgang til.'],
['Mitt valg','Jeg ville valgt AI Pro for jevnlig arbeid i Dokumenter, Disk og Regneark. Plus kan holde for Gmail og enklere analyse. Har du alt i Excel, ville jeg først sammenlignet med Birgers løsning.']
]},
{name:'Birger',job:'Økonomisjef',sources:[
['Microsoft Norge · grenser per funksjon','https://support.microsoft.com/nb-no/microsoft-365-copilot/ai-credits-and-limits-for-microsoft-365-subscriptions'],
['Microsoft · Excel og Copilot','https://support.microsoft.com/en-us/excel/copilot/frequently-asked-questions-about-copilot-in-excel']
],lines:[
['Salget økte. Hvorfor tjente vi mindre?','På julemarkedet solgte vi for 100 000 kr i fjor og 120 000 i år. Varekostnaden steg fra 60 000 til 84 000. Jeg vil ha et Excel-ark som avslører hva som skjedde og kan brukes neste måned også.'],
['Hvor Copilot passer inn','Med Copilot i Excel kan jeg be om hjelp med formler i arket jeg jobber i. Jeg ber om en beregning som oppdateres når tallene endres. Deretter bruker jeg Word til å lage et kort notat med tall, mulige årsaker og åpne spørsmål.'],
['Min bestilling i Excel','«Lag kolonner for bruttofortjeneste og bruttomargin. Trekk varekostnad fra salg. Del forskjellen på salg for å finne marginen. Merk rader uten salg i stedet for å dele på null. Vis meg den første formelen.»'],
['Hva skal vi si til styret?','I fjor satt vi igjen med 40 000 før andre kostnader. I år er det 36 000. Hva skjedde med marginen?', ['Den falt fra 40 til 30 prosent','Den steg med 20 prosent'],0,'40 000 delt på 100 000 er 40 %. 36 000 delt på 120 000 er 30 %. Det er et fall på ti prosentpoeng. Det var salget som steg 20 %.'],
['Svakhet · forklaringen kan være oppdiktet','«Dyrere innkjøp» høres sannsynlig ut. Men vi kan også ha solgt flere varer med lav margin. Jeg ber om en tabell fordelt på produkt, antall og innkjøpspris. Først da kan vi undersøke årsaken.'],
['Hvor fort går Personal tom?','Microsoft oppgir romslig bruk for chat og avansert resonnering. Den norske oversikten gir ikke et bestemt antall Excel-oppdrag. Grensene varierer med funksjonen og hvor den brukes. Jeg kan derfor ikke love deg et visst antall rapporter per dag.'],
['En felle i abonnementslista','Researcher og Analyst er egne verktøy som ikke følger med Personal i Microsofts oversikt. Du kan bruke Copilot i Excel uten å ha Analyst. Hvis et verktøy mangler helt, hjelper det lite å vente på at kvoten fylles opp.'],
['30 avdelinger, samme rapport','Hva ville du gjort for å redusere antall KI-oppgaver hver måned?', ['Bestille 30 nye analyser','Lage én gjenbrukbar mal'],1,'La Excel beregne margin og markere avvik. Be Copilot undersøke de tre største avvikene. Da bruker du færre forespørsler og kan kontrollere at alle avdelinger er vurdert likt.'],
['Finn grensa på din konto','Se under Tjenester og abonnementer i Microsoft-kontoen. Følg med på varsler i appen. Sjekk også hvem som eier Family-abonnementet. KI-fordelene tilhører eieren. En privat gave gir ikke automatisk tilgang til jobbens filer.'],
['Mitt valg','Personal er aktuelt for deg som bruker Word og Excel privat. Sjekk først hva du har. Til programmering i et kodeprosjekt ville jeg sammenlignet Codex og Claude Code. GitHub Copilot er et eget produkt.']
]}]
