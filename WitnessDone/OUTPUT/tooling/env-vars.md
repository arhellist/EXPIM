# Environment variables

| Variable | local | ci | staging | prod |
|----------|-------|-----|---------|------|
| DATABASE_URL | docker compose | test db | — | — |
| INTERNAL_API_TOKEN | optional | secret | secret | secret |
| SKIP_API_AUTH | true in dev | false | false | false |
| NODE_ENV | development | test | production | production |