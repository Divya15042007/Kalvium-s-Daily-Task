load("mongodb/definitions.js");

var serviceCollection = db.getCollection("services");
var sampleCollection = db.getCollection("metric_samples");
var runId = new ObjectId().str;
var serviceKey = "verify-" + runId;
var serviceId;
var sampleId;

try {
  var serviceResult = serviceCollection.insertOne({
    serviceKey: serviceKey,
    name: "Verification API",
    environment: "staging",
    alertThresholds: { latencyP95Ms: 250, errorRatePercent: 2 },
    enabled: true,
    createdAt: new Date()
  });
  serviceId = serviceResult.insertedId;

  var sampleResult = sampleCollection.insertOne({
    serviceId: serviceId,
    observedAt: new Date(),
    latencyP95Ms: 180,
    errorRatePercent: 0.4,
    requestCount: 500,
    errorCount: 2
  });
  sampleId = sampleResult.insertedId;

  var rejectedInvalidService = false;
  try {
    serviceCollection.insertOne({
      serviceKey: serviceKey + "-invalid",
      name: "Invalid API",
      environment: "staging",
      alertThresholds: { latencyP95Ms: 250, errorRatePercent: 101 },
      enabled: true,
      createdAt: new Date()
    });
  } catch (error) {
    if (error.code !== 121) {
      throw error;
    }
    rejectedInvalidService = true;
  }
  assert(rejectedInvalidService, "Expected MongoDB to reject an error threshold above 100%");

  var rejectedInvalidSample = false;
  try {
    sampleCollection.insertOne({
      serviceId: serviceId,
      observedAt: new Date(),
      latencyP95Ms: -1,
      errorRatePercent: 0,
      requestCount: 10,
      errorCount: 0
    });
  } catch (error) {
    if (error.code !== 121) {
      throw error;
    }
    rejectedInvalidSample = true;
  }
  assert(rejectedInvalidSample, "Expected MongoDB to reject negative latency");

  var query = { serviceId: serviceId, observedAt: { $gte: new Date(Date.now() - 3600000) } };
  var plan = sampleCollection.find(query).sort({ observedAt: -1 }).explain("executionStats");
  assert(
    plan.executionStats.executionStages.stage === "IXSCAN" ||
      JSON.stringify(plan).indexOf("ix_metric_service_time") !== -1,
    "Expected the dashboard time-window query to use ix_metric_service_time"
  );

  var serviceIndex = serviceCollection.getIndexes().filter(function (index) {
    return index.name === "uq_service_key" && index.unique === true;
  });
  assert(serviceIndex.length === 1, "Expected the unique service-key index");

  print("PASS: valid service and metric sample accepted");
  print("PASS: out-of-range threshold and negative latency rejected");
  print("PASS: service-key uniqueness and metric time-window index verified");
} finally {
  if (sampleId) {
    sampleCollection.deleteOne({ _id: sampleId });
  }
  if (serviceId) {
    serviceCollection.deleteOne({ _id: serviceId });
  }
  serviceCollection.deleteOne({ serviceKey: serviceKey + "-invalid" });
}
