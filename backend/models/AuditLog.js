const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({
  actorId: { type: String, required: true, immutable: true },
  action: {
    type: String,
    required: true,
    immutable: true,
    enum: [
      "application.status.changed", "application.comment.added", "application.comment.deleted",
      "admin.created", "admin.updated", "admin.deactivated",
      "applications.exported", "caseGroups.exported", "file.link.issued"
    ]
  },
  resourceIds: {
    type: [String],
    required: true,
    immutable: true,
    validate: (ids) => ids.length > 0 && ids.every((id) => typeof id === "string" && id.length > 0)
  },
  occurredAt: { type: Date, required: true, default: Date.now, immutable: true }
}, { versionKey: false });

auditLogSchema.index({ action: 1, occurredAt: -1 });

function rejectMutation() {
  throw new Error("Audit entries are append-only");
}

auditLogSchema.pre([
  "updateOne", "updateMany", "findOneAndUpdate", "replaceOne", "findOneAndReplace",
  "deleteOne", "deleteMany", "findOneAndDelete", "findOneAndRemove"
], rejectMutation);
auditLogSchema.pre("deleteOne", { document: true, query: false }, rejectMutation);
auditLogSchema.pre("save", function () {
  if (!this.isNew) rejectMutation();
});

auditLogSchema.statics.bulkWrite = async function () {
  rejectMutation();
};

module.exports = mongoose.model("AuditLog", auditLogSchema);
