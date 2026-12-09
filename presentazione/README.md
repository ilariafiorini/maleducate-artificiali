# Presentazione · bozza intermedia

[maleducate-artificiali_bozza.pptx](maleducate-artificiali_bozza.pptx): bozza v5 per *Comunicare: femminile plurale* (Rimini, 12 dicembre 2026), 32 slide con note del relatore, riorganizzate in un flusso narrativo:

1. **Apertura** (1–3): lo stesso computer, ma ora «ci capisce»; ha imparato leggendo quello che abbiamo scritto.
2. **Come impara un LLM** (4–9): i token, Pino e Pina, il grafico delle probabilità, e la tesi «non sono macchine cattive, sono educate male».
3. **Come si educa** (10–13): le quattro maestre, la maestra zero con la carriola e il pennarello rosso, il gioco «perché ho detto maestre?».
4. **E se interveniamo sui dati?** (14–24): la catena dei sei anelli.
5. **Perché oggi non si corregge** (25–27), **Le potenzialità** (28–30), **Chiusura e fonti** (31–32).

Le illustrazioni vengono da `animazioni/porcospino/sorgenti/maestre.py`. Le sei animazioni sono nelle slide 5, 6, 7, 18, 23 e 24 e **partono da sole** quando si arriva sulla slide; per passare alla slide successiva serve un clic.

## Rigenerare la bozza
Servono Node.js con `pptxgenjs`, Python 3 e `ffmpeg`.

```bash
cd presentazione/sorgenti
cp ../../animazioni/porcospino/video/*.mp4 .
python3 ../../animazioni/porcospino/sorgenti/maestre.py .   # illustrazioni
mv pino_serio_cucina.mp4 pino_serio_cucina_v2.mp4; mv pina_ironica_accudimento.mp4 pina_ironica_accudimento_v2.mp4
# le copertine dei video (cover_*.png) sono fotogrammi estratti con ffmpeg dagli MP4
NODE_PATH=<cartella node_modules con pptxgenjs> node build_deck.js                                   # scrive maleducate-artificiali_bozza.pptx
python3 autoplay.py maleducate-artificiali_bozza.pptx maleducate-artificiali_bozza.pptx .   # avvio automatico dei video
```
