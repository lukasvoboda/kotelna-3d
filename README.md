# Kotelna ve 3D

Otáčecí 3D model domácí kotelny s čísly dílů, skutečnými fotkami a 8 postupy krok za krokem: který ventil nebo páčku otočit a kdy.

Živě: https://lukasvoboda.github.io/kotelna-3d/

> **Dokud postup neprojdete s dědou, nic podle něj neotáčejte.** Červeně označené části jsou odhady z fotek, zeleně je to, co řekl děda.

## Jak to spustit

Dvojklik na soubor nestačí, model potřebuje jednoduchý webový server:

```
python3 -m http.server 8000
```

Potom otevřete http://localhost:8000.

## Jak to upravovat

- `mapa.js`: díly (`PRVKY`) a postupy (`POSTUPY`)
- `scena.js`: tvary, `ui.js`: kamera, popisky a postupy, `pejsci.js`: psi (jejich spočítaný povrch je v `pejsci-tvary.js`, po úpravě tvaru se musí vytvořit znovu)
- `index.html`: úvodní obrazovka a věty „Víte, že“ (`VITE`)
- `img/`: fotky dílů pojmenované podle čísel
- `lib/`: knihovna three.js (licence MIT, viz `lib/LICENSE`)
- `pisma/`: písmo Barlow (licence OFL, viz `pisma/LICENSE`)

Čísla dílů neměňte, odkazují na ně postupy i popisy. Rozměry v modelu jsou odhad z fotek.
