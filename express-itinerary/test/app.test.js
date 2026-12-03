"use strict";

const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const { createApp } = require("../src/app");

test("collaborative itinerary route validates requests and returns centralized errors", async (t) => {
  const requestLogs = [];
  const app = createApp({ logger: (entry) => requestLogs.push(entry), errorLogger: () => {} });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const validItem = {
    title: "Visit the Louvre",
    startsAt: "2026-07-14T09:00:00Z",
    endsAt: "2026-07-14T12:00:00Z",
    location: "Rue de Rivoli"
  };
  const collaboratorHeaders = {
    "content-type": "application/json",
    "x-demo-user-id": "sam"
  };

  await t.test("a trip collaborator can add and list an itinerary item", async () => {
    const createdResponse = await fetch(`${baseUrl}/api/trips/trip-paris/itinerary-items`, {
      method: "POST",
      headers: collaboratorHeaders,
      body: JSON.stringify(validItem)
    });
    const created = await createdResponse.json();

    assert.equal(createdResponse.status, 201);
    assert.equal(created.data.title, validItem.title);
    assert.equal(created.data.createdBy, "sam");
    assert.equal(createdResponse.headers.get("x-request-id"), created.requestId);

    const listResponse = await fetch(`${baseUrl}/api/trips/trip-paris/itinerary-items`, {
      headers: { "x-demo-user-id": "sam" }
    });
    const listed = await listResponse.json();
    assert.equal(listResponse.status, 200);
    assert.equal(listed.data.length, 1);
    assert.equal(listed.data[0].id, created.data.id);
  });

  await t.test("invalid chronology and unknown fields return useful 400 details", async () => {
    const response = await fetch(`${baseUrl}/api/trips/trip-paris/itinerary-items`, {
      method: "POST",
      headers: collaboratorHeaders,
      body: JSON.stringify({
        ...validItem,
        endsAt: "2026-07-14T08:00:00Z",
        privateField: "not accepted"
      })
    });
    const result = await response.json();

    assert.equal(response.status, 400);
    assert.equal(result.error.code, "VALIDATION_ERROR");
    assert.ok(result.error.details.some((issue) => issue.path === "endsAt"));
    assert.ok(result.error.details.some((issue) => issue.path === ""));
    assert.equal(response.headers.get("x-request-id"), result.requestId);
  });

  await t.test("authentication, trip membership, and malformed JSON use centralized errors", async () => {
    const unauthenticated = await fetch(`${baseUrl}/api/trips/trip-paris/itinerary-items`);
    assert.equal(unauthenticated.status, 401);
    assert.equal((await unauthenticated.json()).error.code, "AUTHENTICATION_REQUIRED");

    const nonCollaborator = await fetch(`${baseUrl}/api/trips/trip-paris/itinerary-items`, {
      headers: { "x-demo-user-id": "visitor" }
    });
    assert.equal(nonCollaborator.status, 403);
    assert.equal((await nonCollaborator.json()).error.code, "TRIP_ACCESS_DENIED");

    const malformedJson = await fetch(`${baseUrl}/api/trips/trip-paris/itinerary-items`, {
      method: "POST",
      headers: collaboratorHeaders,
      body: "{"
    });
    assert.equal(malformedJson.status, 400);
    assert.equal((await malformedJson.json()).error.code, "INVALID_JSON");
  });

  await t.test("request ID middleware logs each response", () => {
    assert.equal(requestLogs.length, 6);
    assert.ok(requestLogs.every((entry) => entry.requestId && entry.status));
  });
});
