# ARA 1237 · Painel de Manutenção

[English](README.md) · **Português** · [Español](README.es.md)

![ARA 1237 Painel de Manutenção demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1237 logo" width="96" align="left">

**Painel de controle amarelo para os números da manutenção: MTBF, MTTR, disponibilidade contra a meta e paradas por ativo — privado e offline.**

<br clear="left">

![Página trilíngue](assets/print.png)

## O que faz

- **Disponibilidade vs meta** por ativo a partir de MTBF/MTTR, com diferença em pontos percentuais e situação na meta / atenção / abaixo da meta.
- **Contabilidade de paradas** — falhas × MTTR por ativo e no total, mais MTBF observado das horas operadas.
- **Painel amarelo com medidor** — mostrador grande de disponibilidade, faixas de ativos e interface trilíngue (EN padrão, PT, ES).

![Gráfico gerado pelo agente](assets/grafico.svg)

## Exemplo real (demo determinística)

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

`assets[]` com `name`, `mtbfHours`, `mttrHours`, `failures`, `operatingHours`, `targetAvailabilityPct` (ou array direto).

```console
$ ./bin/ara1237 analyze exemplo/assets.json
$ ./bin/ara1237 analyze exemplo/assets.json --json
```

## Como rodar

Requer Node 22+. Zero dependências, só biblioteca padrão.

```console
$ make check
$ ./bin/ara1237 serve
```

Depois abra http://127.0.0.1:12370 — inglês por padrão, seletor EN/PT/ES, preferência salva em `localStorage`.

## API (só local)

- `GET /api/health` → `{"ok":true,"agente":"ara1237","porta":12370}`
- `GET /api/demo` → demo input + result
- `POST /api/analyze` → JSON input as above, returns `{summary, items}`

## Testes

```console
$ make check
```

Tests cover the core math/rules, the API, deterministic chart output, and
the trilingual contract: EN/PT/ES dictionaries share the exact same keys,
the selector defaults to English and persists in `localStorage`, and the
three READMEs link to each other.

## Privacidade

Tudo roda na sua máquina, só em `127.0.0.1:12370`: sem conta, sem telemetria, sem rede externa, sem CDN. Sua entrada nunca sai do computador.

## Limites honestos

Limites honestos: indicadores calculados dos números que você fornece; disponibilidade = MTBF/(MTBF+MTTR) é estimativa de regime, não certificação de segurança. Não substitui engenharia de manutenção, inspeções nem manuais do fabricante.

## Licença

MIT © 2026 allyxzs. Parte da família ARA (12xx — Trabalho, Negócios & Produção).
