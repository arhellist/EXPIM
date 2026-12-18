/** Недостаточно остатка для списания FIFO. */
export class InsufficientStockError extends Error {
  readonly code = 'INSUFFICIENT_STOCK';

  constructor(
    readonly productId: string,
    readonly requested: number,
    readonly available: number,
  ) {
    super(`Недостаточно остатка: нужно ${requested}, доступно ${available}`);
    this.name = 'InsufficientStockError';
  }
}