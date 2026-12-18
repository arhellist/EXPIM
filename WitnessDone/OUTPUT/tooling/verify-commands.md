# Verify commands

```bash
docker compose up -d db
npm ci
npx prisma migrate deploy
npm run seed
npm run lint
npm run test
npm run build
```