# MBO Template: Browser Multiplayer 3D Wereld

Dit is een simpele template repository voor studenten Software Development (MBO).

Doel: je eerste multiplayer 3D wereld bouwen met TypeScript.

Technologie:
- Three.js
- Colyseus
- Supabase
- TypeScript
- Vite

Niet gebruikt:
- React
- NextJS
- Design patterns
- DDD
- CQRS
- Event sourcing
- Microservices

## Snel starten

1. Kopieer `.env.example` naar `.env`.
2. Vul later je Supabase keys in (mag ook eerst leeg blijven).
3. Installeer dependencies:
   - `npm install`
4. Start client + server:
   - `npm run dev`
5. Open browser op de URL van Vite (meestal `http://localhost:5173`).
6. Open 2 tabs om multiplayer te testen.

---

# 1. Project Uitleg

## Wat bouwen we?

We bouwen een kleine 3D wereld in de browser.
Iedere speler is een blokje.
Je kunt rondlopen met WASD.
Als een andere speler online komt, zie je die speler ook.

## Waarom gebruiken we Three.js?

Three.js helpt ons om 3D in de browser te tekenen.
Zonder Three.js moet je zelf heel veel WebGL code schrijven.
Voor beginners is Three.js veel sneller en duidelijker.

## Waarom gebruiken we Colyseus?

Colyseus is een game server voor multiplayer.
Die server houdt bij waar spelers staan.
Als speler A beweegt, stuurt de server dat door naar speler B.
Zo blijft iedereen in sync.

## Waarom gebruiken we Supabase?

Supabase is onze simpele database + auth service.
In dit project gebruiken we het voor:
- gast login (anonieme gebruiker)
- players tabel
- messages tabel

Belangrijk: de game werkt lokaal ook zonder Supabase keys.
Dan gebruiken we fallback gast-id.

---

# 2. Architectuur

Simpele tekening:

```text
Browser
  <->
Colyseus Server
  <->
Supabase
```

Mermaid diagram:

```mermaid
flowchart TD
    A[Browser] <--> B[Colyseus Server]
    B <--> C[Supabase]
```

Wat doet elk onderdeel?

- Browser:
  - toont de 3D wereld met Three.js
  - leest keyboard input
  - stuurt beweging naar server
  - toont andere spelers

- Colyseus Server:
  - maakt en beheert multiplayer room
  - ontvangt beweging van spelers
  - zet nieuwe positie in room state
  - stuurt updates naar alle clients

- Supabase:
  - maakt guest login mogelijk
  - bewaart players
  - bewaart messages (voor chat)

---

# 3. Mappenstructuur

```text
3D_World/
  client/
    src/
      main.ts
    index.html
    package.json
    tsconfig.json
  server/
    src/
      index.ts
      rooms/
        WorldRoom.ts
        schema/
          WorldState.ts
      services/
        supabase.ts
    package.json
    tsconfig.json
  supabase/
    schema.sql
  tutorial.html
  CLAUDE_PROMPTS.md
  README.md
  package.json
  tsconfig.base.json
  .env.example
```

Uitleg per map:

- `client/`
  - alles voor de browser (Three.js, input, renderen, verbinding)

- `server/`
  - multiplayer backend met Colyseus

- `supabase/`
  - SQL script om tabellen te maken

- root bestanden
  - documentatie, scripts en tutorial

---

# 4. Multiplayer Werking

Hier is de simpele flow:

1. speler komt online
2. speler beweegt
3. server ontvangt positie
4. andere spelers zien beweging

Sequence diagram:

```mermaid
sequenceDiagram
    participant P1 as Speler A (Browser)
    participant S as Colyseus Server
    participant P2 as Speler B (Browser)

    P1->>S: joinOrCreate("world")
    S-->>P1: room + huidige state
    S-->>P2: nieuwe speler is online

    P1->>S: move {x,y,z}
    S->>S: update state.players[A]
    S-->>P2: patch met nieuwe positie A
```

Nog simpeler:

```text
A drukt W
-> client stuurt move
-> server slaat positie op
-> server stuurt update
-> B ziet A bewegen
```

---

# 5. Database

We gebruiken alleen deze tabellen:
- `players`
- `messages`

SQL voorbeeld staat in `supabase/schema.sql`.

Kern SQL:

```sql
create table if not exists public.players (
  id text primary key,
  name text not null,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  player_id text not null references public.players(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);
```

Voorbeeld insert:

```sql
insert into public.players (id, name)
values ('guest-1234', 'gast-1234');

insert into public.messages (player_id, text)
values ('guest-1234', 'Hallo allemaal!');
```

---

# 6. Startup Stories

Elke story is klein en ongeveer 30 minuten.

## Story 1 - Toon een kubus
- leerdoel: Three.js basis scene opzetten
- bestanden: `client/src/main.ts`
- stappen:
  1. maak scene, camera, renderer
  2. voeg box mesh toe
  3. render scene
- verwacht resultaat: je ziet 1 kubus

## Story 2 - Maak een vloer
- leerdoel: werken met PlaneGeometry
- bestanden: `client/src/main.ts`
- stappen:
  1. voeg plane toe
  2. roteer plane met `-Math.PI / 2`
- verwacht resultaat: kubus staat boven vloer

## Story 3 - Beweeg de camera
- leerdoel: camera positie en lookAt
- bestanden: `client/src/main.ts`
- stappen:
  1. zet camera schuin boven de speler
  2. voeg resize handling toe
- verwacht resultaat: wereld goed zichtbaar op elk scherm

