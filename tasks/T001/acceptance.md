# Acceptance cases

- Create three members and order their IDs as A, B and C. Submit an 11-unit expense with participation in C, B, A order and weights A=5,000, B=2,500, C=2,500 in a different order. A, B and C receive 5, 3 and 3. Pay with A and confirm balances are A=6, B=−3 and C=−3.
- Submit a one-unit expense with weights A=5,000 and B=5,000. A receives one and B receives zero. Include both shares.
- Split 999,999,999,999 units in a fresh group with A=3,333 and B=6,667. Both shares follow integer arithmetic, and the sum is exactly the amount. Check the result against an independent arbitrary-precision computation.
- Reject incomplete, extra, duplicate, foreign, zero, fractional and out-of-range percentages. Reject incorrect totals and malformed percentage collections. The expense count and balances stay intact after each rejection.
- Reopen persisted data after restarting the target. Confirm percentages, shares and balances match. Run baseline equal-split and regression checks.
