# Förslag: berikade projekttexter

Källor: din projektsida (projekt-flax-seven.vercel.app), README och kod i
dina GitHub-repon och Offertdirekts butikstext. Inga kunder, siffror eller
resultat är nya. Det som bara finns i ett **privat** repo är märkt
🔒 – stryk det du inte vill visa publikt.

Fälten i WordPress: **Utmaningen** (`project_challenge`), **Lösningen**
(`project_solution`), **Det här byggdes** (punkter; befintliga behålls,
nya läggs till) och **Min roll** där källan säger det.

---

## Joart Commerce

**Utmaningen:** Avancerad e-handel kräver mycket grundarbete som ofta görs om
för varje kund. Målet var en gemensam teknisk grund som ändå ger utrymme för
olika butiker.

**Lösningen:** En headless commerce-mall med Medusa v2 som backend och en
Next.js-storefront som driftsätts separat för varje butik. Startsida,
logotyp, texter och tema styrs av en butikskonfiguration. Payload finns som
valbart CMS för produktinnehåll och bilder, och redaktörer kan också skriva
produkttexter direkt i Medusa Admin. 🔒 Hela stacken kan driftsättas på
kundens egen server med Coolify.

**Nya punkter:**
- Produktlistor, kategorier, sökning, varianter och lagerkontroll
- Priser inklusive moms, varukorg och checkout
- 🔒 Driftsättning på egen server med Coolify

## Garageexperten

**Utmaningen:** Att bygga en e-handel från grunden och få teknik, betalningar
och verksamhetens system att fungera tillsammans.

**Lösningen:** Jag utvecklade och drev hela e-handeln: en butik i React och
TypeScript med produktsidor, tillbehör, varukorg och kassa, och en backend i
Express med PostgreSQL. Butiken är kopplad till affärssystemet och tar betalt
med Klarna.

**Nya punkter:**
- Butik i React och TypeScript med backend i Express och PostgreSQL
- Produktsidor med tillbehör, varukorg och kassa

## Offertdirekt

**Utmaningen** (ersätter den korta meningen): Att ta fram en offert ska inte ta
tid från själva uppdraget. Hantverkare och serviceföretag behöver ett enkelt
flöde från kundens förfrågan till ett godkänt erbjudande.

**Lösningen:** Hantverkaren beskriver jobbet med egna ord, med rösten eller i
text, och AI fyller i rader, priser och arbetstid. Offerten granskas, justeras
och skickas som PDF. Kunden godkänner och signerar med BankID, och statusen
syns direkt i appen. Samma produkt finns som app för iOS och Android, som
webbversion och med en separat adminpanel.

**Nya punkter** (från butikstexten i App Store/Google Play):
- Automatisk beräkning av ROT-avdrag
- Prislista med dina vanligaste tjänster och material
- Översikt över skickade, godkända och nekade offerter

## Dr Chat

**Utmaningen:** Att göra det enklare för patienter i Irak att boka ett
läkarbesök och delta på distans, samtidigt som vårdpersonalen kan hantera
bokningarna.

**Lösningen:** Patienten väljer en tid i mobilappen och ansluter till besöket
med ljud eller video. Läkare har en egen vy för tillgänglighet, bokningar och
konsultationer, och administratörer hanterar tjänsten i ett separat
gränssnitt.

## Livkoll365

**Utmaningen:** Att ge äldre som bor hemma ett enkelt sätt att ringa från en
enhet de redan bär på sig, och att samla informationen från klockan för
uppföljning.

**Lösningen:** GPS-klockan hanterar samtal och skickar hälsouppgifter. Appen
kopplar klockorna till ett backoffice där behöriga administratörer och läkare
tar del av uppgifterna och följer upp.

## Elscooter Sweden

**Min roll:** E-commerce manager

**Utmaningen:** Att utveckla en befintlig e-handel kräver att plattformen och
marknadsföringen arbetar mot samma mål. Uppdraget handlade om att bygga vidare
på det som redan fanns.

**Lösningen:** Som e-commerce manager vidareutvecklade jag den befintliga
plattformen och ansvarade för marknadsföringen, så att teknisk utveckling och
det löpande arbetet med e-handeln hängde ihop.

## Natura

**Utmaningen:** Vad händer när internet eller bankernas tjänster inte är
tillgängliga? Två personer behöver ändå kunna dokumentera en överenskommelse
och kontrollera att båda har godkänt den.

**Lösningen:** En offline-first-app byggd med Expo. Båda parter signerar samma
överenskommelse kryptografiskt med Ed25519 och utbyter den via QR-koder. Varje
telefon sparar en lokal logg med signerade händelser, som synkas när
uppkopplingen återkommer. 🔒 Bara den som lånat ut kan kvittera en skuld, och
belopp lagras alltid som heltal. Natura genomför inga betalningar; appen är
ett register för överenskommelser och skulder.

