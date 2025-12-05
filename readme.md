# SADAD Payment Network – Resilient System Design (EMAM Framework + POC)

This repository contains a **resilience-focused design and a small proof-of-concept (POC)**
for the **SADAD national payment network**.

It supports the assignment:

- إِفْهَم – Understand: Why resilience > security, threat analysis
- مَارَس – Apply: 4 Rs of resilience + Swiss cheese model
- أَتْقِن – Master: Resilient architecture & critical services
- مَيَّز – Innovate: Vision 2030, AI-powered resilience

> ⚠️ This is an **educational demo**, not a real SADAD or SAMA system.

---

## 1. Overview

SADAD is the backbone of Saudi digital payments:

- Bill payments (utilities, government, telecom)
- Inter-bank transfers
- Government fees and fines
- Corporate and e-commerce payments

This repo shows:

- A **Node.js payment simulator** with:
  - Retry with exponential backoff
  - Circuit breaker pattern
  - Simple failure injection (for chaos-style tests)
- **Chaos testing scenarios** for the assignment
- **Recovery runbook** describing failover and RTO
- Sample:
  - **Kubernetes deployment** for resilience
  - **Prometheus alert rules**
  - **Terraform file** (high-level skeleton)

---

## 2. Payment Simulator (POC)

`payment-simulator.js` is a **standalone Node.js script** that simulates:

- A client sending payments to a “SADAD service”
- Random failures in the service
- Automatic retries with exponential backoff
- Circuit breaker that opens when too many failures happen
- Logging of success/failure states (concept of resilience)

Run it locally:

```bash
npm install
npm start
