# Presentazione · bozza intermedia

[maleducate-artificiali_bozza.pptx](maleducate-artificiali_bozza.pptx): bozza v10 per *Comunicare: femminile plurale* (Rimini, 12 dicembre 2026), 36 slide con note per chi parla, in un flusso narrativo:

1. **Apertura** (1–3): lo stesso computer, ma ora «ci capisce»; ha imparato leggendo quello che abbiamo scritto.
2. **Come impara un LLM** (4–10): i token, «Ecco Pino!», Pino e Pina, il grafico delle probabilità (senza numeri), e la tesi «non sono macchine cattive, sono educate male».
3. **Come si educa** (11–14): le quattro maestre, la maestra zero con la carriola e il pennarello rosso, il gioco «Vi siete accortɜ che ho detto maestre e non maestro?».
4. **E se interveniamo sui dati?** (15–23): la catena dei cinque anelli (1 La raccolta comoda, 2 Le parole tolte, 3 Le parole sbriciolate, 4 I lavori in corso, 5 Non si butta via niente).
5. **Gli esiti del filtraggio forzato** (24–27): pronomi sbagliati, stereotipi non detti ma usati, ambiguità.
6. **Perché oggi non si corregge** (28–30), **Le potenzialità** (31–33), **Chiusura e fonti** (34–36: non solo profitto, servono le istituzioni; grazie; fonti).

Le illustrazioni vengono da `animazioni/porcospino/sorgenti/maestre.py` ed `ecco_pino.py`. Le sette animazioni sono nelle slide 6, 7, 8, 19, 22, 23 e 35 (maestrɜ e «maestre e maestri» che si alternano su un tabellone a palette, in loop) e **partono da sole** quando si arriva sulla slide; per passare alla slide successiva serve un clic.

## Rigenerare la bozza
Servono Node.js con `pptxgenjs`, Python 3 e `ffmpeg`.

```bash
cd presentazione/sorgenti
cp ../../animazioni/porcospino/video/*.mp4 .
python3 ../../animazioni/porcospino/sorgenti/maestre.py .   # illustrazioni
python3 ../../animazioni/porcospino/sorgenti/ecco_pino.py .  # Pino a riposo
mv pino_serio_cucina.mp4 pino_serio_cucina_v2.mp4; mv pina_ironica_accudimento.mp4 pina_ironica_accudimento_v2.mp4
# le copertine dei video (cover_*.png) sono fotogrammi estratti con ffmpeg dagli MP4
NODE_PATH=<cartella node_modules con pptxgenjs> node build_deck.js                                   # scrive maleducate-artificiali_bozza.pptx
python3 autoplay.py maleducate-artificiali_bozza.pptx maleducate-artificiali_bozza.pptx .   # avvio automatico dei video
```
