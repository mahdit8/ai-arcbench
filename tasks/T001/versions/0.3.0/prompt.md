# Percentage-based expense splits

Extend expense creation in the supplied SplitBill backend. Preserve equal splits for requests without a `percentages` field.

## Files you can change

Edit TypeScript only under the single backend directory provided in `architectures/`. The shared `specification/contract.ts` already declares the optional `Expense.percentages` field. Use that declaration as provided and keep `specification/` and `tooling/` unchanged. Implement validation, allocation and storage in the selected backend, following its existing boundaries.

## Request and validation

`POST /groups/{groupId}/expenses` accepts the existing `payerId`, `participantIds`, `amount` and `description` fields plus an optional `percentages` array. Each entry contains `{ memberId, basisPoints }`. The array must contain exactly one entry per participant, in any order. Each `basisPoints` value must be a positive integer and all weights must add up to 10,000. Keep the existing expense validation. Return 400 for malformed percentages, missing or extra participants, duplicate entries, or invalid weights. A rejected request leaves the ledger intact.

## Shares and persistence

- Work in integer minor units. Round each exact proportional share down, then assign leftover units in descending fractional-remainder order. Break ties by ascending member ID. Use exact integer arithmetic for all allowed amounts.
- Return every participant's share, including zero amounts. For example, 7 minor units with weights 6,000 and 4,000 yields shares of 4 and 3, respectively.
- Return `shares` and `percentages` sorted by ascending member ID. Store both in expense history and use the recorded shares for balances. History and balances must survive a restart.
- Preserve the other baseline routes and behavior.
