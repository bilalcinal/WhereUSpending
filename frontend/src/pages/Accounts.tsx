import { useEffect, useState } from 'react';
import type { Account } from '../api';
import { accountsApi } from '../api';
import { 
  PlusIcon, 
  TrashIcon, 
  ArchiveBoxIcon,
  BanknotesIcon,
  BuildingLibraryIcon,
  CreditCardIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function Accounts() {
  const [items, setItems] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', type: 1, currency: 'TRY', openingBalance: 0 });

  const load = async () => {
    setIsLoading(true);
    try {
      const list = await accountsApi.list();
      setItems(list);
    } catch (error) {
      console.error('Failed to load accounts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.name.trim()) return;
    try {
      await accountsApi.create(form);
      setForm({ name: '', type: 1, currency: 'TRY', openingBalance: 0 });
      setShowForm(false);
      await load();
    } catch (error) {
      console.error('Failed to create account:', error);
    }
  };

  const archiveAccount = async (id: number) => {
    if (confirm('Bu hesabı arşivlemek istediğinizden emin misiniz?')) {
      try {
        await accountsApi.archive(id);
        await load();
      } catch (error) {
        console.error('Failed to archive account:', error);
      }
    }
  };

  const deleteAccount = async (id: number) => {
    if (confirm('Bu hesabı kalıcı olarak silmek istediğinizden emin misiniz?')) {
      try {
        await accountsApi.delete(id);
        await load();
      } catch (error) {
        console.error('Failed to delete account:', error);
      }
    }
  };

  const getAccountTypeIcon = (type: number) => {
    switch (type) {
      case 1: return <BanknotesIcon width={20} height={20} />;
      case 2: return <BuildingLibraryIcon width={20} height={20} />;
      case 3: return <CreditCardIcon width={20} height={20} />;
      default: return <BanknotesIcon width={20} height={20} />;
    }
  };

  const getAccountTypeName = (type: number) => {
    switch (type) {
      case 1: return 'Nakit';
      case 2: return 'Banka';
      case 3: return 'Kart';
      default: return 'Bilinmiyor';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="main-content">
        <div className="content-header">
          <h1>Hesaplar</h1>
          <p>Finansal hesaplarınızı yönetin</p>
        </div>
        <div className="content-body">
          <div className="loading">
            <div className="loading-spinner"></div>
            Hesaplar yükleniyor...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="content-header">
        <h1>Hesaplar</h1>
        <p>Finansal hesaplarınızı görüntüleyin ve yönetin</p>
      </div>
      
      <div className="content-body">
        {/* Add Account Button */}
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
            Yeni Hesap Ekle
          </button>
        </motion.div>

        {/* Account Form */}
        {showForm && (
          <motion.div 
            className="form-container"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h3 style={{ marginBottom: '20px', fontSize: '1.125rem', fontWeight: 600 }}>Yeni Hesap</h3>
            
            <div className="form-grid">
              <div className="form-field">
                <label>Hesap Adı</label>
                <input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  placeholder="Hesap adını girin" 
                />
              </div>
              
              <div className="form-field">
                <label>Hesap Tipi</label>
                <select 
                  value={form.type} 
                  onChange={(e) => setForm({ ...form, type: parseInt(e.target.value) })}
                >
                  <option value={1}>Nakit</option>
                  <option value={2}>Banka</option>
                  <option value={3}>Kart</option>
                </select>
              </div>
              
              <div className="form-field">
                <label>Para Birimi</label>
                <input 
                  value={form.currency} 
                  onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase().slice(0,3) })} 
                  placeholder="TRY" 
                />
              </div>
              
              <div className="form-field">
                <label>Başlangıç Bakiyesi</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={form.openingBalance} 
                  onChange={(e) => setForm({ ...form, openingBalance: parseFloat(e.target.value) || 0 })} 
                  placeholder="0.00" 
                />
              </div>
            </div>
            
            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setForm({ name: '', type: 1, currency: 'TRY', openingBalance: 0 });
                }}
              >
                İptal
              </button>
              <button 
                className="btn btn-primary"
                onClick={create}
                disabled={!form.name.trim()}
              >
                <PlusIcon width={16} height={16} />
                Hesap Ekle
              </button>
            </div>
          </motion.div>
        )}

        {/* Accounts Table */}
        <motion.div 
          className="table-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="table-header">
            <div className="table-title">Hesap Listesi</div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              Toplam {items.length} hesap
            </div>
          </div>
          
          {items.length === 0 ? (
            <div className="empty-state">
              <BanknotesIcon />
              <h3>Henüz hesap yok</h3>
              <p>İlk hesabınızı ekleyerek başlayın.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Hesap Adı</th>
                  <th>Tip</th>
                  <th>Para Birimi</th>
                  <th>Başlangıç Bakiyesi</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {items.map((account, index) => (
                  <motion.tr 
                    key={account.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white'
                        }}>
                          {getAccountTypeIcon(account.type)}
                        </div>
                        <span style={{ fontWeight: 500 }}>{account.name}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '6px', 
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        background: '#f3f4f6',
                        color: '#374151'
                      }}>
                        {getAccountTypeName(account.type)}
                      </span>
                    </td>
                    <td>{account.currency}</td>
                    <td className="amount">
                      {formatCurrency(account.openingBalance, account.currency)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                          onClick={() => archiveAccount(account.id)}
                        >
                          <ArchiveBoxIcon width={14} height={14} />
                          Arşivle
                        </button>
                        <button 
                          className="btn btn-danger"
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                          onClick={() => deleteAccount(account.id)}
                        >
                          <TrashIcon width={14} height={14} />
                          Sil
                        </button>
                      </div>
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