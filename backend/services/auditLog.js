const mongoose = require("mongoose");
const AuditLog = require("../models/AuditLog");

const appendAudit = (req, action, resourceIds, session) =>
  new AuditLog({
    actorId: req.verifiedUid,
    action,
    resourceIds
  }).save({ session });

// Mutation and audit insert commit together. A missing target returns no event.
const auditMutation = async (req, action, mutate) => {
  let committedResult;
  await mongoose.connection.transaction(async (session) => {
    const { result, resourceIds } = await mutate(session);
    if (resourceIds) await appendAudit(req, action, resourceIds, session);
    committedResult = result;
  });
  return committedResult;
};

module.exports = { appendAudit, auditMutation };
