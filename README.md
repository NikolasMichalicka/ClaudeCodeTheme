# ClaudeCodeTheme

Dve úpravy (mody) pre Claude Code a jeho desktopovú appku:

- **rainy-christmas**: vianočná izba za konverzáciou. Za oknom sneží a preletí Santa so sobmi, svieti
  stromček s darčekmi, v krbe horí oheň, na stene visí Santa a Clawd píše na notebooku v mikulášskej
  čiapke. Funguje v svetlom aj tmavom režime. Clawd píše, len keď Claude pracuje; keď čaká na teba,
  pozerá na teba, a keď sa nič nedeje, drieme. Keď session limit prekročí 70, 80, 90 a 100 %, nad
  hlavou mu naskočia výkričníky (žltý, oranžový, dva a tri červené).
- **usage-limits**: lišta nad promptom, ktorá ukazuje, koľko máš minuté zo session (5-hodinového)
  a týždenného limitu a kedy sa obnovia. Aktualizuje sa raz za minútu a samotná kontrola limit nemíňa.

![Vianočná izba v tmavom režime](docs/tmava.png)

![Vianočná izba vo svetlom režime](docs/svetla.png)

## Inštalácia na novom PC

Potrebuješ Claude Code (aj desktopová appka ho má v sebe). V termináli spusti:

```powershell
claude plugin marketplace add NikolasMichalicka/ClaudeCodeTheme
```

```powershell
claude plugin install rainy-christmas@claude-code-theme
```

```powershell
claude plugin install usage-limits@claude-code-theme
```

Potom reštartuj Claude appku (alebo otvor novú session). Ak máš zapnutú pôvodnú tému `rainy-window`,
vypni ju, aby sa témy nebili:

```powershell
claude plugin disable rainy-window@claude-code-themes
```

Ak príkaz `claude` v termináli nefunguje, rovnaké príkazy sa dajú napísať priamo do Claude Code ako
`/plugin marketplace add NikolasMichalicka/ClaudeCodeTheme` a `/plugin install …`.

## Aktualizácia

Keď sa v repe niečo zmení, na každom PC spusti:

```powershell
claude plugin marketplace update claude-code-theme
```

```powershell
claude plugin update rainy-christmas@claude-code-theme
```

```powershell
claude plugin update usage-limits@claude-code-theme
```

a reštartuj appku.

## Príkazy v Claude

| Príkaz | Čo robí |
| --- | --- |
| `/rainy-christmas off` | vypne vianočnú tému (aj v ďalších sessions) |
| `/rainy-christmas on` | zapne ju späť |
| `/limity off` | skryje lištu s limitmi a zastaví kontrolu |
| `/limity on` | lištu zase zobrazí |

## Štruktúra repa

```
.claude-plugin/marketplace.json   zoznam modov, ktoré si Claude z repa vie nainštalovať
plugins/rainy-christmas/          vianočná téma (scéna je v hooks/scene.ts)
plugins/usage-limits/             lišta s limitmi
```

Pri zmene modu zvýš `version` v jeho `.claude-plugin/plugin.json` aj v `marketplace.json`,
inak `claude plugin update` zmenu nestiahne.

## Licencia

Vianočná téma vychádza z témy [rainy-window](https://github.com/ishuagrawal/claude-code-themes) od
Ishu Agrawal (MIT, pozri `plugins/rainy-christmas/LICENSE`). Lišta s limitmi je pod licenciou MIT
(`plugins/usage-limits/LICENSE`).
