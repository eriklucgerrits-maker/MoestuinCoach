# block-company-email (Appwrite Function, ongetest)

De browser blokkeert registratie met een adres dat `@enzazaden.` bevat al (js/mailguard.js), maar dat is een drempel, geen slot: wie de Appwrite-API rechtstreeks aanroept komt erdoorheen.
Deze function dwingt de regel af op de server.

1. Appwrite console > Functions > Create function > Node.js. Upload `src/main.js` en `package.json`.
2. Settings > Events: voeg `users.*.create` en `users.*.update.email` toe.
3. Settings > Scopes: `users.write`.
4. Deploy, en test met een wegwerpadres (bijvoorbeeld `iets@enzazaden.test`): het account moet uit Auth > Users verdwijnen.

Gedrag: een nieuw account wordt verwijderd; een bestaand account dat een bedrijfsadres kreeg wordt geblokkeerd (status uit). Bestaande accounts met zo'n adres blijven zoals ze zijn.
