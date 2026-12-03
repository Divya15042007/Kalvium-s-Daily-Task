load("mongodb/definitions.js");

function configureCollection(name, validator) {
  var exists = db.getCollectionNames().indexOf(name) !== -1;

  if (exists) {
    db.runCommand({
      collMod: name,
      validator: validator,
      validationLevel: "strict",
      validationAction: "error"
    });
  } else {
    db.createCollection(name, {
      validator: validator,
      validationLevel: "strict",
      validationAction: "error"
    });
  }
}

function createIndexes(collectionName, indexes) {
  var collection = db.getCollection(collectionName);

  indexes.forEach(function (index) {
    collection.createIndex(index.keys, index.options);
  });
}

configureCollection("services", serviceValidator);
configureCollection("metric_samples", metricSampleValidator);
createIndexes("services", serviceIndexes);
createIndexes("metric_samples", metricSampleIndexes);

print("Configured services and metric_samples validators and indexes in " + db.getName());
