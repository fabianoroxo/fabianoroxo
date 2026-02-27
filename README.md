# Tipster Virtual Pro

Aplicação web com layout escuro para análise de partidas com:
- Rastreamento web em múltiplas fontes (AiScore, SofaScore, Flashscore, WhoScored e FootyStats).
- Modelo estatístico em camadas (Poisson -> matriz de placares -> mercados derivados).
- Regras de coerência matemática para mercados de gols.
- Top 3 palpites ranqueados com selo 80%+ somente quando validado.
- Histórico salvo em `data/analyses.json` com campo GREEN/RED e dashboard de performance.

## Rodando

```bash
npm start
```

Acesse `http://localhost:3000`.

## Testes

```bash
npm test
```
