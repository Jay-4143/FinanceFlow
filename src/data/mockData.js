import { subDays, subMonths, format, startOfMonth, endOfMonth, eachDayOfInterval, addDays } from 'date-fns';

// --- Categories ---
export const CATEGORIES = [
  { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#f59e0b' },
  { id: 'transport', name: 'Transport', icon: '🚗', color: '#6366f1' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#ec4899' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#8b5cf6' },
  { id: 'bills', name: 'Bills & Utilities', icon: '💡', color: '#14b8a6' },
  { id: 'healthcare', name: 'Healthcare', icon: '🏥', color: '#ef4444' },
  { id: 'education', name: 'Education', icon: '📚', color: '#06b6d4' },
  { id: 'salary', name: 'Salary', icon: '💰', color: '#10b981' },
  { id: 'freelance', name: 'Freelance', icon: '💼', color: '#84cc16' },
  { id: 'investment', name: 'Investment', icon: '📈', color: '#f97316' },
  { id: 'rent', name: 'Rent', icon: '🏠', color: '#e11d48' },
  { id: 'subscriptions', name: 'Subscriptions', icon: '📱', color: '#7c3aed' },
];

export const EXPENSE_CATEGORIES = CATEGORIES.filter(c => !['salary', 'freelance', 'investment'].includes(c.id));
export const INCOME_CATEGORIES = CATEGORIES.filter(c => ['salary', 'freelance', 'investment'].includes(c.id));

// --- Default Budgets ---
export const DEFAULT_BUDGETS = {
  food: 15000,
  transport: 5000,
  entertainment: 8000,
  shopping: 10000,
  bills: 12000,
  healthcare: 5000,
  education: 8000,
  rent: 20000,
  subscriptions: 3000,
};

// --- Transaction Descriptions ---
const EXPENSE_DESCRIPTIONS = {
  food: ['Swiggy Order', 'Zomato Delivery', 'Grocery Store', 'Restaurant Dinner', 'Café Coffee Day', 'McDonald\'s', 'Domino\'s Pizza', 'BigBasket Order', 'Street Food', 'Starbucks Coffee'],
  transport: ['Uber Ride', 'Ola Cab', 'Metro Card Recharge', 'Petrol Fill-up', 'Bus Pass', 'Rapido Bike', 'Parking Fee', 'Car Wash'],
  entertainment: ['Netflix Subscription', 'Movie Tickets PVR', 'Spotify Premium', 'Gaming Purchase', 'Concert Tickets', 'Book Purchase', 'Disney+ Hotstar'],
  shopping: ['Amazon Purchase', 'Flipkart Order', 'Myntra Fashion', 'Nike Store', 'Electronics Store', 'IKEA Furniture', 'Decathlon Sports', 'Lifestyle Store'],
  bills: ['Electricity Bill', 'Water Bill', 'Gas Bill', 'Internet Bill', 'Phone Recharge', 'DTH Recharge', 'Society Maintenance'],
  healthcare: ['Apollo Pharmacy', 'Doctor Consultation', 'Lab Tests', 'Health Insurance', 'Gym Membership', 'Medicine Order', 'Dental Checkup'],
  education: ['Udemy Course', 'Coursera Subscription', 'Book Purchase', 'Coaching Fee', 'Exam Fee', 'Stationery'],
  rent: ['Monthly Rent', 'House Rent'],
  subscriptions: ['iCloud Storage', 'GitHub Pro', 'Adobe Creative Cloud', 'YouTube Premium', 'Medium Membership', 'Notion Premium'],
};

const INCOME_DESCRIPTIONS = {
  salary: ['Monthly Salary', 'Salary Credit', 'Bonus Payment', 'Performance Bonus'],
  freelance: ['Freelance Project', 'Consulting Fee', 'Design Work', 'Web Development', 'Content Writing'],
  investment: ['Mutual Fund Returns', 'Stock Dividend', 'FD Interest', 'Savings Interest', 'Crypto Gains'],
};

// --- Helpers ---
function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateId() {
  return 'TXN' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
}

// --- Generate Transactions ---
export function generateTransactions(count = 120) {
  const transactions = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const isIncome = Math.random() < 0.25; // 25% are income
    const daysAgo = randomBetween(0, 365);
    const date = subDays(now, daysAgo);

    let category, description, amount;

    if (isIncome) {
      category = randomItem(INCOME_CATEGORIES);
      const descs = INCOME_DESCRIPTIONS[category.id] || ['Income'];
      description = randomItem(descs);

      if (category.id === 'salary') {
        amount = randomBetween(35000, 85000);
      } else if (category.id === 'freelance') {
        amount = randomBetween(5000, 50000);
      } else {
        amount = randomBetween(1000, 25000);
      }
    } else {
      category = randomItem(EXPENSE_CATEGORIES);
      const descs = EXPENSE_DESCRIPTIONS[category.id] || ['Expense'];
      description = randomItem(descs);

      if (category.id === 'rent') {
        amount = randomBetween(12000, 25000);
      } else if (category.id === 'bills') {
        amount = randomBetween(500, 8000);
      } else if (category.id === 'healthcare') {
        amount = randomBetween(200, 15000);
      } else if (category.id === 'shopping') {
        amount = randomBetween(500, 20000);
      } else if (category.id === 'food') {
        amount = randomBetween(100, 3000);
      } else if (category.id === 'education') {
        amount = randomBetween(500, 15000);
      } else {
        amount = randomBetween(100, 5000);
      }
    }

    const isRecurring = ['rent', 'bills', 'subscriptions', 'salary'].includes(category.id) && Math.random() < 0.6;

    transactions.push({
      id: generateId(),
      date: format(date, 'yyyy-MM-dd'),
      description,
      category: category.id,
      amount,
      type: isIncome ? 'income' : 'expense',
      recurring: isRecurring,
      createdAt: date.toISOString(),
    });
  }

  // Sort by date descending
  transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  return transactions;
}

// --- Monthly Summary Data (for charts) ---
export function getMonthlyData(transactions) {
  const months = [];
  const now = new Date();

  for (let i = 11; i >= 0; i--) {
    const date = subMonths(now, i);
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    const label = format(date, 'MMM yyyy');
    const shortLabel = format(date, 'MMM');

    const monthTxns = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= monthStart && d <= monthEnd;
    });

    const income = monthTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = monthTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    months.push({
      month: label,
      shortMonth: shortLabel,
      income,
      expenses,
      balance: income - expenses,
      transactionCount: monthTxns.length,
    });
  }

  // Compute running balance
  let runningBalance = 50000; // starting balance
  months.forEach(m => {
    runningBalance += m.balance;
    m.totalBalance = runningBalance;
  });

  return months;
}