**Nya punkter:**
- 🔒 Grupper med utläggsdelning
- 🔒 Protokollet testat med frysta testvektorer

## Bokföring & MCP

**Utmaningen:** Jag ville förstå hur ett bokföringssystem fungerar på djupet
och bygga en egen lösning som också kan styras via en AI-assistent.

**Lösningen:** Ett bokförings- och faktureringsprogram för småföretag, byggt
från grunden i Next.js. Varje företag får en egen BAS-kontoplan, verifikat,
momsredovisning och fakturor enligt svenska krav. Kontoutdrag kan importeras
och matchas automatiskt, och kvitton läses av med AI. En MCP-server gör
funktionerna tillgängliga från Claude, så att bokföringen kan skötas i ett
samtal.

**Nya punkter:**
- Fakturor enligt svenska krav, med PDF och Swish-QR
- Momsredovisning enligt Skatteverkets blankett
- Bankimport med automatisk matchning mot fakturor och kvitton
- AI-avläsning av kvitton

## LeadFlow CRM

**Utmaningen:** Kundförfrågningar kommer från flera håll och uppföljning kräver
många manuella steg. Ett användbart CRM behöver samla både informationen och
nästa åtgärd.

**Lösningen:** Alla kanaler – e-post, Facebook, Instagram och webbformulär –
matas in i samma pipeline. Där stoppas dubbletter, leads poängsätts och
fördelas till rätt säljare, som får en notis direkt. Säljaren arbetar från en
dagsvy med möten, uppgifter och leads att ringa, och flyttar affärer i en
kanban-pipeline. Via MCP kan en AI-assistent använda systemets verktyg.
Byggt med React och Express.

**Nya punkter:**
- Dubblettkontroll, leadpoäng och automatisk fördelning
- Kanban-pipeline med dra och släpp
- Egna roller och behörigheter
- Notiser i realtid

## Tibb.nu

**Utmaningen:** Att samla kunskap, digitala tjänster och bokning i en
sammanhängande upplevelse, med AI som en del av ett större produktflöde.

**Lösningen:** En plattform i Next.js med behandlingar och bokning, artiklar,
kurser med elevportal och en valfri produktbutik med Stripe. Allt
administreras i en egen admin. Projektunderlaget omfattar även ett
diagnosverktyg byggt med RAG och finjustering av en AI-modell.

**Nya punkter:**
- Kurser med elevportal och skyddade kursfiler
- Artiklar med egen redigerare
- Betalning med Stripe

## Devanor

**Utmaningen:** Certifikat, dokument och supportärenden blir lätt utspridda.
Kunden behöver en plats där det är enkelt att hitta rätt information och få
hjälp.

**Lösningen:** Jag byggde webbplatsen och en inloggad kundportal i Next.js där
kunden hittar certifikat, dokumentation och support. Chatwoot är integrerat
direkt, så att supporten hänger ihop med resten av kundupplevelsen.

## Safehelp

**Utmaningen:** Socialtjänsten hanterar känslig information. Att använda AI för
dokument och transkribering kräver genomtänkta val kring var informationen
behandlas och hur åtkomsten styrs.

**Lösningen:** Ett OCR- och transkriberingsverktyg där AI-modellerna körs
lokalt med Ollama, så att känsliga uppgifter inte lämnar den egna miljön.
Gränssnittet är byggt i Next.js och backend i Python. 🔒 Inloggning sker med
BankID.

**Nya punkter:**
- 🔒 Inloggning med BankID

## Podcast Studio

**Utmaningen:** Det tar tid att gå igenom en lång videopodd, hitta avsnitt som
fungerar som fristående klipp och anpassa varje klipp för en stående skärm.

**Lösningen:** Inspelningen transkriberas med KB-Whisper på den egna datorn. En
lokal språkmodell analyserar texten och föreslår klipp med start- och
sluttider. Klippen och undertexterna kan granskas och justeras innan Python och
FFmpeg exporterar dem som stående MP4 i 9:16.

**Nya punkter:**
- Svensk transkribering med KB-Whisper
- Export i 9:16, med eller utan inbrända undertexter

## Slowlax

**Utmaningen:** Att presentera kurser, medlemskap och andra tjänster inom
aktiehandel på en och samma webbplats, med en tydlig väg genom erbjudandet.

**Lösningen:** Jag byggde en webbplats som samlar utbildning och medlemskap för
målgruppen, med fokus på hur innehåll och tjänster presenteras tillsammans.
