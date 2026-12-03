var serviceValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["serviceKey", "name", "environment", "alertThresholds", "enabled", "createdAt"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "objectId" },
      serviceKey: { bsonType: "string", minLength: 1, maxLength: 120 },
      name: { bsonType: "string", minLength: 1, maxLength: 160 },
      environment: { bsonType: "string", enum: ["development", "staging", "production"] },
      alertThresholds: {
        bsonType: "object",
        required: ["latencyP95Ms", "errorRatePercent"],
        additionalProperties: false,
        properties: {
          latencyP95Ms: { bsonType: ["int", "long", "double", "decimal"], minimum: 0, maximum: 600000 },
          errorRatePercent: { bsonType: ["int", "long", "double", "decimal"], minimum: 0, maximum: 100 }
        }
      },
      enabled: { bsonType: "bool" },
      createdAt: { bsonType: "date" }
    }
  }
};

var metricSampleValidator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["serviceId", "observedAt", "latencyP95Ms", "errorRatePercent", "requestCount", "errorCount"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "objectId" },
      serviceId: { bsonType: "objectId" },
      observedAt: { bsonType: "date" },
      latencyP95Ms: { bsonType: ["int", "long", "double", "decimal"], minimum: 0, maximum: 600000 },
      errorRatePercent: { bsonType: ["int", "long", "double", "decimal"], minimum: 0, maximum: 100 },
      requestCount: { bsonType: ["int", "long"], minimum: 0 },
      errorCount: { bsonType: ["int", "long"], minimum: 0 }
    }
  }
};

var serviceIndexes = [
  {
    keys: { serviceKey: 1 },
    options: { unique: true, name: "uq_service_key" }
  }
];

var metricSampleIndexes = [
  {
    keys: { serviceId: 1, observedAt: -1 },
    options: { name: "ix_metric_service_time" }
  }
];

if (typeof module !== "undefined") {
  module.exports = {
    serviceValidator: serviceValidator,
    metricSampleValidator: metricSampleValidator,
    serviceIndexes: serviceIndexes,
    metricSampleIndexes: metricSampleIndexes
  };
}
