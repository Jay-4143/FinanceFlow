import { useState, useMemo, useCallback } from 'react';
import useStore from '../store/useStore';
import { searchTransactions, filterTransactions, sortTransactions, groupTransactions, formatCurrency, formatDate, exportToCSV, exportToJSON } from '../utils/helpers';
import { CATEGORIES } from '../data/mockData';
import { generateId } from '../utils/helpers';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import {
  Search, Filter, SortAsc, SortDesc, Plus, Trash2, Download,
  ChevronLeft, ChevronRight, Edit2, X, Calendar, Layers,
  CheckSquare, Square, FileText, FileJson, AlertCircle
} from 'lucide-react';

export default function Transactions() {
  const {
    transactions, role, filters, setFilters, resetFilters,
    searchQuery, setSearchQuery, sortBy, sortOrder, setSort,
    currentPage, itemsPerPage, setCurrentPage,
    groupBy, setGroupBy, selectedTransactions, toggleSelectTransaction,
    selectAllTransactions, clearSelection, bulkDeleteTransactions,
    addTransaction, updateTransaction, deleteTransaction,
    modal, openModal, closeModal, addToast, categories,
  } = useStore();

  const [showFilters, setShowFilters] = useState(false);
  const isAdmin = role === 'admin';

  // Process transactions
  const processed = useMemo(() => {
    let result = searchTransactions(transactions, searchQuery);
    result = filterTransactions(result, filters);
    result = sortTransactions(result, sortBy, sortOrder);
    return result;
  }, [transactions, searchQuery, filters, sortBy, sortOrder]);

  const totalPages = Math.ceil(processed.length / itemsPerPage);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processed.slice(start, start + itemsPerPage);
  }, [processed, currentPage, itemsPerPage]);

  const grouped = useMemo(() => {
    if (groupBy === 'none') return null;
    return groupTransactions(paginated, groupBy);
  }, [paginated, groupBy]);

  const catMap = useMemo(() => {
    const m = {};
    categories.forEach(c => { m[c.id] = c; });
    return m;
  }, [categories]);

  // Handlers
  const handleSort = (field) => {
    if (sortBy === field) {
      setSort(field, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(field, 'desc');
    }
  };

  const handleSelectAll = () => {
    if (selectedTransactions.length === paginated.length) {
      clearSelection();
    } else {
      selectAllTransactions(paginated.map(t => t.id));
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Delete ${selectedTransactions.length} selected transactions?`)) {
      bulkDeleteTransactions(selectedTransactions);
      clearSelection();
      addToast({ type: 'success', message: `${selectedTransactions.length} transactions deleted` });
    }
  };

  const handleExport = (format) => {
    if (format === 'csv') exportToCSV(processed, categories);
    else exportToJSON(processed);
    addToast({ type: 'success', message: `Exported ${processed.length} transactions as ${format.toUpperCase()}` });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(id);
      addToast({ type: 'success', message: 'Transaction deleted' });
    }
  };

  const handleSaveTransaction = (data) => {
    if (modal.data) {
      updateTransaction(modal.data.id, data);
      addToast({ type: 'success', message: 'Transaction updated' });
    } else {
      addTransaction({ ...data, id: generateId(), createdAt: new Date().toISOString() });
      addToast({ type: 'success', message: 'Transaction added' });
    }
    closeModal();
  };

  // Filter category toggle
  const toggleCategory = (catId) => {
    const cats = filters.categories.includes(catId)
      ? filters.categories.filter(c => c !== catId)
      : [...filters.categories, catId];
    setFilters({ ...filters, categories: cats });
  };

  const SortIcon = sortOrder === 'asc' ? SortAsc : SortDesc;

  const renderTransaction = (txn, i) => {
    const cat = catMap[txn.category];
    const isSelected = selectedTransactions.includes(txn.id);

    return (
      <div
        className={`txn-row animate-fade-in-up ${isSelected ? 'txn-row-selected' : ''}`}
        key={txn.id}
        style={{ animationDelay: `${i * 30}ms` }}
      >
        {isAdmin && (
          <button className="txn-checkbox" onClick={() => toggleSelectTransaction(txn.id)} aria-label="Select">
            {isSelected ? <CheckSquare size={18} className="text-primary" /> : <Square size={18} />}
          </button>
        )}

        <div className="txn-info">
          <div className="txn-desc">
            <span className="txn-title">{txn.description}</span>
            <span className="txn-date text-xs text-tertiary">{formatDate(txn.date)}</span>
          </div>
        </div>

        <div className="txn-category">
          <Badge color={cat?.color} icon={cat?.icon}>
            {cat?.name || txn.category}
          </Badge>
        </div>

        <div className="txn-meta">
          {txn.recurring && <span className="txn-recurring" title="Recurring">🔄</span>}
          <span className="txn-id text-xs text-tertiary font-mono">{txn.id}</span>
        </div>

        <div className={`txn-amount ${txn.type === 'income' ? 'txn-income' : 'txn-expense'}`}>
          {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
        </div>

        {isAdmin && (
          <div className="txn-actions">
            <button className="txn-action-btn" onClick={() => openModal('transaction', txn)} title="Edit">
              <Edit2 size={15} />
            </button>
            <button className="txn-action-btn txn-action-delete" onClick={() => handleDelete(txn.id)} title="Delete">
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p className="text-secondary">{processed.length} transactions found</p>
        </div>
        <div className="page-header-actions">
          {isAdmin && selectedTransactions.length > 0 && (
            <Button variant="danger" size="sm" icon={<Trash2 size={15} />} onClick={handleBulkDelete}>
              Delete ({selectedTransactions.length})
            </Button>
          )}

          <div className="export-dropdown">
            <Button variant="ghost" size="sm" icon={<Download size={15} />}>
              Export
            </Button>
            <div className="export-dropdown-menu">
              <button onClick={() => handleExport('csv')}><FileText size={14} /> CSV</button>
              <button onClick={() => handleExport('json')}><FileJson size={14} /> JSON</button>
            </div>
          </div>

          {isAdmin && (
            <Button variant="primary" size="sm" icon={<Plus size={15} />} onClick={() => openModal('transaction')}>
              Add Transaction
            </Button>
          )}

          {!isAdmin && (
            <Badge color="var(--warning-500)" icon={<AlertCircle size={12} />}>
              View Only Mode
            </Badge>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="txn-toolbar">
        <div className="txn-search">
          <Search size={16} className="txn-search-icon" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="txn-search-input"
            id="transaction-search"
          />
          {searchQuery && (
            <button className="txn-search-clear" onClick={() => setSearchQuery('')}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="txn-toolbar-right">
          <div className="txn-group-select">
            <Layers size={15} />
            <select value={groupBy} onChange={e => setGroupBy(e.target.value)}>
              <option value="none">No Grouping</option>
              <option value="day">By Day</option>
              <option value="week">By Week</option>
              <option value="month">By Month</option>
            </select>
          </div>

          <button
            className={`btn btn-ghost btn-sm ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={15} /> Filters
            {(filters.type !== 'all' || filters.categories.length > 0 || filters.dateFrom || filters.dateTo) && (
              <span className="filter-badge-dot" />
            )}
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="filter-panel animate-fade-in-up">
          <div className="filter-row">
            <div className="filter-group">
              <label>Type</label>
              <div className="filter-type-btns">
                {['all', 'income', 'expense'].map(type => (
                  <button
                    key={type}
                    className={`filter-type-btn ${filters.type === type ? 'active' : ''}`}
                    onClick={() => setFilters({ ...filters, type })}
                  >
                    {type === 'all' ? 'All' : type === 'income' ? 'Income' : 'Expense'}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label>Date Range</label>
              <div className="filter-date-row">
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={e => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="filter-input"
                />
                <span className="text-tertiary">to</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={e => setFilters({ ...filters, dateTo: e.target.value })}
                  className="filter-input"
                />
              </div>
            </div>

            <div className="filter-group">
              <label>Amount Range</label>
              <div className="filter-date-row">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.amountMin}
                  onChange={e => setFilters({ ...filters, amountMin: e.target.value })}
                  className="filter-input"
                />
                <span className="text-tertiary">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.amountMax}
                  onChange={e => setFilters({ ...filters, amountMax: e.target.value })}
                  className="filter-input"
                />
              </div>
            </div>
          </div>

          <div className="filter-group">
            <label>Categories</label>
            <div className="filter-categories">
              {CATEGORIES.map(c => (
                <button
                  key={c.id}
                  className={`filter-cat-btn ${filters.categories.includes(c.id) ? 'active' : ''}`}
                  onClick={() => toggleCategory(c.id)}
                  style={filters.categories.includes(c.id) ? { borderColor: c.color, background: `${c.color}15` } : {}}
                >
                  {c.icon} {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-actions">
            <Button variant="ghost" size="sm" onClick={resetFilters}>Clear All Filters</Button>
          </div>
        </div>
      )}

      {/* Transaction List */}
      <div className="txn-list">
        {/* Table Header */}
        <div className="txn-header">
          {isAdmin && (
            <button className="txn-checkbox" onClick={handleSelectAll} aria-label="Select all">
              {selectedTransactions.length === paginated.length && paginated.length > 0
                ? <CheckSquare size={18} /> : <Square size={18} />}
            </button>
          )}
          <button className="txn-header-col txn-info" onClick={() => handleSort('description')}>
            Description {sortBy === 'description' && <SortIcon size={14} />}
          </button>
          <button className="txn-header-col txn-category" onClick={() => handleSort('category')}>
            Category {sortBy === 'category' && <SortIcon size={14} />}
          </button>
          <span className="txn-header-col txn-meta">Details</span>
          <button className="txn-header-col txn-amount" onClick={() => handleSort('amount')}>
            Amount {sortBy === 'amount' && <SortIcon size={14} />}
          </button>
          {isAdmin && <span className="txn-header-col txn-actions">Actions</span>}
        </div>

        {paginated.length === 0 ? (
          <EmptyState
            title="No transactions found"
            description={searchQuery || filters.type !== 'all' ? 'Try adjusting your filters or search query.' : 'Start by adding your first transaction.'}
            action={isAdmin ? 'Add Transaction' : null}
            onAction={isAdmin ? () => openModal('transaction') : null}
          />
        ) : (
          <>
            {grouped ? (
              grouped.map(group => (
                <div key={group.label} className="txn-group">
                  <div className="txn-group-header">{group.label}</div>
                  {group.items.map((txn, i) => renderTransaction(txn, i))}
                </div>
              ))
            ) : (
              paginated.map((txn, i) => renderTransaction(txn, i))
            )}
          </>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <div className="pagination-pages">
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let page;
              if (totalPages <= 7) {
                page = i + 1;
              } else if (currentPage <= 4) {
                page = i + 1;
              } else if (currentPage >= totalPages - 3) {
                page = totalPages - 6 + i;
              } else {
                page = currentPage - 3 + i;
              }
              return (
                <button
                  key={page}
                  className={`pagination-page ${currentPage === page ? 'active' : ''}`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              );
            })}
          </div>
          <button
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Transaction Modal */}
      <Modal
        isOpen={modal.type === 'transaction'}
        onClose={closeModal}
        title={modal.data ? 'Edit Transaction' : 'Add Transaction'}
        size="md"
      >
        <TransactionForm
          initialData={modal.data}
          categories={categories}
          onSave={handleSaveTransaction}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  );
}

// --- Transaction Form ---
function TransactionForm({ initialData, categories, onSave, onCancel }) {
  const [form, setForm] = useState({
    description: initialData?.description || '',
    category: initialData?.category || 'food',
    amount: initialData?.amount || '',
    type: initialData?.type || 'expense',
    date: initialData?.date || new Date().toISOString().slice(0, 10),
    recurring: initialData?.recurring || false,
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Amount must be greater than 0';
    if (!form.date) errs.date = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      amount: Number(form.amount),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="txn-form">
      <div className="form-group">
        <label htmlFor="txn-type">Type</label>
        <div className="filter-type-btns">
          <button
            type="button"
            className={`filter-type-btn ${form.type === 'expense' ? 'active' : ''}`}
            onClick={() => setForm(f => ({ ...f, type: 'expense' }))}
          >Expense</button>
          <button
            type="button"
            className={`filter-type-btn ${form.type === 'income' ? 'active' : ''}`}
            onClick={() => setForm(f => ({ ...f, type: 'income' }))}
          >Income</button>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="txn-desc">Description</label>
        <input
          id="txn-desc"
          type="text"
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className={`form-input ${errors.description ? 'form-input-error' : ''}`}
          placeholder="e.g., Grocery shopping"
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="txn-amount">Amount (₹)</label>
          <input
            id="txn-amount"
            type="number"
            value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            className={`form-input ${errors.amount ? 'form-input-error' : ''}`}
            placeholder="0"
            min="1"
          />
          {errors.amount && <span className="form-error">{errors.amount}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="txn-date">Date</label>
          <input
            id="txn-date"
            type="date"
            value={form.date}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            className={`form-input ${errors.date ? 'form-input-error' : ''}`}
          />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="txn-category">Category</label>
        <select
          id="txn-category"
          value={form.category}
          onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
          className="form-input"
        >
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group form-checkbox-group">
        <label className="form-checkbox-label">
          <input
            type="checkbox"
            checked={form.recurring}
            onChange={e => setForm(f => ({ ...f, recurring: e.target.checked }))}
          />
          Recurring transaction
        </label>
      </div>

      <div className="form-actions">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" type="submit">
          {initialData ? 'Update' : 'Add'} Transaction
        </Button>
      </div>
    </form>
  );
}
