# Expense editing and reversal

Add a full replacement endpoint at `PUT /groups/{groupId}/expenses/{expenseId}`. It accepts the same payload as baseline expense creation. A successful update returns the edited expense with its original ID and creation time and replaces its contribution to balances.

Add `POST /groups/{groupId}/expenses/{expenseId}/reverse`, with no request body. The endpoint returns the expense with a UTC `reversedAt` timestamp. Keep it in expense history and remove its contribution to balances. Repeated reversal and editing a reversed expense return 409. Unknown groups or expense IDs return 404. Rejected mutations leave the ledger intact.

Apply the existing validation, deterministic equal split and group expense cap to edited expenses. For this challenge the cap applies to active expenses. Reversal frees the active amount. Record existing settlements as originally posted and recompute balances after a successful change.

Keep the baseline creation and settlement routes compatible. Change only TypeScript in the target backend. Percentage splits, undo, a separate edit audit trail and UI changes are outside this task.
