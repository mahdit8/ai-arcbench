export const moneyLimit = 1_000_000_000_000;

export type Group = { id: string; name: string; currency: string; createdAt: string };
export type Member = { id: string; name: string };
export type Expense = {
  id: string;
  description: string;
  payerId: string;
  participantIds: string[];
  amount: number;
  shares: { memberId: string; amount: number }[];
  createdAt: string;
};
export type Settlement = {
  id: string;
  fromId: string;
  toId: string;
  amount: number;
  createdAt: string;
};
export type Balance = { memberId: string; amount: number };
export type GroupDetail = Group & {
  members: Member[];
  expenses: Expense[];
  settlements: Settlement[];
  balances: Balance[];
};
