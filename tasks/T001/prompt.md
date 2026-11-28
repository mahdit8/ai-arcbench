# Percentage-based expense splits

Extend expense creation in the supplied SplitBill backend. Preserve equal splits for requests without a `percentages` field.

Accept optional `percentages` entries of the form `{ memberId, basisPoints }` on `POST /groups/{groupId}/expenses`. Each participant must appear exactly once in the percentages array. Each basis-point value must be a positive integer and the sum must be 10,000. Reject bad inputs with 400 and leave the ledger intact.

Compute each participant's exact proportional share of the minor-unit amount. Round down each share, then allocate the leftover units by descending fractional remainder, breaking ties by ascending participant ID. Use exact integer arithmetic throughout. Return shares in ascending member-ID order. Include the percentages in that same order in both the created expense and its persisted ledger representation.

Keep all other baseline routes and behavior. Change only TypeScript in the target backend. The shared UI, unrelated profiles, and evaluator are outside this task.
