"use strict";

const { randomUUID } = require("node:crypto");
const express = require("express");
const { z } = require("zod");

const tripIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/i, "Invalid trip ID");
const itineraryItemSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    startsAt: z.string().datetime({ offset: true }),
    endsAt: z.string().datetime({ offset: true }),
    location: z.string().trim().min(1).max(160).optional(),
    notes: z.string().trim().max(2000).optional()
  })
  .strict()
  .superRefine((item, context) => {
    if (Date.parse(item.endsAt) <= Date.parse(item.startsAt)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endsAt"],
        message: "Must be later than startsAt"
      });
    }
  });

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function parseOrThrow(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "Request validation failed",
      result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message
      }))
    );
  }
  return result.data;
}

function createDemoTrips() {
  return new Map([
    [
      "trip-paris",
      {
        id: "trip-paris",
        title: "Paris weekend",
        collaboratorIds: new Set(["alex", "sam"]),
        itineraryItems: []
      }
    ]
  ]);
}

function createApp({ trips = createDemoTrips(), logger = console.log, errorLogger = console.error } = {}) {
  const app = express();

  app.use((req, res, next) => {
    req.requestId = randomUUID();
    res.setHeader("X-Request-Id", req.requestId);
    const startedAt = Date.now();

    res.on("finish", () => {
      logger({
        requestId: req.requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Date.now() - startedAt
      });
    });

    next();
  });

  app.use(express.json({ limit: "32kb" }));

  app.use((req, res, next) => {
    const demoUserId = req.get("X-Demo-User-Id");
    if (demoUserId) {
      req.user = { id: demoUserId };
    }
    next();
  });

  function getCollaborativeTrip(req, tripId) {
    if (!req.user) {
      throw new HttpError(401, "AUTHENTICATION_REQUIRED", "Sign in to edit this trip");
    }

    const trip = trips.get(tripId);
    if (!trip) {
      throw new HttpError(404, "TRIP_NOT_FOUND", "Trip not found");
    }

    if (!trip.collaboratorIds.has(req.user.id)) {
      throw new HttpError(403, "TRIP_ACCESS_DENIED", "You cannot edit this trip");
    }

    return trip;
  }

  app.post("/api/trips/:tripId/itinerary-items", (req, res, next) => {
    try {
      const { tripId } = parseOrThrow(z.object({ tripId: tripIdSchema }), req.params);
      const trip = getCollaborativeTrip(req, tripId);
      const itemInput = parseOrThrow(itineraryItemSchema, req.body);
      const item = {
        id: randomUUID(),
        ...itemInput,
        createdBy: req.user.id,
        createdAt: new Date().toISOString()
      };

      trip.itineraryItems.push(item);
      res.status(201).json({ data: item, requestId: req.requestId });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/trips/:tripId/itinerary-items", (req, res, next) => {
    try {
      const { tripId } = parseOrThrow(z.object({ tripId: tripIdSchema }), req.params);
      const trip = getCollaborativeTrip(req, tripId);
      const items = trip.itineraryItems
        .slice()
        .sort((left, right) => Date.parse(left.startsAt) - Date.parse(right.startsAt));

      res.json({ data: items, requestId: req.requestId });
    } catch (error) {
      next(error);
    }
  });

  app.use((req, res, next) => {
    next(new HttpError(404, "ROUTE_NOT_FOUND", "Route not found"));
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    let status = 500;
    let code = "INTERNAL_SERVER_ERROR";
    let message = "An unexpected error occurred";
    let details;

    if (error instanceof HttpError) {
      status = error.status;
      code = error.code;
      message = error.message;
      details = error.details;
    } else if (error.type === "entity.parse.failed") {
      status = 400;
      code = "INVALID_JSON";
      message = "Request body must contain valid JSON";
    } else if (error.type === "entity.too.large") {
      status = 413;
      code = "PAYLOAD_TOO_LARGE";
      message = "Request body exceeds the 32kb limit";
    }

    if (status >= 500) {
      errorLogger({ requestId: req.requestId, message: error.message });
    }

    const body = {
      error: { code, message, ...(details ? { details } : {}) },
      requestId: req.requestId
    };
    res.status(status).json(body);
  });

  return app;
}

module.exports = { createApp };
