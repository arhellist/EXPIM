# Threat model (STRIDE-lite)

> Сгенерировано Witness Done v1.37.0

| Актив | Угроза | Риск | Митигация |
|-------|--------|------|-----------|
| API без auth | Spoofing | Средний при expose | X-Internal-Token, не публиковать в интернет |
| Закупочные цены в БД | Info disclosure | Низкий internal | HTTPS локально; БД не публична |
| Mock JSON | Tampering | Низкий | Только filesystem read |
| Logs | Leak token | Средний | Не логировать заголовки auth |