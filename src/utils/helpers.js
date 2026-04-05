import { format, parseISO, startOfWeek, startOfMonth, isValid } from 'date-fns';

// --- Currency Formatting ---
export function formatCurrency(amount, showSign = false) {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));

  if (showSign && amount > 0) return '+' + formatted;
  if (showSign && amount < 0) return '-' + formatted;
  return formatted;
}

export function formatCompact(amount) {
  if (Math.abs(amount) >= 100000) {
    return '₹' + (amount / 100000).toFixed(1) + 'L';
  }
  if (Math.abs(amount) >= 1000) {
    return '₹' + (amount / 1000).toFixed(1) + 'K';
  }
  return '₹' + amount;
}

// --- Date Formatting ---
export function formatDate(dateStr) {
  try {
    const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    if (!isValid(date)) return dateStr;
    return format(date, 'dd MMM yyyy');
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr) {
  try {
    const date = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    if (!isValid(date)) return dateStr;
    return format(date, 'dd MMM');
  } catch {
    return dateStr;
  }
}

// --- Percentage Formatting ---
export function formatPercentage(value, decimals = 1) {
  return (value >= 0 ? '+' : '') + value.toFixed(decimals) + '%';
}

// --- CSV Export ---
export function exportToCSV(transactions, categories) {
  const catMap = {};
  categories.forEach(c => { catMap[c.id] = c.name; });

  const headers = ['Transaction ID', 'Date', 'Description', 'Category', 'Type', 'Amount (₹)', 'Recurring'];
  const rows = transactions.map(t => [
    t.id,
    t.date,
    `"${t.description}"`,
    catMap[t.category] || t.category,
    t.type,
    t.type === 'expense' ? -t.amount : t.amount,
    t.recurring ? 'Yes' : 'No',
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  downloadFile(csv, 'transactions.csv', 'text/csv');
}

// --- JSON Export ---
export function exportToJSON(transactions) {
  const json = JSON.stringify(transactions, null, 2);
  downloadFile(json, 'transactions.json', 'application/json');
}

// --- Download Helper ---
function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// --- Chart PNG Export ---
export function exportChartAsPNG(chartRef, filename = 'chart.png') {
  if (!chartRef?.current) return;
  const svg = chartRef.current.querySelector('svg');
  if (!svg) return;

  const svgData = new XMLSerializer().serializeToString(svg);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();

  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    canvas.width = img.width * 2;
    canvas.height = img.height * 2;
    ctx.scale(2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);

    canvas.toBlob(blob => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  };
  img.src = url;
}

// --- Search Filter ---
export function searchTransactions(transactions, query) {
  if (!query || !query.trim()) return transactions;
  const q = query.toLowerCase().trim();
  return transactions.filter(t =>
    t.description.toLowerCase().includes(q) ||
    t.category.toLowerCase().includes(q) ||
    t.id.toLowerCase().includes(q) ||
    t.amount.toString().includes(q)
  );
}

// --- Filter Transactions ---
export function filterTransactions(transactions, filters) {
  let result = [...transactions];

  if (filters.type && filters.type !== 'all') {
    result = result.filter(t => t.type === filters.type);
  }

  if (filters.categories && filters.categories.length > 0) {
    result = result.filter(t => filters.categories.includes(t.category));
  }

  if (filters.dateFrom) {
    result = result.filter(t => t.date >= filters.dateFrom);
  }

  if (filters.dateTo) {
    result = result.filter(t => t.date <= filters.dateTo);
  }

  if (filters.amountMin !== undefined && filters.amountMin !== null && filters.amountMin !== '') {
    result = result.filter(t => t.amount >= Number(filters.amountMin));
  }

  if (filters.amountMax !== undefined && filters.amountMax !== null && filters.amountMax !== '') {
    result = result.filter(t => t.amount <= Number(filters.amountMax));
  }

  return result;
}

// --- Sort Transactions ---
export function sortTransactions(transactions, sortBy, sortOrder) {
  return [...transactions].sort((a, b) => {
    let cmp = 0;
    switch (sortBy) {
      case 'date':
        cmp = new Date(a.date) - new Date(b.date);
        break;
      case 'amount':
        cmp = a.amount - b.amount;
        break;
      case 'category':
        cmp = a.category.localeCompare(b.category);
        break;
      case 'description':
        cmp = a.description.localeCompare(b.description);
        break;
      default:
        cmp = new Date(a.date) - new Date(b.date);
    }
    return sortOrder === 'asc' ? cmp : -cmp;
  });
}

// --- Group Transactions ---
export function groupTransactions(transactions, groupBy) {
  const groups = {};

  transactions.forEach(t => {
    let key;
    const date = parseISO(t.date);

    switch (groupBy) {
      case 'day':
        key = format(date, 'dd MMM yyyy');
        break;
      case 'week':
        key = 'Week of ' + format(startOfWeek(date, { weekStartsOn: 1 }), 'dd MMM yyyy');
        break;
      case 'month':
        key = format(date, 'MMMM yyyy');
        break;
      default:
        key = 'All';
    }

    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  });

  return Object.entries(groups).map(([label, items]) => ({ label, items }));
}

// --- Generate Transaction ID ---
export function generateId() {
  return 'TXN' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
}
