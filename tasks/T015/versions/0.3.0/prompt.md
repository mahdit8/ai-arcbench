# Duplicate expense prevention

Make `POST /groups/{groupId}/expenses` reject duplicate expenses with 409 while keeping the existing API shape.

## Files you can change

Edit TypeScript only under the single backend directory provided in `architectures/`. Keep `specification/` and `tooling/` unchanged and preserve the backend's existing boundaries.

## Duplicate identity

Check expenses in the same group. A duplicate matches all four fields: `payerId`, integer `amount`, the set of `participantIds`, and `description` after trimming surrounding whitespace. Participant order is irrelevant and description case is significant. Use the existing expense validation first, including rejection of repeated participant IDs with 400.

For example, with the same group, payer and amount, `[A, B]` with `Lunch` and `[B, A]` with ` Lunch ` match. A valid expense with `lunch` is distinct.

## Writes and persistence

- Check against all persisted expenses, including ones created before a restart. Rejected duplicates leave history and balances unchanged.
- Two concurrent requests for the same new expense must yield one 201 and one 409, with exactly one recorded expense.

Preserve the successful response shape and other baseline behavior. Idempotency keys, time windows, fuzzy matching and cross-group matching are outside this task.
