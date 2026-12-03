# API monitoring dashboard: MongoDB schemas and indexes

This design stores monitored service configuration separately from its time-stamped metric samples.

## Entities and validation

- `services` stores one document per monitored API, with an environment, enabled state, and alert thresholds for p95 latency (milliseconds) and error rate (percent).
- `metric_samples` stores each observation. Its `serviceId` is the `ObjectId` of the related `services` document.
- Both collections use strict MongoDB `$jsonSchema` validation (`validationAction: "error"`). Required fields, BSON types, threshold/measurement ranges, and bounded strings are enforced. Unknown fields are rejected.
- `serviceId` is an application-managed reference, not a MongoDB foreign key. This avoids embedding an unbounded metric history in a service document and lets samples be queried independently. The application must check that the service exists and decide how to handle samples when a service is removed.

The schema intentionally does not enforce `errorCount <= requestCount` or calculate `errorRatePercent` from the counts. Such cross-field/business consistency belongs in the metric-ingestion path; the collection validator protects field presence, types, and ranges.

## Indexes, queries, and trade-offs

1. `services: { serviceKey: 1 }`, unique (`uq_service_key`) supports looking up a service configuration and its alert thresholds by its stable key, while preventing duplicate service identities. The unique index adds storage and makes service inserts/key changes do extra index work.
2. `metric_samples: { serviceId: 1, observedAt: -1 }` (`ix_metric_service_time`) supports the dashboard query for one service's samples in a time window, newest first. The leading `serviceId` equality and descending timestamp order match that query. The index consumes storage and adds write work for every ingested sample; high-volume monitoring pays that cost in exchange for efficient dashboard reads.

Index definitions are in `definitions.js`; collection setup is in `setup.js`.

## Run and verify

From the repository root, against a MongoDB instance:

```powershell
mongosh "mongodb://localhost:27017/api_monitoring" mongodb/setup.js
mongosh "mongodb://localhost:27017/api_monitoring" mongodb/verify.js
node --test mongodb/schema.test.js
```

`verify.js` inserts a valid service and sample, confirms invalid thresholds and negative latency are rejected by MongoDB, checks the service-key unique index and checks the dashboard time-window query's explain plan. It removes only the records created by that run. The Node tests check the declared schema contract without requiring a MongoDB server.

### Executed test output

`node --test mongodb/schema.test.js`:

```text
✔ service documents require dashboard identity, environment, thresholds, and creation time
✔ metric samples reference a service and validate measurements and counts
✔ the two indexes match service lookup and per-service dashboard history queries
ℹ tests 3
ℹ pass 3
ℹ fail 0
```

The MongoDB integration script was not run here because `mongosh` is not installed; run the two `mongosh` commands above to exercise server-side validation and the explain-plan check.
