import { AuditLog } from '../models/index.js';
export async function audit(req, action, entity, entityId, details = '') {
  try { await AuditLog.create({ actor: req.user?._id, action, entity, entityId: String(entityId || ''), details, ipAddress: req.ip }); }
  catch (e) { console.error('Audit log failed:', e.message); }
}
