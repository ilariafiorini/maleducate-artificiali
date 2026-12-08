# Presentazione · bozza intermedia

[maleducate-artificiali_bozza.pptx](maleducate-artificiali_bozza.pptx): prima bozza per *Comunicare: femminile plurale* (Rimini, 12 dicembre 2026), 23 slide con note del relatore.

Le tre animazioni (Pino, Pina e il riccio che mangia se stesso) sono incorporate nelle slide 4, 5 e 15 e **partono da sole** quando si arriva sulla slide; per passare alla slide successiva serve un clic.

## Rigenerare la bozza
Servono Node.js con `pptxgenjs`, Python 3 e `ffmpeg`.

```bash
cd presentazione/sorgenti
cp ../../animazioni/porcospino/video/*.mp4 .
mv pino_serio_cucina.mp4 pino_serio_cucina_v2.mp4; mv pina_ironica_accudimento.mp4 pina_ironica_accudimento_v2.mp4
# le copertine dei video (cover_*.png) sono fotogrammi estratti con ffmpeg dagli MP4
node build_deck.js                                   # scrive maleducate-artificiali_bozza.pptx
python3 autoplay.py maleducate-artificiali_bozza.pptx maleducate-artificiali_bozza.pptx .   # avvio automatico dei video
```
