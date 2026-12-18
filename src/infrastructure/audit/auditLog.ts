import type { Prisma } from '@prisma/client';

type Tx = Prisma.TransactionClient;

export type AuditWrite = {
  entityType: string;
  entityId: string;
  action: string;
  payload?: Prisma.InputJsonValue;
};

/** Запись в append-only audit_log внутри транзакции. */
export async function writeAuditLog(tx: Tx, entry: AuditWrite): Promise<void> {
  await tx.auditLog.create({
    data: {
      entityType: entry.entityType,
      entityId: entry.entityId,
      action: entry.action,
      payload: entry.payload ?? undefined,
    },
  });
}