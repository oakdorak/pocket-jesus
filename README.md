# Pocket Jesus (MVP)

Demo web/tablet en español para compartir por WhatsApp.

## Qué incluye
- Pocket Jesus (nuevo compañero "Luz"): calendario de Adviento (24 días), lecturas RV1909 (dominio público) en lenguaje sencillo, juegos suaves (memorama, colorear, respiración), retos en familia, y **Biblia completa RV1909** (66 libros) con búsqueda/lector.
- Pocket Satan (18+, perfil separado, gate de edad): cartas de reflexión individualista, retos de sombra, oráculo y biblioteca de lecturas de **dominio público** (Blake, Milton, Lévi, + notas originales). Sin texto de LaVey en el producto.
- Precio mostrado: $200 MXN/mes (checkout pendiente: Mercado Pago/Stripe).

## Correr local
```bash
cd ~/.agents/pocket-jesus
python3 -m http.server 8765
# abrir http://localhost:8765
```

## Referencias en Beta (oscar@100.104.104.2)
- `~/pocket-jesus/reference/spaRV1909_usfm.zip` + `spaRV1909/` (Reina-Valera 1909, dominio público, eBible.org)
- `~/pocket-jesus/reference/advent_verses.json` (24 pasajes seleccionados)
- `~/pocket-jesus/reference/La_Biblia_Satanica.pdf` (copia local de referencia, provista por el usuario; copyright Anton LaVey, NO redistribuir) + `La_Biblia_Satanica.txt` extraído

## Notas legales
- RV1909 es dominio público. No usar RVR1960/NVI/LBLA sin licencia.
- La Biblia Satánica (LaVey) es copyright: usar solo como referencia privada, no incrustar en producto/OSS.
- Pocket Jesus es experiencia de reflexión; no sustituye consejo pastoral/médico/psicológico.
