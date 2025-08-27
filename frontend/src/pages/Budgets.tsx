import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { budgetsApi, categoriesApi, reportsApi, type Budget } from '../api';
import { 
  PlusIcon, 
  TrashIcon, 
  ChevronLeftIcon,
  ChevronRightIcon,
  DocumentDuplicateIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

type BudgetRow = {
  id?: number;
  categoryId: number;
  category: string;
  amount: number;
  actual: number;
};

export default function Budgets() {
  const [cursor, setCursor] = useState(dayjs().startOf('month'));
  const [rows, setRows] = useState<BudgetRow[]>([]);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState<{ categoryId: number | ''; amount: number }>({ categoryId: '', amount: 0 });
  const [showForm, setShowForm] = useState(false);

  const ym = useMemo(() => ({ year: cursor.year(), month: cursor.month() + 1 }), [cursor]);

  const load = async () => {
    setLoading(true);
    try {
      const [list, bva, cats] = await Promise.all([
        budgetsApi.list(ym.year, ym.month),
        reportsApi.budgetVsActual(ym.year, ym.month),
        categoriesApi.list(),
      ]);

      setCategories(cats.map((c: any) => ({ id: c.id, name: c.name })));

      const byCat = new Map<number, Budget>();
      list.forEach((b) => byCat.set(b.categoryId, b));

      const mapped: BudgetRow[] = (bva as any[]).map((x) => {
        const b = [...byCat.values()].find((bb) => categories.find((c) => c.id === bb.categoryId)?.name === x.category);
        const fromCat = categories.find((c) => c.name === x.category);
        const id = b?.id ?? (fromCat ? byCat.get(fromCat.id)?.id : undefined);
        const categoryId = b?.categoryId ?? fromCat?.id ?? 0;
        return { id, categoryId, category: x.category, amount: x.budget ?? 0, actual: x.actual ?? 0 } as BudgetRow;
      });

      list.forEach((b) => {
        if (!mapped.some((m) => m.categoryId === b.categoryId)) {
          const name = cats.find((c: any) => c.id === b.categoryId)?.name ?? 'Unknown';
          mapped.push({ id: b.id, categoryId: b.categoryId, category: name, amount: b.amount, actual: 0 });
        }
      });

      mapped.sort((a, b) => a.category.localeCompare(b.category));
      setRows(mapped);
    } catch (e) {
      console.error('Failed to load budgets:', e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [ym.year, ym.month]);

  const pct = (actual: number, budget: number) => {
    if (budget <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((Math.abs(actual) / budget) * 100)));
  };

  const onCreate = async () => {
    if (!creating.categoryId || creating.amount <= 0) return;
    const cat = categories.find((c) => c.id === creating.categoryId);
    const optimistic: BudgetRow = { categoryId: creating.categoryId as number, category: cat?.name ?? 'Unknown', amount: creating.amount, actual: 0 };
    setRows((r) => [...r, optimistic]);
    setCreating({ categoryId: '', amount: 0 });
    setShowForm(false);
    try {
      const saved = await budgetsApi.create({ categoryId: optimistic.categoryId, year: ym.year, month: ym.month, amount: optimistic.amount });
      setRows((r) => r.map((x) => (x === optimistic ? { ...x, id: saved.id } : x)));
    } catch (e) {
      setRows((r) => r.filter((x) => x !== optimistic));
      console.error('Failed to create budget:', e);
    }
  };

  const onUpdate = async (row: BudgetRow, newAmount: number) => {
    if (!row.id) return;
    const prev = row.amount;
    setRows((r) => r.map((x) => (x.id === row.id ? { ...x, amount: newAmount } : x)));
    try {
      await budgetsApi.update(row.id, { amount: newAmount });
    } catch (e) {
      setRows((r) => r.map((x) => (x.id === row.id ? { ...x, amount: prev } : x)));
      console.error('Failed to update budget:', e);
    }
  };

  const onDelete = async (row: BudgetRow) => {
    if (!row.id) return;
    if (!confirm('Bu bütçeyi silmek istediğinizden emin misiniz?')) return;
    
    const prev = rows;
    setRows((r) => r.filter((x) => x.id !== row.id));
    try {
      await budgetsApi.delete(row.id);
    } catch (e) {
      setRows(prev);
      console.error('Failed to delete budget:', e);
    }
  };

  const rollover = async () => {
    const prevMonth = cursor.subtract(1, 'month');
    try {
      const prev = await budgetsApi.list(prevMonth.year(), prevMonth.month() + 1);
      if (!prev.length) {
        alert('Kopyalanacak önceki bütçe bulunamadı');
        return;
      }
      
      const optimisticRows: BudgetRow[] = prev.map((b) => {
        const name = categories.find((c) => c.id === b.categoryId)?.name ?? 'Unknown';
        return { categoryId: b.categoryId, category: name, amount: b.amount, actual: 0 };
      });
      setRows((r) => [...r, ...optimisticRows]);
      await Promise.all(prev.map((b) => budgetsApi.create({ categoryId: b.categoryId, year: ym.year, month: ym.month, amount: b.amount })));
      await load();
    } catch (e) {
      console.error('Failed to rollover budgets:', e);
      await load();
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="main-content">
        <div className="content-header">
          <h1>Bütçeler</h1>
          <p>Aylık bütçelerinizi yönetin</p>
        </div>
        <div className="content-body">
          <div className="loading">
            <div className="loading-spinner"></div>
            Bütçeler yükleniyor...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="content-header">
        <h1>Bütçeler</h1>
        <p>Aylık bütçelerinizi görüntüleyin ve yönetin</p>
      </div>
      
      <div className="content-body">
        {/* Month Navigation */}
        <motion.div 
          className="dashboard-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setCursor(cursor.subtract(1, 'month'))}
              >
                <ChevronLeftIcon width={20} height={20} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CalendarIcon width={20} height={20} style={{ color: '#6b7280' }} />
                <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                  {cursor.format('MMMM YYYY')}
                </span>
              </div>
              <button 
                className="btn btn-secondary"
                onClick={() => setCursor(cursor.add(1, 'month'))}
              >
                <ChevronRightIcon width={20} height={20} />
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                className="btn btn-secondary"
                onClick={rollover}
              >
                <DocumentDuplicateIcon width={16} height={16} />
                Önceki Aydan Kopyala
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowForm(!showForm)}
              >
                <PlusIcon width={16} height={16} />
                Yeni Bütçe
              </button>
            </div>
          </div>
        </motion.div>

        {/* Create Budget Form */}
        {showForm && (
          <motion.div 
            className="form-container"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h3 style={{ marginBottom: '20px', fontSize: '1.125rem', fontWeight: 600 }}>Yeni Bütçe</h3>
            
            <div className="form-grid">
              <div className="form-field">
                <label>Kategori</label>
                <select
                  value={creating.categoryId}
                  onChange={(e) => setCreating((f) => ({ ...f, categoryId: e.target.value ? parseInt(e.target.value) : '' }))}
                >
                  <option value="">Kategori seçin</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-field">
                <label>Bütçe Tutarı</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={creating.amount}
                  onChange={(e) => setCreating((f) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>
            
            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setCreating({ categoryId: '', amount: 0 });
                }}
              >
                İptal
              </button>
              <button 
                className="btn btn-primary"
                onClick={onCreate}
                disabled={!creating.categoryId || creating.amount <= 0}
              >
                <PlusIcon width={16} height={16} />
                Bütçe Ekle
              </button>
            </div>
          </motion.div>
        )}

        {/* Budgets Table */}
        <motion.div 
          className="table-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="table-header">
            <div className="table-title">Bütçe Listesi</div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              {rows.length} bütçe
            </div>
          </div>
          
          {rows.length === 0 ? (
            <div className="empty-state">
              <CalendarIcon />
              <h3>Henüz bütçe yok</h3>
              <p>İlk bütçenizi ekleyerek başlayın.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Kategori</th>
                  <th>Bütçe</th>
                  <th>Gerçekleşen</th>
                  <th>İlerleme</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <motion.tr 
                    key={(row.id ?? 'new') + '-' + row.categoryId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td>
                      <span style={{ fontWeight: 500 }}>{row.category}</span>
                    </td>
                    <td>
                      <input
                        type="number"
                        style={{
                          width: '120px',
                          textAlign: 'right',
                          padding: '8px 12px',
                          border: '2px solid #e5e7eb',
                          borderRadius: '8px',
                          fontSize: '0.875rem'
                        }}
                        value={row.amount}
                        onChange={(e) => onUpdate(row, parseFloat(e.target.value) || 0)}
                      />
                    </td>
                    <td className="amount expense">
                      {formatCurrency(Math.abs(row.actual))}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ 
                          height: '8px', 
                          background: '#e5e7eb', 
                          borderRadius: '4px', 
                          overflow: 'hidden' 
                        }}>
                          <div 
                            style={{ 
                              height: '100%', 
                              width: `${pct(row.actual, row.amount)}%`,
                              background: pct(row.actual, row.amount) < 80 ? '#10b981' : 
                                         pct(row.actual, row.amount) < 100 ? '#f59e0b' : '#ef4444'
                            }} 
                          />
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                          {pct(row.actual, row.amount)}%
                        </div>
                      </div>
                    </td>
                    <td>
                      <button 
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        onClick={() => onDelete(row)}
                      >
                        <TrashIcon width={14} height={14} />
                        Sil
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      </div>
    </div>
  );
}

