# Architecture & Design Decisions (`DECISIONS.md`)

1. **Strict OpenAPI 3.0.4 Alignment**:
   - The sibling `StudentCourseAPI` OpenAPI specification defines `CreateStudentRequest` (`studentName`, `email`, `phone`, `branchId`, `programId`, `courseIds`), `CreatePaymentRequest` (`studentCourseId`, `amount`), and `POST /payments/{paymentId}/reversal` (no body).
   - The UI strictly matches these schemas (and sets `additionalProperties`-safe payloads) rather than sending undocumented properties. On reversal, the UI still requires the cashier to enter a reason before confirming so operational audit discipline is preserved in the workflow.

2. **Bonus Branch Due Report Without Extra Backend Endpoint**:
   - Because the OpenAPI 3.0.4 spec does not expose a dedicated `/branches/{branchId}/due-report` endpoint, `/due-report` aggregates `GET /students` and `GET /programs` on the client by `branchId` and `programId`.
   - *Production improvement*: For large datasets (thousands of students), replace this client-side aggregation with a dedicated server-side SQL `GROUP BY` endpoint.

3. **Runtime Backend URL + Dev Proxy**:
   - `public/env.js` sets `window.__env.API_URL` so the backend endpoint can be changed post-build without recompiling Angular.
   - `proxy.conf.json` proxies `/api/*` to `http://localhost:5059` during `ng serve`, avoiding browser CORS failures when the API does not emit `Access-Control-Allow-Origin` headers.

4. **Bangladesh Time (`Asia/Dhaka`, UTC+6)**:
   - `dhaka-date.util.ts` normalizes ISO timestamps missing a timezone suffix as UTC (since the backend records `DateTime.UtcNow`) and formats all dates/times with `Intl.DateTimeFormat(..., { timeZone: 'Asia/Dhaka' })`.
   - Daily Collection defaults to `getTodayInDhaka()` regardless of the cashier PC's local timezone.

5. **Double-Click / Concurrent Action Guards**:
   - Mutating actions (`submittingBranch`, `submittingProgram`, `updatingCourseId`, `submitting`, `submittingPayment`, `reversingPaymentId`) use synchronous Angular signal locks before issuing HTTP calls and disable buttons while requests are in flight.