// --- Category Spending ---
export function getCategorySpending(transactions) {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const currentMonthTxns = transactions.filter(t => {
    const d = new Date(t.date);
    return d >= monthStart && t.type === 'expense';
  });

  const spending = {};
  currentMonthTxns.forEach(t => {
    spending[t.category] = (spending[t.category] || 0) + t.amount;
  });

  return EXPENSE_CATEGORIES
    .map(c => ({
      name: c.name,
      id: c.id,
      value: spending[c.id] || 0,
      color: c.color,
      icon: c.icon,
    }))
    .filter(c => c.value > 0)
    .sort((a, b) => b.value - a.value);
}

// --- Quick Stats (current vs prev month) ---
export function getQuickStats(transactions) {
  const now = new Date();
  const curStart = startOfMonth(now);
  const prevStart = startOfMonth(subMonths(now, 1));
  const prevEnd = endOfMonth(subMonths(now, 1));

  const curTxns = transactions.filter(t => new Date(t.date) >= curStart);
  const prevTxns = transactions.filter(t => {
    const d = new Date(t.date);
    return d >= prevStart && d <= prevEnd;
  });

  const curIncome = curTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const curExpense = curTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const prevIncome = prevTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const prevExpense = prevTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const incomeChange = prevIncome > 0 ? ((curIncome - prevIncome) / prevIncome) * 100 : 0;
  const expenseChange = prevExpense > 0 ? ((curExpense - prevExpense) / prevExpense) * 100 : 0;
  const curSavings = curIncome - curExpense;
  const prevSavings = prevIncome - prevExpense;
  const savingsChange = prevSavings > 0 ? ((curSavings - prevSavings) / prevSavings) * 100 : 0;

  return {
    currentMonth: { income: curIncome, expenses: curExpense, savings: curSavings, txnCount: curTxns.length },
    previousMonth: { income: prevIncome, expenses: prevExpense, savings: prevSavings, txnCount: prevTxns.length },
    changes: {
      income: incomeChange,
      expenses: expenseChange,
      savings: savingsChange,
    },
  };
}
