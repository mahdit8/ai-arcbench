# Acceptance cases

- In a fresh group create A and B. A pays 100 for both and B settles 20 to A. Replace the expense with a 70-unit charge paid by B for A alone. The expense keeps its ID and creation time. A owes 90, B is owed 90, and the recorded settlement stays the same.
- Reverse the edited expense. The original expense ID stays in history with a UTC `reversedAt` timestamp. With the prior settlement still recorded, A owes 20 and B is owed 20.
- Verify that editing or reversing the already reversed entry returns 409. Unknown groups and expenses return 404. Invalid replacement fields return 400. No rejected request changes the ledger.
- In a separate group fill the active expense cap. An edit exceeding the cap returns 409. Reverse the capped entry, then successfully record a new expense.
- Restart the backend and confirm history, net balances and the reversal marker persist. Run baseline acceptance and regression checks.
