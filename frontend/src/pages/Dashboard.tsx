import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { reportsApi } from '../api';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts';
import { 
  ArrowTrendingUpIcon, 
  ArrowTrendingDownIcon, 
  BanknotesIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function Dashboard() {
  const [summary, setSummary] = useState<any[]>([]);
  const [cashflow, setCashflow] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const year = dayjs().year();
  const month = dayjs().month() + 1;
  const from = dayjs().startOf('month').format('YYYY-MM-DD');
  const to = dayjs().endOf('month').format('YYYY-MM-DD');

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [sum, cf] = await Promise.all([
          reportsApi.summary(year, month),
          reportsApi.cashflow(from, to, 'day'),
        ]);
        setSummary(sum);
        setCashflow(cf);
      } catch (e) {
        console.warn('Failed to load dashboard data', e);
        setSummary([]);
        setCashflow([]);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const expenseData = summary.filter(s => s.type === 2).map((s: any) => ({ 
    name: s.category, 
    value: Math.abs(s.total) 
  }));

  const incomeData = summary.filter(s => s.type === 1).map((s: any) => ({ 
    name: s.category, 
    value: s.total 
  }));

  const totalIncome = summary.filter(s => s.type === 1).reduce((sum, s) => sum + s.total, 0);
  const totalExpense = summary.filter(s => s.type === 2).reduce((sum, s) => sum + Math.abs(s.total), 0);
  const netAmount = totalIncome - totalExpense;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="main-content">
        <div className="content-header">
          <h1>Dashboard</h1>
          <p>Finansal durumunuzu takip edin</p>
        </div>
        <div className="content-body">
          <div className="loading">
            <div className="loading-spinner"></div>
            Veriler yükleniyor...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="content-header">
        <h1>Dashboard</h1>
        <p>{dayjs().format('MMMM YYYY')} - Finansal durumunuzu takip edin</p>
      </div>
      
      <div className="content-body">
        {/* Summary Cards */}
        <div className="dashboard-grid">
          <motion.div 
            className="dashboard-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card-header">
              <div className="card-title">Toplam Gelir</div>
              <div className="card-icon income">
                <ArrowTrendingUpIcon width={20} height={20} />
              </div>
            </div>
            <div className="card-value">{formatCurrency(totalIncome)}</div>
            <div className="card-change positive">
              <ArrowUpIcon width={16} height={16} style={{ display: 'inline', marginRight: 4 }} />
              Bu ay
            </div>
          </motion.div>

          <motion.div 
            className="dashboard-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="card-header">
              <div className="card-title">Toplam Gider</div>
              <div className="card-icon expense">
                <ArrowTrendingDownIcon width={20} height={20} />
              </div>
            </div>
            <div className="card-value">{formatCurrency(totalExpense)}</div>
            <div className="card-change negative">
              <ArrowDownIcon width={16} height={16} style={{ display: 'inline', marginRight: 4 }} />
              Bu ay
            </div>
          </motion.div>

          <motion.div 
            className="dashboard-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="card-header">
              <div className="card-title">Net Durum</div>
              <div className="card-icon balance">
                <BanknotesIcon width={20} height={20} />
              </div>
            </div>
            <div className="card-value" style={{ color: netAmount >= 0 ? '#10b981' : '#ef4444' }}>
              {formatCurrency(netAmount)}
            </div>
            <div className="card-change" style={{ color: netAmount >= 0 ? '#10b981' : '#ef4444' }}>
              {netAmount >= 0 ? 'Pozitif' : 'Negatif'} bakiye
            </div>
          </motion.div>
        </div>

        {/* Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
          {/* Expense Pie Chart */}
          {expenseData.length > 0 && (
            <motion.div 
              className="chart-container"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="chart-title">Gider Dağılımı</div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie 
                    data={expenseData} 
                    cx="50%" 
                    cy="50%" 
                    outerRadius={80} 
                    dataKey="value" 
                    label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {expenseData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Income Pie Chart */}
          {incomeData.length > 0 && (
            <motion.div 
              className="chart-container"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="chart-title">Gelir Dağılımı</div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie 
                    data={incomeData} 
                    cx="50%" 
                    cy="50%" 
                    outerRadius={80} 
                    dataKey="value" 
                    label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {incomeData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </div>

        {/* Cashflow Chart */}
        {cashflow.length > 0 && (
          <motion.div 
            className="chart-container"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="chart-title">Nakit Akışı (Bu Ay)</div>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={cashflow}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="period" 
                  tickFormatter={(v) => dayjs(v).format('DD/MM')}
                  stroke="#6b7280"
                />
                <YAxis 
                  tickFormatter={(value) => formatCurrency(value)}
                  stroke="#6b7280"
                />
                <Tooltip 
                  labelFormatter={(v) => dayjs(v).format('DD MMMM YYYY')}
                  formatter={(value) => [formatCurrency(Number(value)), 'Net']}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="net" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  name="Net Nakit Akışı"
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Empty State */}
        {summary.length === 0 && cashflow.length === 0 && (
          <motion.div 
            className="empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <BanknotesIcon />
            <h3>Henüz veri yok</h3>
            <p>Dashboard'da görüntülenecek finansal verileriniz bulunmuyor. İşlemler ekleyerek başlayın.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
} 