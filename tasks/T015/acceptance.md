# Acceptance cases

- Create an expense of 99 with payer A, A and B as participants, and description `Train`. Submit it again with participant order reversed and surrounding spaces in the description. Expect 409 and only one stored expense.
- Each independent change to payer, amount, participant set or description should allow a new expense when it validates. Include `train` alongside `Train` to test case sensitivity.
- Create the same amount and description for independently created members in another group. Confirm the second group can post its own expense.
- Race two matching new requests in a fresh group. Require one 201, one 409 and the ledger of one charge. Restart the backend and confirm an identical request still returns 409.
- Submit invalid input, including a duplicate participant ID, and expect 400. Run baseline regression checks.
