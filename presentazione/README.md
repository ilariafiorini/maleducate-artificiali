# Presentazione · bozza intermedia

[maleducate-artificiali_bozza.pptx](maleducate-artificiali_bozza.pptx): prima bozza per *Comunicare: femminile plurale* (Rimini, 12 dicembre 2026), 28 slide con note del relatore.

Le slide 4 e 5 sono «Le due maestre» e il gioco del bias «Perché ho detto maestre?», con illustrazioni giocose (sorgente: `animazioni/porcospino/sorgenti/maestre.py`, immagini in `animazioni/porcospino/illustrazioni/`).

Le sei animazioni sono incorporate nelle slide 6 (come crescono gli aculei di Pino), 7 (Pino), 8 (Pina), 14 (la blocklist), 19 (Pino impara da Pino) e 20 (il riccio che mangia se stesso) e **partono da sole** quando si arriva sulla slide; per passare alla slide successiva serve un clic.

## Rigenerare la bozza
Servono Node.js con `pptxgenjs`, Python 3 e `ffmpeg`.

```bash
cd presentazione/sorgenti
cp ../../animazioni/porcospino/video/*.mp4 ../../animazioni/porcospino/illustrazioni/*.png .
mv pino_serio_cucina.mp4 pino_serio_cucina_v2.mp4; mv pina_ironica_accudimento.mp4 pina_ironica_accudimento_v2.mp4
# le copertine dei video (cover_*.png) sono fotogrammi estratti con ffmpeg dagli MP4
NODE_PATH=<cartella node_modules con pptxgenjs> node build_deck.js                                   # scrive maleducate-artificiali_bozza.pptx
python3 autoplay.py maleducate-artificiali_bozza.pptx maleducate-artificiali_bozza.pptx .   # avvio automatico dei video
```
