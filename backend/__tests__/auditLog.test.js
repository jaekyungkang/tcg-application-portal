const mongoose = require("mongoose");
const AuditLog = require("../models/AuditLog");
const { auditMutation } = require("../services/auditLog");

test("audit records require the verified actor and at least one resource", () => {
  const record = new AuditLog({ action: "file.link.issued" });
  expect(record.validateSync().errors).toHaveProperty("actorId");
  expect(record.validateSync().errors).toHaveProperty("resourceIds");
});

test("audit records get a server timestamp and reject mutation through the model", async () => {
  const record = new AuditLog({
    actorId: "test-actor", action: "file.link.issued", resourceIds: ["test-file"]
  });
  expect(record.occurredAt).toBeInstanceOf(Date);
  await expect(AuditLog.updateOne({}, { actorId: "other" })).rejects.toThrow("append-only");
  await expect(AuditLog.deleteMany({})).rejects.toThrow("append-only");
  await expect(AuditLog.bulkWrite([{ deleteMany: { filter: {} } }])).rejects.toThrow("append-only");
  await expect(AuditLog.findOneAndReplace({}, {})).rejects.toThrow("append-only");
});

test("audit failure rejects the transaction callback before it can commit", async () => {
  const session = {};
  const commit = jest.fn();
  const transaction = jest.spyOn(mongoose.connection, "transaction").mockImplementation(async (callback) => {
    await callback(session);
    commit();
  });
  const save = jest.spyOn(AuditLog.prototype, "save").mockRejectedValue(new Error("audit unavailable"));
  const mutate = jest.fn().mockResolvedValue({ result: {}, resourceIds: ["app-id"] });
  try {
    await expect(auditMutation({ verifiedUid: "actor-id" }, "application.status.changed", mutate))
      .rejects.toThrow("audit unavailable");
    expect(mutate).toHaveBeenCalledWith(session);
    expect(save).toHaveBeenCalledWith({ session });
    expect(commit).not.toHaveBeenCalled();
  } finally {
    save.mockRestore();
    transaction.mockRestore();
  }
});
