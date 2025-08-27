import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { transactionsApi, categoriesApi, accountsApi } from '../api';
import { 
  PlusIcon, 
  TrashIcon, 
  CreditCardIcon,
  BanknotesIcon,
  CalendarIcon,
  TagIcon,
  BuildingLibraryIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function Transactions() {
  const [items, setItems] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ 
    amount: 0, 
    type: 2 as 1 | 2, 
    date: dayjs().format('YYYY-MM-DDTHH:mm'), 
    note: '', 
    accountId: undefined as number | undefined, 
    categoryId: undefined as number | undefined 
  });

  const load = async () => {
    setIsLoading(true);
    try {
      const [tx, cats, accs] = await Promise.all([
        transactionsApi.list({ pageSize: 100 }).then(res => res.items ?? res),
        categoriesApi.list(),
        accountsApi.list(),
      ]);
      setItems(tx);
      setCategories(cats);
      setAccounts(accs);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    if (form.amount <= 0) return;
    try {
      await transactionsApi.create(form);
      setForm({ 
        amount: 0, 
        type: 2, 
        date: dayjs().format('YYYY-MM-DDTHH:mm'), 
        note: '', 
        accountId: undefined, 
        categoryId: undefined 
      });
      setShowForm(false);
      await load();
    } catch (error) {
      console.error('Failed to create transaction:', error);
    }
  };

  const deleteTransaction = async (id: number) => {
    if (confirm('Bu işlemi silmek istediğinizden emin misiniz?')) {
      try {
        await transactionsApi.delete(id);
        await load();
      } catch (error) {
        console.error('Failed to delete transaction:', error);
      }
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

  if (isLoading) {
    return (
      <div className="main-content">
        <div className="content-header">
          <h1>İşlemler</h1>
          <p>Finansal işlemlerinizi yönetin</p>
        </div>
        <div className="content-body">
          <div className="loading">
            <div className="loading-spinner"></div>
            İşlemler yükleniyor...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="content-header">
        <h1>İşlemler</h1>
        <p>Finansal işlemlerinizi görüntüleyin ve yönetin</p>
      </div>
      
      <div className="content-body">
        {/* Add Transaction Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            <PlusIcon width={20} height={20} />
            Yeni İşlem Ekle
          </button>
        </motion.div>

        {/* Transaction Form */}
        {showForm && (
          <motion.div 
            className="form-container"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h3 style={{ marginBottom: '20px', fontSize: '1.125rem', fontWeight: 600 }}>Yeni İşlem</h3>
            
            <div className="form-grid">
              <div className="form-field">
                <label>Tutar</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={form.amount} 
                  onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })} 
                  placeholder="0.00" 
                />
              </div>
              
              <div className="form-field">
                <label>Tip</label>
                <select 
                  value={form.type} 
                  onChange={(e) => setForm({ ...form, type: parseInt(e.target.value) as 1 | 2 })}
                >
                  <option value={2}>Gider</option>
                  <option value={1}>Gelir</option>
                </select>
              </div>
              
              <div className="form-field">
                <label>Tarih</label>
                <input 
                  type="datetime-local" 
                  value={form.date} 
                  onChange={(e) => setForm({ ...form, date: e.target.value })} 
                />
              </div>
              
              <div className="form-field">
                <label>Hesap</label>
                <select 
                  value={form.accountId ?? ''} 
                  onChange={(e) => setForm({ ...form, accountId: e.target.value ? parseInt(e.target.value) : undefined })}
                >
                  <option value="">Hesap Seçin</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-field">
                <label>Kategori</label>
                <select 
                  value={form.categoryId ?? ''} 
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value ? parseInt(e.target.value) : undefined })}
                >
                  <option value="">Kategori Seçin</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-field">
                <label>Not</label>
                <input 
                  value={form.note} 
                  onChange={(e) => setForm({ ...form, note: e.target.value })} 
                  placeholder="İsteğe bağlı not" 
                />
              </div>
            </div>
            
            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowForm(false)}
              >
                İptal
              </button>
              <button 
                className="btn btn-primary"
                onClick={create}
                disabled={form.amount <= 0}
              >
                <PlusIcon width={16} height={16} />
                İşlem Ekle
              </button>
            </div>
          </motion.div>
        )}

        {/* Transactions Table */}
        <motion.div 
          className="table-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="table-header">
            <div className="table-title">İşlem Listesi</div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              Toplam {items.length} işlem
            </div>
          </div>
          
          {items.length === 0 ? (
            <div className="empty-state">
              <CreditCardIcon />
              <h3>Henüz işlem yok</h3>
              <p>İlk işleminizi ekleyerek başlayın.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Hesap</th>
                  <th>Kategori</th>
                  <th>Tip</th>
                  <th>Tutar</th>
                  <th>Not</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {items.map((t, index) => (
                  <motion.tr 
                    key={t.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CalendarIcon width={16} height={16} style={{ color: '#6b7280' }} />
                        {dayjs(t.date).format('DD.MM.YYYY')}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BuildingLibraryIcon width={16} height={16} style={{ color: '#6b7280' }} />
                        {t.accountName ?? '-'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TagIcon width={16} height={16} style={{ color: '#6b7280' }} />
                        {t.categoryName ?? '-'}
                      </div>
                    </td>
                    <td>
                      <span 
                        className={`amount ${t.type === 1 ? 'income' : 'expense'}`}
                        style={{ 
                          padding: '4px 8px', 
                          borderRadius: '6px', 
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          background: t.type === 1 ? '#dcfce7' : '#fef2f2'
                        }}
                      >
                        {t.type === 1 ? 'Gelir' : 'Gider'}
                      </span>
                    </td>
                    <td className={`amount ${t.type === 1 ? 'income' : 'expense'}`}>
                      {formatCurrency(t.amount)}
                    </td>
                    <td>{t.note ?? '-'}</td>
                    <td>
                      <button 
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        onClick={() => deleteTransaction(t.id)}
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