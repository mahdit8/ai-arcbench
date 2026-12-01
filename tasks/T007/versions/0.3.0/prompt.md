# Expense editing and reversal

Update expenses in the supplied SplitBill backend while preserving history and existing settlements.

## Files you can change

Edit TypeScript only under the single backend directory provided in `architectures/`. Keep `specification/` and `tooling/` unchanged. Declare any new types inside the selected backend and preserve its existing boundaries.

## Endpoints

- `PUT /groups/{groupId}/expenses/{expenseId}` fully replaces an active expense. Accept the same `payerId`, `participantIds`, `amount` and `description` payload as expense creation. Apply the existing validation and deterministic equal split to the replacement. Return 200 with the updated expense, preserving its ID and `createdAt`.
- `POST /groups/{groupId}/expenses/{expenseId}/reverse` takes no body. Return 200 with the expense and a UTC ISO 8601 `reversedAt` timestamp. Keep that record in expense history and remove its contribution to balances.
- Return 404 for an unknown group or expense, 409 for re-editing or reversing a reversed expense, and 400 for invalid replacement fields. Rejected writes must leave the ledger intact.

## Ledger rules

- The existing group expense cap applies to active expenses for both creation and editing. For an edit, count the replacement amount in place of the old amount. Reversal frees the old amount. Return 409 if the edit would exceed the cap.
- Recompute balances from active expenses and the original settlement entries. For example, A pays 80 for A and B, then B settles 10 to A. If the expense is edited to 60 with the same split, B owes 20. Reversing the expense leaves A owing 10 because the settlement still counts.
- Preserve the edited and reversed records, settlements and resulting balances across a restart.

Keep baseline creation and settlement requests compatible. Percentage splits, undo, a separate audit trail and UI changes are outside this task.
