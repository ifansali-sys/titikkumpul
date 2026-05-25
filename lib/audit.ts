import { prisma } from '@/lib/prisma'

export interface AuditCtx {
  userId?: string
  userName?: string
}

export async function logAudit(
  aksi: string,
  entitas: string,
  entitasId?: string,
  ctx?: AuditCtx,
  data?: Record<string, unknown>,
) {
  try {
    await prisma.auditLog.create({
      data: {
        aksi,
        entitas,
        entitasId,
        olehUserId: ctx?.userId,
        olehNama:   ctx?.userName,
        data:       data ? JSON.stringify(data) : undefined,
      },
    })
  } catch {
    // audit failures must never break the main flow
  }
}
