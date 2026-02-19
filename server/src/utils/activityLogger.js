import { ActivityLog } from "../models/ActivityLog.js";

export const logActivity = async ({ actor, action, entityType, entityId, meta }) => {
  try {
    await ActivityLog.create({
      actor: actor || undefined,
      action,
      entityType,
      entityId,
      meta
    });
  } catch (err) {
    // Avoid crashing on logging failures
    console.error("[ActivityLog error]", err.message);
  }
};

