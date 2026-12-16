import test from "node:test";
import assert from "node:assert/strict";
import {
  aggregateCompanyRollups,
  reconstructSubscriptionTimelines,
  extractEventTypeFromPayload,
} from "./metrics-rollup";
import { normalizeStripeToPayment } from "./stripe-webhook-helpers";

test("aggregateCompanyRollups sums daily live events with baseline rows in the same month", () => {
  const result = aggregateCompanyRollups([
    {
      company_id: "c1",
      metric_date: "2026-12-31",
      revenue: 54798,
      payment_count: 251,
      customer_count: 206,
      churn_count: 5,
      status: "Live",
    },
    {
      company_id: "c1",
      metric_date: "2026-12-13",
      revenue: 500,
      payment_count: 1,
      customer_count: 1,
      churn_count: 0,
      status: "Live",
    },
    {
      company_id: "c1",
      metric_date: "2026-11-30",
      revenue: 53371,
      payment_count: 258,
      customer_count: 212,
      churn_count: 5,
      status: "Live",
    },
  ]);

  assert.ok(result);
  assert.equal(result.revenue, 55298);
  assert.equal(result.paymentCount, 252);
  assert.equal(result.customerCount, 207);
  assert.equal(result.status, "Live");
  assert.equal(result.hasDelayedRollups, false);
});

test("aggregateCompanyRollups surfaces Delayed status when a historical rollup is Delayed", () => {
  const result = aggregateCompanyRollups([
    {
      company_id: "c1",
      metric_date: "2026-12-13",
      revenue: 1750,
      payment_count: 2,
      customer_count: 2,
      churn_count: 0,
      status: "Live",
    },
    {
      company_id: "c1",
      metric_date: "2026-08-15",
      revenue: 600,
      payment_count: 1,
      customer_count: 1,
      churn_count: 0,
      status: "Delayed",
    },
  ]);

  assert.ok(result);
  assert.equal(result.revenue, 1750);
  assert.equal(result.status, "Delayed");
  assert.equal(result.hasDelayedRollups, true);
  assert.deepEqual(result.delayedDates, ["2026-08-15"]);
  const aug = result.monthlyHistory.find((m) => m.monthKey === "2026-08");
  assert.equal(aug?.revenue, 600);
});

test("reconstructSubscriptionTimelines orders out-of-order Created/Updated/Cancelled events by actual timestamp", () => {
  const timelines = reconstructSubscriptionTimelines([
    {
      payment_id: "evt_upd",
      payment_timestamp: "2026-09-01T11:00:00Z",
      status: "PROCESSED",
      raw_payload: {
        type: "customer.subscription.updated",
        subscription_id: "sub_3002",
      },
    },
    {
      payment_id: "evt_can",
      payment_timestamp: "2026-09-01T16:00:00Z",
      status: "REFUNDED",
      raw_payload: {
        type: "customer.subscription.deleted",
        subscription_id: "sub_3002",
      },
    },
    {
      payment_id: "evt_cre",
      payment_timestamp: "2026-09-01T08:00:00Z",
      status: "PROCESSED",
      raw_payload: {
        type: "customer.subscription.created",
        subscription_id: "sub_3002",
      },
    },
  ]);

  assert.equal(timelines.length, 1);
  assert.equal(timelines[0].subscriptionId, "sub_3002");
  assert.equal(timelines[0].finalState, "cancelled");
  assert.deepEqual(
    timelines[0].events.map((e) => e.eventType),
    [
      "customer.subscription.created",
      "customer.subscription.updated",
      "customer.subscription.deleted",
    ]
  );
});

test("normalizeStripeToPayment assigns distinct payment_ids for subscription lifecycle events sharing one subscription ID", () => {
  const created = normalizeStripeToPayment({
    id: "evt_sub_3001_create",
    type: "customer.subscription.created",
    created: 1788253200,
    data: { object: { id: "sub_3001", metadata: { company_id: "c1" } } },
  });
  const deleted = normalizeStripeToPayment({
    id: "evt_sub_3001_cancel",
    type: "customer.subscription.deleted",
    created: 1788271200,
    data: { object: { id: "sub_3001", metadata: { company_id: "c1" } } },
  });

  assert.ok(created && deleted);
  assert.equal(created.payment_id, "evt_sub_3001_create");
  assert.equal(deleted.payment_id, "evt_sub_3001_cancel");
  assert.equal(created.status, "PROCESSED");
  assert.equal(deleted.status, "REFUNDED");
  assert.equal(
    extractEventTypeFromPayload(deleted.raw_payload, deleted.status),
    "customer.subscription.deleted"
  );
});
