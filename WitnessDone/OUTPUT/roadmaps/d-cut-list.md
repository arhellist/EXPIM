# D-cut list

> Сгенерировано Witness Done v1.37.0

| Candidate | Цель | slice | surfaces | entity | est | budget |
|-----------|------|-------|----------|--------|-----|--------|
| D01 | Next+Docker+скaffold | S1 | tooling | — | 5 | OK |
| D02 | Prisma schema+migrate+seed | S1 | db | all | 6 | OK |
| D03 | Domain FIFO+finance+tests | S2 | domain | fifo,ft | 5 | OK |
| D04 | Purchases API | S3 | api | purchase | 4 | OK |
| D05 | Sales API+FIFO wire | S4 | api | sale | 4 | OK |
| D06 | Dashboard+reports API | S5 | api | ft | 5 | OK |
| D07 | UI shell+design system | S8 | ui | — | 5 | OK |
| D08 | Pages purchases/sales/inventory | S3,S4,S6 | ui | — | 6 | OVER→D08a,D08b |
| D08a | UI purchases+sales | S3,S4 | ui | — | 4 | OK |
| D08b | UI inventory | S6 | ui | — | 3 | OK |
| D09 | Dashboard+reports UI | S5 | ui | — | 5 | OK |
| D10 | Integrations mock+API+UI | S7 | api,ui | sync | 6 | OVER→D10a,D10b |
| D10a | Integrations API | S7 | api | sync | 4 | OK |
| D10b | Integrations UI | S7 | ui | — | 3 | OK |
| D11 | SQL report+README+auth middleware | S5 | tooling | — | 4 | OK |