# SADAD Resilience – Recovery Runbook

This runbook describes **operational recovery procedures**
for incidents affecting the SADAD payment network.

---

## 1. Objectives

- **RTO (Recovery Time Objective):** ≤ 1 minute for critical payment APIs
- **RPO (Recovery Point Objective):** Zero financial loss (no lost transactions)

---

## 2. General Rules

1. Safety and correctness are more important than speed.
2. Prefer **automatic failover**, but operators must verify effects.
3. Always record actions in the incident log.

---

## 3. Common Incidents & Steps

### 3.1 Payment Processor Cluster Failure

**Symptoms:**

- Error rate > 5%
- Pods in `CrashLoopBackOff`
- Prometheus alert: `SADAD_PaymentProcessor_Down`

**Recovery Steps:**

1. Confirm cluster status from Kubernetes dashboard.
2. Check recent deployment – rollback if a bad release.
3. Scale deployment to at least N healthy pods.
4. Monitor queue backlog until it returns to normal.
5. Run reconciliation job to verify all payments reached settlement.

---

### 3.2 Database Node Failure

**Symptoms:**

- Read/write errors from main DB.
- Prometheus alert: `DB_Primary_Unavailable`.

**Steps:**

1. Confirm automatic failover to replica.
2. If no automatic failover, promote replica manually.
3. Validate replication status.
4. Run integrity checks and consistency scripts.
5. Inform stakeholders if there was any delayed settlement.

---

### 3.3 Regional Data Center Outage

**Steps:**

1. Confirm outage with infrastructure team / GACA / ISP.
2. Trigger global failover (Riyadh → Jeddah) via GSLB.
3. Verify that:
   - Payment APIs are reachable.
   - Banks can connect via backup links.
4. Run health checks on all critical services.
5. After recovery, perform data reconciliation between regions.

---

## 4. Post-Incident Review

For every major incident:

1. Document timeline (detection, reaction, recovery).
2. Identify what worked and what failed.
3. Update:
   - Chaos scenarios
   - Architecture diagrams
   - Runbook steps
4. Present summary to leadership with recommendations.

---

## 5. Reflection

This runbook shows that **resilience is a continuous journey**:
we detect, recover, learn, and improve after every incident.
