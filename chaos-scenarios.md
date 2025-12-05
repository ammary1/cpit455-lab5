# Chaos Testing Scenarios – SADAD Resilient Design

These scenarios are designed to be executed using tools such as
**Chaos Monkey**, **LitmusChaos**, or Kubernetes-native chaos tooling.

---

## Scenario 1 – Kill Payment Processor Pods

- **Goal:** Ensure that when payment processor containers fail,
  new pods are scheduled quickly and payments continue.
- **Tool:** Chaos Monkey / Litmus `pod-delete` experiment.
- **Expected Outcome:**
  - Kubernetes recreates pods automatically.
  - Queue backlog increases slightly, then drains.
  - No payments are lost (at-most-once or exactly-once semantics).
  - Alerts fired in Prometheus (high restart count).

---

## Scenario 2 – Increase Latency to Settlement Database

- **Goal:** Test system behavior when downstream settlement DB is slow.
- **Tool:** Network latency injection (`tc`, Istio fault injection).
- **Expected Outcome:**
  - Circuit breaker opens after repeated failures.
  - Payment simulator logs show backoff/retry.
  - User-facing services degrade gracefully (no full outage).

---

## Scenario 3 – Regional Outage (Riyadh DC)

- **Goal:** Validate multi-region failover (e.g., Riyadh → Jeddah).
- **Tool:** Terraform controlled shutdown, or manual region disable.
- **Expected Outcome:**
  - Traffic is rerouted via global load balancer (DNS/GSLB).
  - Settlement and ledgers remain consistent.
  - Prometheus alerts show region status.
  - RTO within 1–5 minutes (as per policy).

---

## Scenario 4 – Kafka/Queue Partition Failure

- **Goal:** Test resilience of message queues used for payments.
- **Tool:** Kill Kafka brokers / disconnect partitions.
- **Expected Outcome:**
  - Producers back off and buffer locally.
  - Consumers resume when cluster recovers.
  - No lost messages (thanks to replication).

---

## Scenario 5 – Sudden Traffic Spike (Hajj Salary Day)

- **Goal:** Confirm autoscaling behavior during extreme peaks.
- **Tool:** Load testing (k6, JMeter) + Kubernetes HPA.
- **Expected Outcome:**
  - Additional pods created automatically.
  - Latency increases slightly but remains within SLA.
  - No mass timeouts or dropped transactions.
