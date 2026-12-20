window.lessons = [
  {
    title: "Å spørre så assistenten faktisk forstår deg",
    intro: "Assistenten kan ikke lese tankene dine. Jo mer du forteller om situasjonen, desto bedre blir svaret. Her får du én enkel teknikk, med eksempel på en helgetur.",
    steps: [
      {
        title: "Fortell hvem, hva og hvorfor",
        body: "Før: «Foreslå en helgetur.» Etter: «Vi to vil ha en rolig helg i mai, to netter, bil fra Oslo, maks fire timer.» Nå slipper assistenten å gjette, og du slipper generelle turistsvar."
      },
      {
        title: "Sett rammer og si hvordan du vil ha svaret",
        body: "Legg til det som er viktig: «Budsjett 5 000 kr. Vi liker kafeer og korte turer, ikke museer. Gi meg tre forslag i en tabell med pris, kjøretid og hvorfor det passer oss.»"
      },
      {
        title: "La assistenten spørre deg tilbake",
        body: "Avslutt med: «Still meg opptil fem spørsmål før du svarer.» Svar kort på dem. Er resultatet ikke riktig, skriv hva som skurrer, for eksempel «for dyrt», og be om en ny runde."
      }
    ],
    prompt: "Vi to vil ha en rolig helgetur i mai, to netter, med bil fra Oslo og maks fire timers kjøring. Budsjett 5 000 kr. Vi liker kafeer og korte turer, ikke museer. Før du foreslår noe: still meg opptil fem spørsmål. Deretter gir du tre forslag i en tabell med pris og kjøretid."
  },
  {
    title: "Filer, bilder og nettsøk, uten å bli lurt",
    intro: "Assistenten kan lese dokumenter, se på bilder og lete på nettet. Men det kan også ta feil, og noe bør du ikke dele. Slik bruker du det trygt.",
    steps: [
      {
        title: "Gi assistenten filer og bilder",
        body: "Last opp en PDF, en offentlig brosjyre eller et bilde, og spør konkret: «Oppsummer dette i fem punkter» eller «Hva står det på dette skiltet?» Spør om det som står i filen, ikke om hva assistenten tror."
      },
      {
        title: "La det søke, og krev kilder",
        body: "Ved nettsøk, be om lenker: «Finn tre kilder og lim inn adressene.» Åpne minst én selv. Hvis lenken ikke virker, eller siden sier noe annet, skal du ikke stole på svaret."
      },
      {
        title: "Beskytt deg selv og sjekk fakta",
        body: "Ikke del passord, bankkort, BankID eller fødselsnummer. Vær forsiktig med bilder av andre. Viktige ting som helse, penger og datoer skal du sjekke hos en offisiell kilde, og spørre: «Hvor sikker er du?»"
      }
    ],
    prompt: "Her er et bilde av en bruksanvisning. Forklar steg for steg hva jeg skal gjøre, på enkelt norsk. Si fra hvis noe er uleselig, i stedet for å gjette. Finn så to nettkilder som bekrefter svaret, og lim inn lenkene. Til slutt: hva bør jeg dobbeltsjekke selv?"
  },
  {
    title: "Ditt første prosjekt: en handleliste på nett",
    intro: "Du lager en enkel handleliste som en nettside, lagrer den trygt og legger den ut slik at du åpner den fra mobilen. Alt gjøres sammen med assistenten.",
    steps: [
      {
        title: "Lag siden i VS Code",
        body: "Installer Git fra git-scm.com og VS Code (code.visualstudio.com). Lag en mappe «handleliste» og åpne den. Be assistenten skrive filen index.html, lim den inn, lagre med Ctrl+S, og dobbeltklikk filen for å se den i nettleseren."
      },
      {
        title: "Lagre versjoner med Git",
        body: "Git er som lagrepunkter i et dataspill. I VS Code velger du Source Control, s? Initialize Repository. Legg til filen med +, skriv en kort melding som «Første versjon», og trykk Commit. Gjør det hver gang noe fungerer."
      },
      {
        title: "Legg ut på GitHub og Pages",
        body: "Lag gratis konto på github.com. I VS Code: Publish Branch. På GitHub: Settings, Pages, velg «main» som kilde. Etter et par minutter får du en nettadresse som du kan åpne fra mobilen."
      }
    ],
    prompt: "Jeg er nybegynner. Lag én fil, index.html, med en enkel handleliste: jeg skriver inn en vare, trykker Legg til, og kan krysse av eller slette. Listen skal huskes i nettleseren. Store, tydelige knapper og skrift, som fungerer på mobil. Forklar kort hvordan jeg lagrer og åpner den."
  }
];
