# ARA 1237 · Panel de Mantenimiento

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![ARA 1237 Panel de Mantenimiento demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1237 logo" width="96" align="left">

**Panel de control amarillo para los números de mantenimiento: MTBF, MTTR, disponibilidad frente a la meta y paradas por activo — privado y sin conexión.**

<br clear="left">

![Página trilingüe](assets/print.png)

## Qué hace

- **Disponibilidad vs meta** por activo desde MTBF/MTTR, con diferencia en puntos porcentuales y estado en meta / vigilar / bajo la meta.
- **Contabilidad de paradas** — fallas × MTTR por activo y en total, más MTBF observado de las horas operadas.
- **Panel amarillo con medidor** — dial grande de disponibilidad, franjas de activos e interfaz trilingüe (EN por defecto, PT, ES).

![Gráfico generado por el agente](assets/grafico.svg)

## Ejemplo real (demo determinista)

```console
$ ./bin/ara1237 demo
ARA 1237 · Maintenance Panel — demo (fictional assets, 2026-12-17)
Assets: 6 · Avg availability: 98.25% · Total downtime: 172h · Below target: 1 · Watch: 1
  Crane C-05   availability 95.24%  MTBF 240h  MTTR 12h  downtime 72h  gap -2.76pp  below-target
  Oven O-03    availability 97.09%  MTBF 300h  MTTR 9h  downtime 45h  gap -1.41pp  watch
  Press P-01   availability 99.17%  MTBF 720h  MTTR 6h  downtime 18h  gap +0.17pp  on-target
  Lathe L-02   availability 99.17%  MTBF 480h  MTTR 4h  downtime 16h  gap +0.17pp  on-target
  Pump B-04    availability 99.67%  MTBF 900h  MTTR 3h  downtime 6h  gap +0.17pp  on-target
  Mixer M-06   availability 99.17%  MTBF 600h  MTTR 5h  downtime 15h  gap +0.17pp  on-target
```

## Entrada

`assets[]` con `name`, `mtbfHours`, `mttrHours`, `failures`, `operatingHours`, `targetAvailabilityPct` (o un array directo).

```console
$ ./bin/ara1237 analyze exemplo/assets.json
$ ./bin/ara1237 analyze exemplo/assets.json --json
```

## Cómo ejecutarlo

Requiere Node 22+. Cero dependencias, solo biblioteca estándar.

```console
$ make check
$ ./bin/ara1237 serve
```

Luego abre http://127.0.0.1:12370 — inglés por defecto, selector EN/PT/ES, preferencia guardada en `localStorage`.

## API (solo local)

- `GET /api/health` → `{"ok":true,"agente":"ara1237","porta":12370}`
- `GET /api/demo` → demo input + result
- `POST /api/analyze` → JSON input as above, returns `{summary, items}`

## Pruebas

```console
$ make check
```

Tests cover the core math/rules, the API, deterministic chart output, and
the trilingual contract: EN/PT/ES dictionaries share the exact same keys,
the selector defaults to English and persists in `localStorage`, and the
three READMEs link to each other.

## Privacidad

Todo corre en tu máquina, solo en `127.0.0.1:12370`: sin cuenta, sin telemetría, sin red externa, sin CDN. Tu entrada nunca sale del ordenador.

## Límites honestos

Límites honestos: indicadores calculados desde los números que aportas; disponibilidad = MTBF/(MTBF+MTTR) es una estimación de régimen, no una certificación de seguridad. No sustituye la ingeniería de mantenimiento, las inspecciones ni los manuales del fabricante.

## Licencia

MIT © 2026 allyxzs. Parte de la familia ARA (12xx — Trabajo, Negocios & Producción).
