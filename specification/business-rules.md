# SplitBill baseline rules

Each group has a name and a three-letter uppercase currency code. All monetary values are positive integers in that currency's minor units. Amounts, cumulative expenses and cumulative settlements each cap at 1,000,000,000,000 per group so integer arithmetic stays exact.

An expense has a payer, a nonempty set of distinct participant IDs and a description. The payer and participants must belong to the group. Divide by the participant count, round down, and allocate one remaining unit at a time in lexicographic participant-ID order. The payer can be a participant. A positive balance means the group owes the member. A negative balance means the member owes the group. Balances always sum to zero.

A settlement transfers from a member with a negative balance to a distinct member with a positive balance. Its amount cannot exceed either outstanding balance. It records a bookkeeping entry. There are no payment services.

IDs are UUIDs. Timestamps are UTC ISO 8601. Records list in insertion order. Text is trimmed and must be 1–100 characters. Invalid payloads use 400, missing resources use 404 and conflicts with current balances or limits use 409. A failed write leaves the previous state intact.

Each backend keeps its own local snapshot. Restart preserves records. Demo reset replaces that backend's data with the same synthetic fixture. Run one server per snapshot. The default bind address is loopback.
