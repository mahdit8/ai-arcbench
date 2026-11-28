# Duplicate expense prevention

Make `POST /groups/{groupId}/expenses` reject duplicates with 409. Two expenses in one group are duplicates if payer ID, integer amount, participant ID set and trimmed description are all identical. Compare descriptions case-sensitively. Participant order is irrelevant. Apply the baseline validation rules first.

Check against every expense in the group, including after restart. Concurrent duplicate requests must result in one created expense and one conflict. Reject duplicates without changing the expense history or balances.

Keep the same request and response shapes. Change only TypeScript in the target backend. Idempotency keys, time windows, fuzzy matching and cross-group matching are outside this task.
