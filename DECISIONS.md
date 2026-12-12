# Architectural Decisions, Trade-offs & Known Limitations

This document outlines the technical decisions made for the **Student Fee & Due Ledger** assignment, including caching strategy, assumptions where the specification was open-ended, trade-offs, current limitations due to time constraints, and production-readiness improvements.

---

## 1. Caching Strategy (.NET `HybridCache` + Redis)

* **Decision:** Implemented .NET's `HybridCache` backed by Redis (as L2 distributed cache) alongside in-memory L1 caching.
* **What is cached:** `Branches`, `Programs`, and `Courses`.
* **Why:**
  * These three entities represent read-heavy catalog/master data that is fetched repeatedly (branch dropdown, enrollment forms, program/course lookups) and changes infrequently.
  * `HybridCache` provides built-in cache stampede protection (preventing multiple concurrent requests from hitting PostgreSQL simultaneously on a cache miss) and keeps L1 reads fast while sharing L2 state across multiple backend instances via Redis.
  * Financial ledger data (`Students` dues, `Payments`) is intentionally **not** cached to avoid stale balance reads and overpayment risks.
* **Invalidation:** Cache entries for branches, programs, and courses are invalidated/refreshed when catalog mutations occur (creating a branch/program or updating a course fee).



## 2. Trade-offs

| Area | Choice Made | Trade-off |
| :--- | :--- | :--- |
| **Caching (`HybridCache`)** | L1 (in-memory) + L2 (Redis) for Branches, Programs, and Courses | Very fast reads and stampede protection, at the cost of brief L1 staleness across multiple instances until TTL expires (unless a Redis backplane/pub-sub invalidation is added). |


---

## 3 Known Limitations (Due to Time Constraints)

The following items from the specification are incomplete or not yet implemented:

1. **Daily Collection Report :**
   * **Status:** Not implemented due to time shortage.

2. **Payment Reversal:**
   * **Status:** Partially implemented / not fully finalized.
   
3. **Delete / Archive Operations:**
   * **Status:** Not implemented (deprioritized due to time shortage).