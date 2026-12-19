import { Prisma, type PrismaClient } from '@prisma/client';

const money = (n: number) => new Prisma.Decimal(n.toFixed(2));

/** Детерминированный хеш для воспроизводимого seed. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const ADJECTIVES = [
  'Беспроводные',
  'Складные',
  'Детские',
  'Профессиональные',
  'Компактные',
  'Утеплённые',
  'Антибактериальные',
  'Эргономичные',
  'Многоразовые',
  'Набор',
];

const NOUNS = [
  'наушники',
  'чехол для ноутбука',
  'термос',
  'футболка',
  'полотенце',
  'контейнер для еды',
  'лампа настольная',
  'подушка декоративная',
  'сумка шоппер',
  'насадка для швабры',
  'коврик для мыши',
  'плед флисовый',
  'бутылка для воды',
  'органайзер настольный',
  'перчатки хозяйственные',
];

const COLORS = ['чёрный', 'белый', 'серый', 'синий', 'зелёный', 'бежевый', 'графит', 'бордовый'];

/** +245 SKU и закупочные партии (вне сценария §12, оракулы декабря не трогаем). */
export async function seedBulkCatalog(prisma: PrismaClient, targetTotal: number): Promise<void> {
  const existing = await prisma.product.count();
  const toCreate = Math.max(0, targetTotal - existing);
  if (toCreate === 0) return;

  const rows: Prisma.ProductCreateManyInput[] = [];
  for (let i = 0; i < toCreate; i++) {
    const sku = `EXP-STD-${String(i + 1).padStart(5, '0')}`;
    const adj = ADJECTIVES[i % ADJECTIVES.length];
    const noun = NOUNS[Math.floor(i / ADJECTIVES.length) % NOUNS.length];
    const color = COLORS[hash(sku) % COLORS.length];
    const name = `${adj} ${noun}, ${color}`;
    rows.push({
      sku,
      name,
      unit: i % 4 === 0 ? 'компл' : i % 7 === 0 ? 'пара' : 'шт',
      status: 'ACTIVE',
    });
  }
  await prisma.product.createMany({ data: rows });

  const bulk = await prisma.product.findMany({
    where: { sku: { startsWith: 'EXP-STD-' } },
    orderBy: { sku: 'asc' },
  });

  if (process.env.EXPIM_SEED_FAST === '1') {
    await seedBulkInventoryFast(prisma, bulk);
    return;
  }

  let docSeq = 2000;
  for (const p of bulk) {
    const h = hash(p.sku);
    const offsetDays = h % 150;
    const receivedAt = new Date('2025-08-01T00:00:00+03:00');
    receivedAt.setDate(receivedAt.getDate() + offsetDays);
    const dd = String(receivedAt.getDate()).padStart(2, '0');
    const mm = String(receivedAt.getMonth() + 1).padStart(2, '0');
    const yyyy = receivedAt.getFullYear();
    // Демо-остатки: у каждого EXP-STD есть ненулевой остаток (не трогаем сценарий §12).
    const qty = 3 + (h % 12);
    const unitCost = 95 + (h % 180);
    const receipt = await prisma.purchaseReceipt.create({
      data: {
        receivedAt,
        documentNumber: `ПТ-${docSeq++}/${dd}.${mm}.${yyyy}`,
      },
    });
    const item = await prisma.purchaseItem.create({
      data: {
        receiptId: receipt.id,
        productId: p.id,
        quantity: qty,
        unitCost: money(unitCost),
      },
    });
    await prisma.inventoryLot.create({
      data: {
        productId: p.id,
        purchaseItemId: item.id,
        quantityInitial: qty,
        quantityRemaining: qty,
        unitCost: money(unitCost),
        receivedAt,
      },
    });
  }
}

/** Один документ поступления, вложенные позиции+лоты — для CI без сотен отдельных INSERT. */
async function seedBulkInventoryFast(
  prisma: PrismaClient,
  bulk: { id: string; sku: string }[],
): Promise<void> {
  if (bulk.length === 0) return;
  const receivedAt = new Date('2025-09-15T00:00:00+03:00');
  const CHUNK = 50;
  for (let offset = 0; offset < bulk.length; offset += CHUNK) {
    const slice = bulk.slice(offset, offset + CHUNK);
    await prisma.purchaseReceipt.create({
      data: {
        receivedAt,
        documentNumber: `ПТ-BULK-FAST-${String(Math.floor(offset / CHUNK) + 1).padStart(3, '0')}`,
        items: {
          create: slice.map((p) => {
            const h = hash(p.sku);
            const qty = 3 + (h % 12);
            const unitCost = money(95 + (h % 180));
            return {
              productId: p.id,
              quantity: qty,
              unitCost,
              lot: {
                create: {
                  productId: p.id,
                  quantityInitial: qty,
                  quantityRemaining: qty,
                  unitCost,
                  receivedAt,
                },
              },
            };
          }),
        },
      },
    });
  }
}

export const SEED_TARGET_PRODUCT_COUNT = 250;