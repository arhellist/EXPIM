/**
 * Демо-каталог seed: правдоподобные SKU и артикулы МП.
 * Количества и суммы операций — как в TECH_SPEC §12 / about.txt (оракулы не меняются).
 */
export const SEED_CATALOG = {
  products: {
    thermos: {
      sku: 'EXP-THM-500-BLK',
      name: 'Термокружка стальная 500 мл, чёрная',
      unit: 'шт',
    },
    spatulas: {
      sku: 'EXP-KIT-SPT-5PC',
      name: 'Набор кухонных лопаток силиконовых, 5 предм.',
      unit: 'компл',
    },
    usbcCable: {
      sku: 'EXP-CBL-USBC-2M',
      name: 'Кабель USB Type-C, 2 м, нейлон',
      unit: 'шт',
    },
    organizer: {
      sku: 'EXP-ORG-BOX-6',
      name: 'Органайзер для белья складной, 6 ячеек',
      unit: 'шт',
    },
    yogaMat: {
      sku: 'EXP-YGM-MAT-6MM',
      name: 'Коврик для йоги TPE 6 мм, синий',
      unit: 'шт',
    },
  },
  marketplaceIds: {
    ozonThermos: '1847291045',
    wbThermos: '22847192',
    ozonSpatulas: '1847291088',
  },
  documents: {
    receiptThermos1: 'ПТ-000045/01.12.2025',
    receiptThermos2: 'ПТ-000051/03.12.2025',
    receiptSpatulas: 'ПТ-000058/04.12.2025',
  },
  saleRefs: {
    ozonThermos: 'OZ-ORD-48291005-251205',
    wbThermos: 'WB-ORD-91827364-251206',
    ozonSpatulas: 'OZ-ORD-48295512-251207',
  },
} as const;