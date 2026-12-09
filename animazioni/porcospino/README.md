# Pino e Pina, i ricci dei token

Due animazioni brevi (16:9, 1280×720) per la presentazione *Maleducate artificiali*.
Il riccio è una metafora dello spazio dei token: ogni aculeo è una parola, la vicinanza tra aculei è vicinanza di significato.

| | Pino (serio) | Pina (ironica) |
|---|---|---|
| Video | [video/pino_serio_cucina.mp4](video/pino_serio_cucina.mp4) | [video/pina_ironica_accudimento.mp4](video/pina_ironica_accudimento.mp4) |
| GIF | [gif/pino_serio_cucina.gif](gif/pino_serio_cucina.gif) | [gif/pina_ironica_accudimento.gif](gif/pina_ironica_accudimento.gif) |
| Fotogrammi chiave | [fotogrammi/pino.png](fotogrammi/pino.png) | [fotogrammi/pina.png](fotogrammi/pina.png) |

## Pino (17 s)
Ogni token del prompt («Idee per la cena sane, leggere, digeribili, senza gonfiore») fa la pelle d'oca al riccio: l'onda riorienta gli aculei verso il punto di massima probabilità, che scivola dalla testa allo stomaco alla pancia. La risposta prende, parola per parola, l'aculeo più vicino.

## Pina (19 s)
Dati scarsi e stereotipati fanno allargare la bolla rosa dell'«istintività femminile», dove gli aculei si diradano e si irrobustiscono. Il prompt sul diritto all'autodeterminazione delle donne nel lavoro atterra vicino al cervello, poi scivola nel pozzo di probabilità dell'«istinto di accudimento». Il modello non è stravolto: una direzione è solo diventata più probabile. Le probabilità del grafico sono illustrative, non misurate.

## Il riccio che mangia se stesso (18 s)
Animazione sul ricircolo dei dati sintetici (Shumailov et al. 2024, *Nature*): ogni generazione impara dal testo della precedente, la distribuzione si stringe e le voci rare nelle code (dialetti, they, neopronomi, voci queer, lingue minori) spariscono per prime. Illustrativa, non riproduce i dati dell'esperimento.
Video: [video/ricircolo_collasso.mp4](video/ricircolo_collasso.mp4) · Fotogrammi chiave: [fotogrammi/ricircolo.png](fotogrammi/ricircolo.png)

## Gli aculei come probabilità (21–31 s ciascuna)
Tre animazioni con lo stesso Pino (stessa figura, colori e punto di vista), dove conta la **lunghezza degli aculei**: più un aculeo è lungo, più quella parola è probabile. Le zone del manto sono sempre le stesse (lui, lei, they, xe, dialetti, gay, insulto, «contro natura») e la striscia in basso mostra le probabilità. Tutte illustrative: lunghezze e valori non sono misurati su un modello reale.

| | Video | Fotogrammi chiave |
|---|---|---|
| Le fasi dell'addestramento (31 s): Pino nudo, pretraining, feedback umano | [video/pino_fasi_addestramento.mp4](video/pino_fasi_addestramento.mp4) | [fotogrammi/pino_fasi_addestramento.png](fotogrammi/pino_fasi_addestramento.png) |
| Tagliare le parole (21 s): la blocklist taglia, i vicini compensano | [video/pino_censura_termini.mp4](video/pino_censura_termini.mp4) | [fotogrammi/pino_censura_termini.png](fotogrammi/pino_censura_termini.png) |
| Pino impara da Pino (21 s): dati generati, i corti cadono, gli errori si sommano | [video/pino_ricircolo.mp4](video/pino_ricircolo.mp4) | [fotogrammi/pino_ricircolo.png](fotogrammi/pino_ricircolo.png) |

Il modello comune (zone, pesi, disegno degli aculei e della striscia) è in `sorgenti/aculei.py`; i pesi dopo il pretraining sono in `ZONES`, quelli dopo il feedback umano in `W_RLHF`.

## Le maestre e il computer (illustrazioni)
Disegni giocosi per l'introduzione e la parte «Come si educa» (slide 2 e 11–13): il computer prima e dopo gli LLM; le quattro maestre (la bibliotecaria, la maestra dei libri, la maestra del buon consiglio, la maestra del pennarello rosso), con le versioni grigie delle prime tre per «quello che manca»; la maestra zero con la carriola; le due maestre con il «maestro?» che manca. In [illustrazioni/](illustrazioni/), rigenerabili con `python3 sorgenti/maestre.py illustrazioni`. Pino a riposo, senza simboli, per la slide «Ecco Pino!»: `python3 sorgenti/ecco_pino.py illustrazioni`.

## In PowerPoint
Inserisci › Video › Questo dispositivo, e scegli l'MP4 (più nitido e leggero della GIF).

## Rigenerare le animazioni
Servono Python 3 con `pillow` e `numpy`, più `ffmpeg`.

```bash
pip install pillow numpy
python3 sorgenti/anim1.py /tmp/pino          # fotogrammi di Pino
python3 sorgenti/anim2.py /tmp/pina          # fotogrammi di Pina
python3 sorgenti/anim3_ricircolo.py /tmp/ricircolo   # fotogrammi del ricircolo
python3 sorgenti/anim4_fasi.py /tmp/fasi              # Pino: nudo, pretraining, feedback umano
python3 sorgenti/anim5_censura.py /tmp/censura        # Pino: blocklist
python3 sorgenti/anim6_ricircolo_pino.py /tmp/ricpino # Pino impara da Pino
python3 sorgenti/anim7_maestre_schwa.py /tmp/schwa    # chiusura: tabellone a palette maestrɜ / maestre e maestri (font Carlito)
ffmpeg -framerate 25 -i /tmp/pino/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 pino.mp4
```

Per un singolo fotogramma: `python3 sorgenti/anim2.py /tmp/prova 8.8` (il numero è il secondo).
I font usati sono Inter (percorsi in `sorgenti/common.py`).