## Story 4 - Maak een speler object
- leerdoel: game object voor lokale speler
- bestanden: `client/src/main.ts`
- stappen:
  1. maak mesh met eigen kleur
  2. zet `position.y = 1`
- verwacht resultaat: duidelijk speler blokje

## Story 5 - WASD beweging
- leerdoel: input lezen en beweging toepassen
- bestanden: `client/src/main.ts`
- stappen:
  1. keydown/keyup events
  2. update positie in game loop
  3. normaliseer diagonale richting
- verwacht resultaat: speler loopt met WASD

## Story 6 - Verbind met Colyseus
- leerdoel: client naar multiplayer room
- bestanden: `client/src/main.ts`
- stappen:
  1. maak `new Client(url)`
  2. gebruik `joinOrCreate("world")`
- verwacht resultaat: status toont "verbonden"

## Story 7 - Ontvang speler data
- leerdoel: luisteren naar room state
- bestanden: `client/src/main.ts`
- stappen:
  1. gebruik `room.state.players.onAdd`
  2. maak remote speler mesh
- verwacht resultaat: nieuwe speler verschijnt

## Story 8 - Toon andere spelers
- leerdoel: remote spelers beheren
- bestanden: `client/src/main.ts`
- stappen:
  1. update positie via `onChange`
  2. verwijder mesh via `onRemove`
- verwacht resultaat: andere spelers bewegen zichtbaar

## Story 9 - Synchroniseer beweging
- leerdoel: client-server updates maken
- bestanden: `client/src/main.ts`, `server/src/rooms/WorldRoom.ts`
- stappen:
  1. client stuurt `move`
  2. server verwerkt `onMessage("move")`
  3. state wordt gepatcht naar anderen
- verwacht resultaat: echte multiplayer sync

## Story 10 - Voeg chat toe
- leerdoel: eerste realtime chat
- bestanden: `client/src/main.ts`, `server/src/rooms/WorldRoom.ts`
- stappen:
  1. chat input maken
  2. bericht naar server sturen
  3. bericht tonen in UI
- verwacht resultaat: spelers kunnen chatten

## Story 11 - Gast login
- leerdoel: Supabase anonymous auth
- bestanden: `client/src/main.ts`
- stappen:
  1. `signInAnonymously()` gebruiken
  2. fallback guest id maken
- verwacht resultaat: elke speler heeft guest naam

## Story 12 - Players opslaan
- leerdoel: database write vanaf server
- bestanden: `server/src/services/supabase.ts`, `server/src/rooms/WorldRoom.ts`
- stappen:
  1. maak save functie
  2. roep aan bij onJoin
- verwacht resultaat: spelers staan in `players` tabel

## Story 13 - UI status verbeteren
- leerdoel: duidelijke feedback aan gebruiker
- bestanden: `client/index.html`, `client/src/main.ts`
- stappen:
  1. status regels maken
  2. verbindingsstatus tonen
- verwacht resultaat: gebruiker snapt wat er gebeurt

## Story 14 - Foutafhandeling
- leerdoel: robuuste beginnerscode
- bestanden: `client/src/main.ts`
- stappen:
  1. try/catch toevoegen
  2. foutmelding in HUD zetten
- verwacht resultaat: fouten zijn zichtbaar en debugbaar

## Story 15 - Afronden en opschonen
- leerdoel: code leesbaar houden
- bestanden: meerdere bestanden
- stappen:
  1. namen duidelijk maken
  2. comments controleren
  3. README checken
- verwacht resultaat: nette mini codebase voor demo

---

# 7. Codebase Tour

Welke bestanden eerst lezen:

1. `client/src/main.ts`
2. `server/src/rooms/WorldRoom.ts`
3. `server/src/rooms/schema/WorldState.ts`
4. `server/src/index.ts`
5. `server/src/services/supabase.ts`
6. `supabase/schema.sql`

Waar begint de applicatie?

- Browser start in `client/src/main.ts`
- Server start in `server/src/index.ts`

Hoe data door het systeem gaat:

1. Client leest keyboard input.
2. Client verplaatst lokale speler.
3. Client stuurt `move` bericht naar Colyseus.
4. Server zet nieuwe positie in state.
5. Colyseus stuurt state patch naar andere clients.
6. Andere clients updaten remote mesh.
7. Bij join slaat server speler op in Supabase.

---

# 8. Tutorial HTML

Er staat een compleet bestand: `tutorial.html`.

Wat zit erin:
- 1 HTML bestand
- geen frameworks
- simpele CSS
- sidebar met alle stories
- checklist per story
- uitleg per story
- voortgangsbalk

Hoe gebruiken:

1. Open `tutorial.html` in de browser.
2. Vink stories af terwijl je bouwt.
3. Voortgang wordt automatisch bijgehouden (localStorage).

---

# 9. Claude Code Bouwplan

Er staat een compleet bestand: `CLAUDE_PROMPTS.md`.

Inhoud:
- 15 directe prompts
- Prompt 1 bouwt Story 1
- Prompt 2 bouwt Story 2
- ...
- Prompt 15 bouwt Story 15

Tip voor studenten:
- voer niet alle prompts tegelijk uit
- test na elke story
- commit na elke story

---

## Mini woordenlijst (simpel)

- state: de huidige data van de game (zoals posities)
- sync: data gelijk houden tussen spelers
- patch: klein updatebericht met alleen veranderingen
- room: multiplayer kamer waar spelers samen zitten
- fallback: plan B als iets ontbreekt
