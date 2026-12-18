# Security checklist pre-release

- [ ] INTERNAL_API_TOKEN в .env, не в git
- [ ] SKIP_API_AUTH только в dev документирован
- [ ] Нет реальных ключей Ozon/WB
- [ ] Zod на всех POST bodies
- [ ] SQL только через Prisma