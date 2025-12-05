// SADAD Payment Network – Resilience POC
// Simple Node.js script demonstrating retries + circuit breaker + random failures.

const MAX_ATTEMPTS = 5;
const BASE_BACKOFF_MS = 500;

// Circuit breaker states
const STATE_CLOSED = "CLOSED";
const STATE_OPEN = "OPEN";
const STATE_HALF_OPEN = "HALF_OPEN";

// Simple circuit breaker
const circuitBreaker = {
  state: STATE_CLOSED,
  failureCount: 0,
  failureThreshold: 3,
  cooldownMs: 5000,
  nextTry: Date.now()
};

// Simulated unstable SADAD service
function unstableSadadService(paymentId) {
  return new Promise((resolve, reject) => {
    // Random failure (about 30%)
    const r = Math.random();
    if (r < 0.3) {
      return reject(new Error("Simulated service failure"));
    }
    // Random latency
    const delay = 200 + Math.random() * 400;
    setTimeout(() => {
      resolve({ ok: true, paymentId });
    }, delay);
  });
}

async function sendPaymentWithResilience(paymentId) {
  // Check circuit breaker
  if (circuitBreaker.state === STATE_OPEN) {
    if (Date.now() < circuitBreaker.nextTry) {
      console.log(
        `[${paymentId}] CIRCUIT OPEN – temporarily rejecting request to protect system.`
      );
      return;
    } else {
      console.log(
        `[${paymentId}] Circuit moved to HALF_OPEN – testing if service recovered.`
      );
      circuitBreaker.state = STATE_HALF_OPEN;
    }
  }

  let attempt = 0;
  while (attempt < MAX_ATTEMPTS) {
    attempt++;
    try {
      console.log(
        `[${paymentId}] Attempt ${attempt} – sending payment with resilience...`
      );
      const result = await unstableSadadService(paymentId);

      console.log(
        `[${paymentId}] SUCCESS – processed payment with status ok=${result.ok}`
      );

      // Reset circuit on success
      circuitBreaker.failureCount = 0;
      if (circuitBreaker.state !== STATE_CLOSED) {
        console.log(`[${paymentId}] Circuit CLOSED again – service is healthy.`);
      }
      circuitBreaker.state = STATE_CLOSED;
      return;
    } catch (err) {
      console.log(
        `[${paymentId}] Failure: ${err.message}. Preparing retry with backoff...`
      );
      circuitBreaker.failureCount++;

      // Check circuit breaker
      if (
        circuitBreaker.failureCount >= circuitBreaker.failureThreshold &&
        circuitBreaker.state !== STATE_OPEN
      ) {
        circuitBreaker.state = STATE_OPEN;
        circuitBreaker.nextTry = Date.now() + circuitBreaker.cooldownMs;
        console.log(
          `[${paymentId}] CIRCUIT OPEN – too many failures. Entering cooldown (${circuitBreaker.cooldownMs} ms).`
        );
        return;
      }

      // Exponential backoff
      const backoff = BASE_BACKOFF_MS * Math.pow(2, attempt - 1);
      console.log(
        `[${paymentId}] Waiting ${backoff} ms before retry (exponential backoff).`
      );
      await new Promise((res) => setTimeout(res, backoff));
    }
  }

  console.log(
    `[${paymentId}] Giving up after ${MAX_ATTEMPTS} attempts. Manual intervention required.`
  );
}

// Main loop – send a few payments periodically
async function main() {
  let id = 1;
  setInterval(() => {
    const paymentId = `PAY-${id++}`;
    sendPaymentWithResilience(paymentId).catch((e) =>
      console.error(`[${paymentId}] Unexpected error:`, e)
    );
  }, 1500);
}

console.log("SADAD Resilience POC started. Sending simulated payments...\n");
main();
