# Publiceren op GitHub en Upwork

## Eerst het project lokaal controleren

1. Download en pak het ZIP-bestand uit.
2. Lees `README.md`, `docs/deployment-guide.md` en `docs/security-controls.md`.
3. Run PowerShell 7 met `pwsh ./scripts/Preview-ReferencePolicies.ps1`. Dit is een offline preview zonder tenant-wijzigingen.
4. Installeer Pester en run `Invoke-Pester ./tests`. Maak pas daarna echte screenshots van geslaagde tests.
5. Schrijf in je portfolio dat het een **onafhankelijke reference implementation** is, niet een klantdeployment.

## GitHub

1. Ga naar https://github.com/new in je eigen GitHub-account.
2. Maak een nieuwe publieke repository `enterprise-intune-zero-trust` (laat de repository leeg, zonder gegenereerde README).
3. Publiceer vanuit de uitgepakte projectmap via Git:

```bash
git init
git add .
git commit -m "Initial Intune Zero Trust reference implementation"
git branch -M main
git remote add origin https://github.com/<GITHUB-USERNAME>/enterprise-intune-zero-trust.git
git push -u origin main
```

4. Controleer of `README.md` wordt getoond. Bekijk `Actions` om te zien of de CI-tests slagen.
5. Upload geen werkelijke tenantgegevens, toegangstokens of interne bedrijfsinformatie. Gebruik nooit het e-mailadres van een klant voor testdata.

## Upwork

1. Ga naar je Upwork-profiel en kies `Portfolio` > `+`.
2. Kopieer titel, rol, beschrijving en tags uit `upwork-portfolio.md`.
3. Voeg afbeeldingen van **je eigen** tests toe en een link naar de openbare GitHub-repository zodra deze werkt.
4. Geef aan dat het een demonstratie/reference-project betreft.
5. Controleer of de GitHub-repository en alle gekoppelde pagina's geen contactgegevens bevatten die klanten buiten Upwork kunnen gebruiken voordat er een contract is.

## Betekenis van je zakelijke e-mailadres

Je bedrijfsmail is prima om je accounts te beheren, maar geeft ChatGPT geen automatische machtiging om in te loggen, je profielen aan te passen of opdrachten te publiceren. Deel nooit wachtwoorden of 2FA-codes.
