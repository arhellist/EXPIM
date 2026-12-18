# NFR

> Сгенерировано Witness Done v1.37.0

| ID | Требование | Цель | Проверка | Владелец |
|----|------------|------|----------|----------|
| NFR1 | Dashboard latency | p95 < 2s на seed local | time curl/browser devtools; evidence в D05 | backend |
| NFR2 | Объём данных | до 100k строк FT | расчёт в README | DBA |
| NFR3 | Доступность | best effort dev | manual | ops |
| NFR4 | TS strict | 0 ошибок tsc | npm run build | fe |
| NFR5 | Тесты домена | npm test green | CI/local | qa |