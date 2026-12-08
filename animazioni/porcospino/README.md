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

## In PowerPoint
Inserisci › Video › Questo dispositivo, e scegli l'MP4 (più nitido e leggero della GIF).

## Rigenerare le animazioni
Servono Python 3 con `pillow` e `numpy`, più `ffmpeg`.

```bash
pip install pillow numpy
python3 sorgenti/anim1.py /tmp/pino          # fotogrammi di Pino
python3 sorgenti/anim2.py /tmp/pina          # fotogrammi di Pina
python3 sorgenti/anim3_ricircolo.py /tmp/ricircolo   # fotogrammi del ricircolo
ffmpeg -framerate 25 -i /tmp/pino/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 pino.mp4
```

Per un singolo fotogramma: `python3 sorgenti/anim2.py /tmp/prova 8.8` (il numero è il secondo).
I font usati sono Inter (percorsi in `sorgenti/common.py`).
