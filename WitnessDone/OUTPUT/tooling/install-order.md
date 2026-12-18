# Install order

1. `docker compose up -d db`
2. `npm ci`
3. `npx prisma migrate deploy`
4. `npm run seed`
5. `npm run lint` && `npm run typecheck` && `npm test`