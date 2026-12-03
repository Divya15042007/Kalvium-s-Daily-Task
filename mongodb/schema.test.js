const assert = require("node:assert/strict");
const test = require("node:test");
const {
  serviceValidator,
  metricSampleValidator,
  serviceIndexes,
  metricSampleIndexes
} = require("./definitions.js");

test("service documents require dashboard identity, environment, thresholds, and creation time", () => {
  const schema = serviceValidator.$jsonSchema;
  assert.deepEqual(schema.required, [
    "serviceKey",
    "name",
    "environment",
    "alertThresholds",
    "enabled",
    "createdAt"
  ]);
  assert.deepEqual(schema.properties.environment.enum, ["development", "staging", "production"]);
  assert.equal(schema.properties.alertThresholds.properties.errorRatePercent.maximum, 100);
  assert.equal(schema.properties.alertThresholds.properties.latencyP95Ms.minimum, 0);
});

test("metric samples reference a service and validate measurements and counts", () => {
  const schema = metricSampleValidator.$jsonSchema;
  assert.deepEqual(schema.required, [
    "serviceId",
    "observedAt",
    "latencyP95Ms",
    "errorRatePercent",
    "requestCount",
    "errorCount"
  ]);
  assert.equal(schema.properties.serviceId.bsonType, "objectId");
  assert.equal(schema.properties.observedAt.bsonType, "date");
  assert.equal(schema.properties.errorRatePercent.maximum, 100);
  assert.equal(schema.properties.requestCount.minimum, 0);
});

test("the two indexes match service lookup and per-service dashboard history queries", () => {
  assert.equal(serviceIndexes.length, 1);
  assert.deepEqual(serviceIndexes[0].keys, { serviceKey: 1 });
  assert.equal(serviceIndexes[0].options.unique, true);

  assert.equal(metricSampleIndexes.length, 1);
  assert.deepEqual(metricSampleIndexes[0].keys, { serviceId: 1, observedAt: -1 });
});
