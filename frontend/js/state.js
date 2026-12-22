export const CATEGORY_COLORS = {
  Food: '#e8833a', Groceries: '#5fae3b', Transport: '#3a8fe8', Fuel: '#5b6fd6', Rent: '#8a5fd6',
  Bills: '#d6a21f', Recharge: '#1fb5c9', Shopping: '#d6559a', Health: '#e5484d', Movies: '#b5651d',
  Entertainment: '#2f9e8f', Travel: '#0ea5e9', Education: '#4f7cac', Gifts: '#ef7d9a', Other: '#7d8b90'
};
export const CATEGORIES = Object.keys(CATEGORY_COLORS);
export const PAYMENTS = ['Cash', 'UPI', 'Card', 'Bank transfer'];
export const INCOME_SOURCES = ['Salary', 'Bonus', 'Freelance', 'Gift', 'Other'];
export const SAVING_KINDS = ['Emergency fund', 'Investment', 'Fixed deposit', 'Gold', 'Goal', 'Other'];

export const state = {
  token: localStorage.getItem('token'),
  user: null,
  expenses: [],
  incomes: [],
  savings: [],
  summary: null,
  editingId: null,
  editingIncomeId: null,
  editingSavingId: null,
  firstLoad: true
};
