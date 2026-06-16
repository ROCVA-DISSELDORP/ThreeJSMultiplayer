# Claude Code Bouwplan (15 prompts)

Gebruik deze prompts 1 voor 1 in Claude Code.
Elke prompt bouwt precies 1 story.

## Prompt 1 - Story 1: Toon een kubus
```
Je werkt in een TypeScript + Vite project zonder frameworks.
Bouw Story 1: toon een kubus met Three.js in de browser.

Eisen:
- Gebruik client/src/main.ts
- Maak een scene, camera, renderer
- Voeg 1 kubus toe
- Zorg dat de kubus zichtbaar is op pagina load
- Voeg korte comments toe op mbo niveau

Lever op:
- Werkende code
- Korte uitleg wat je hebt gedaan
```

## Prompt 2 - Story 2: Maak een vloer
```
Bouw Story 2 in hetzelfde project.

Eisen:
- Voeg een vloer toe in client/src/main.ts
- Gebruik PlaneGeometry
- Zet de vloer horizontaal
- Kies een duidelijke kleur

Lever op:
- Alleen de minimale codewijzigingen
- Korte uitleg hoe de rotatie van de vloer werkt
```

## Prompt 3 - Story 3: Beweeg de camera
```
Bouw Story 3.

Eisen:
- Camera moet een goede hoek op de wereld geven
- Voeg resize handling toe zodat aspect ratio goed blijft
- Houd het simpel

Lever op:
- Codewijziging in client/src/main.ts
- Uitleg waarom updateProjectionMatrix nodig is
```

## Prompt 4 - Story 4: Maak een speler object
```
Bouw Story 4.

Eisen:
- Maak een speler-object als box mesh
- Zet speler op y=1 zodat hij op de vloer staat
- Gebruik een eigen kleur voor lokale speler

Lever op:
- Code in client/src/main.ts
- Korte uitleg over position.y
```

## Prompt 5 - Story 5: WASD beweging
```
Bouw Story 5.

Eisen:
- Voeg keyboard input toe (WASD)
- Laat speler vloeiend bewegen met delta time
- Normaliseer diagonale beweging

Lever op:
- Code in client/src/main.ts
- Korte uitleg over delta time
```

## Prompt 6 - Story 6: Verbind met Colyseus
```
Bouw Story 6.

Eisen:
- Maak verbinding naar Colyseus server met joinOrCreate("world")
- Gebruik URL uit VITE_COLYSEUS_URL met fallback ws://localhost:2567
- Toon status in simpele HUD tekst

Lever op:
- Codewijzigingen in client/src/main.ts
- Korte uitleg van joinOrCreate
```

## Prompt 7 - Story 7: Ontvang speler data
```
Bouw Story 7.

Eisen:
- Luister naar room.state.players.onAdd
- Maak een map voor remote players
- Maak voor elke remote speler een mesh

Lever op:
- Codewijziging client/src/main.ts
- Korte uitleg over onAdd callback
```

## Prompt 8 - Story 8: Toon andere spelers
```
Bouw Story 8.

Eisen:
- Zet remote speler posities op basis van state data
- Gebruik andere kleur dan lokale speler
- Verwijder speler bij onRemove

Lever op:
- Alleen nodige codewijzigingen
- Korte uitleg over cleanup
```

## Prompt 9 - Story 9: Synchroniseer beweging
```
Bouw Story 9.

Eisen:
- Stuur lokale positie via room.send("move", ...)
- Update server code in WorldRoom met onMessage("move")
- Andere spelers moeten beweging live zien

Lever op:
- Wijzigingen in client en server
- Korte teststappen met 2 browser tabs
```

## Prompt 10 - Story 10: Voeg chat toe
```
Bouw Story 10.

Eisen:
- Voeg een simpele chat input toe in HUD
- Stuur chat bericht naar server
- Toon laatste 10 berichten lokaal in een lijst

Houd het eenvoudig en zonder frameworks.

Lever op:
- Bestanden die aangepast zijn
- Korte uitleg van de datastroom
```

## Prompt 11 - Story 11: Gast login met Supabase
```
Bouw Story 11.

Eisen:
- Gebruik Supabase signInAnonymously in client
- Val terug op random guest id als env vars ontbreken
- Stuur guestName mee naar Colyseus join

Lever op:
- Codewijzigingen client
- Uitleg waarom fallback handig is voor lokaal testen
```

## Prompt 12 - Story 12: Speler opslaan in database
```
Bouw Story 12.

Eisen:
- Maak server service die player online status opslaat in players tabel
- Roep service aan bij onJoin
- Faal veilig als Supabase env vars ontbreken

Lever op:
- Codewijzigingen server
- Korte uitleg over upsert
```

## Prompt 13 - Story 13: Simpele UI status
```
Bouw Story 13.

Eisen:
- Verbeter HUD met statusregels: verbinden, verbonden, fout
- Houd CSS simpel en leesbaar
- Geen externe UI libraries

Lever op:
- Codewijzigingen in index.html en/of main.ts
- Korte uitleg
```

## Prompt 14 - Story 14: Foutafhandeling
```
Bouw Story 14.

Eisen:
- Voeg try/catch toe rond login en room connect
- Toon duidelijke foutmelding in HUD
- Log fout in console voor debug

Lever op:
- Codewijziging client/src/main.ts
- Korte uitleg waarom user feedback belangrijk is
```

## Prompt 15 - Story 15: Opruimen en README checks
```
Bouw Story 15.

Eisen:
- Controleer code op simpele structuur en duidelijke namen
- Voeg korte startinstructie toe aan README als die mist
- Controleer dat npm run dev werkt met root scripts

Lever op:
- Kleine refactor waar nodig
- Samenvatting van de laatste verbeteringen
```
