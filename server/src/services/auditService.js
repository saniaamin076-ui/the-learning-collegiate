const AuditLog = require('../models/AuditLog');

async function recordAudit({ req, actor, action, targetType, targetId = '', details = {} }) {
  try {
    const actorObj = actor || req?.user || null;
    await AuditLog.create({
      actorId: actorObj?._id || null,
      actorName: actorObj?.fullName || 'System',
      actorRole: actorObj?.role || 'system',
      action,
      targetType,
      targetId: targetId ? String(targetId) : '',
      details,
      ip: req?.ip || '',
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit entry:', err.message);
  }
}

module.exports = { recordAudit };
