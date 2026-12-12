# Presentazione · bozza intermedia

[maleducate-artificiali_bozza.pptx](maleducate-artificiali_bozza.pptx): bozza v15 per *Comunicare: femminile plurale* (Rimini, 12 dicembre 2026), 21 slide con note per chi parla, in un flusso narrativo:

1. **Apertura** (1–3): lo stesso computer, ma ora «ci capisce»; ha imparato leggendo quello che abbiamo scritto.
2. **Come impara un LLM** (4–8): «Ecco Pino!», Pino e Pina (con la digressione a voce sulla geometria dei significati), e la tesi «non sono macchine cattive, sono educate male».
3. **Come si educa** (9–11): le quattro maestre, la maestra zero con la carriola e il pennarello rosso.
4. **E se interveniamo sui dati?** (12–16): 1 La raccolta comoda, 2 Le parole tolte, 3 I lavori in corso, e un esito: gli stereotipi non detti ma usati.
5. **Le potenzialità** (17–18), **Chiusura e fonti** (19–21: non solo profitto, servono le istituzioni, con l'AI Act a voce; grazie e svelamento del gioco «maestre»; fonti).

Le illustrazioni vengono da `animazioni/porcospino/sorgenti/maestre.py` ed `ecco_pino.py`. Le quattro animazioni sono nelle slide 5, 6, 7 e 20 (maestrɜ e «maestre e maestri» che si alternano su un tabellone a palette, in loop) e **partono da sole** quando si arriva sulla slide; per passare alla slide successiva serve un clic.

Dalla v15 i video incorporati restano fermi sull'ultimo fotogramma per qualche minuto (le maestre ripetono il ciclo per 8 minuti) e sotto ogni video c'è l'immagine dell'ultimo fotogramma: con LibreOffice su Windows, a fine video il riquadro diventava nero. Lo script è `sorgenti/video_fermi_windows.py`, da lanciare sul pptx prodotto da `build_deck.js`.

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
