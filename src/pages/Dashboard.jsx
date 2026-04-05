import { useState, useEffect } from 'react';
import useStore from '../store/useStore';
import { getMonthlyData, getCategorySpending, getQuickStats } from '../data/mockData';
import { fetchWithDelay } from '../services/api';
import SummaryCards from '../components/Dashboard/SummaryCards';
import BalanceChart from '../components/Dashboard/BalanceChart';
import SpendingChart from '../components/Dashboard/SpendingChart';
import QuickStats from '../components/Dashboard/QuickStats';
import { SkeletonCard, SkeletonChart } from '../components/ui/Skeleton';

export default function Dashboard() {
  const transactions = useStore(s => s.transactions);
  const { setLoading, setError, loading, errors, addToast } = useStore();

  const [monthlyData, setMonthlyData] = useState(null);
  const [categorySpending, setCategorySpending] = useState(null);
  const [quickStats, setQuickStats] = useState(null);

  const loadData = async () => {
    setLoading('dashboard', true);
    setError('dashboard', null);

    try {
      const [monthly, spending, stats] = await Promise.all([
        fetchWithDelay(() => getMonthlyData(transactions), 'monthly data'),
        fetchWithDelay(() => getCategorySpending(transactions), 'category spending'),
        fetchWithDelay(() => getQuickStats(transactions), 'quick stats'),
      ]);

      setMonthlyData(monthly);
      setCategorySpending(spending);
      setQuickStats(stats);
    } catch (err) {
      setError('dashboard', err.message);
      addToast({ type: 'error', message: err.message });
    } finally {
      setLoading('dashboard', false);
    }
  };

  useEffect(() => {
    loadData();
  }, [transactions]);

  if (errors.dashboard) {
    return (
      <div className="page-container">
        <div className="error-state">
          <h3>Something went wrong</h3>
          <p>{errors.dashboard}</p>
          <button className="btn btn-primary btn-md" onClick={loadData}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="text-secondary">Your financial overview at a glance</p>
      </div>

      {loading.dashboard ? (
        <>
          <div className="summary-cards">
            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
          </div>
          <div className="charts-grid">
            <SkeletonChart />
            <SkeletonChart />
          </div>
        </>
      ) : (
        <>
          <SummaryCards monthlyData={monthlyData} quickStats={quickStats} />
          <div className="charts-grid">
            <BalanceChart data={monthlyData} />
            <SpendingChart data={categorySpending} />
          </div>
          <QuickStats quickStats={quickStats} />
        </>
      )}
    </div>
  );
}
