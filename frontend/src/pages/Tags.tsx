import { useEffect, useState } from 'react';
import { tagsApi } from '../api';
import { 
  PlusIcon, 
  TrashIcon, 
  TagIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function Tags() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    setIsLoading(true);
    try {
      const list = await tagsApi.list();
      setItems(list);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!name.trim()) return;
    try {
      await tagsApi.create({ name: name.trim() });
      setName('');
      setShowForm(false);
      await load();
    } catch (error) {
      console.error('Failed to create category:', error);
    }
  };

  const deleteCategory = async (id: number) => {
    if (confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) {
      try {
        await tagsApi.delete(id);
        await load();
      } catch (error) {
        console.error('Failed to delete category:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="main-content">
        <div className="content-header">
          <h1>Kategoriler</h1>
          <p>İşlem kategorilerinizi yönetin</p>
        </div>
        <div className="content-body">
          <div className="loading">
            <div className="loading-spinner"></div>
            Kategoriler yükleniyor...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="content-header">
        <h1>Kategoriler</h1>
        <p>İşlem kategorilerinizi görüntüleyin ve yönetin</p>
      </div>
      
      <div className="content-body">
        {/* Add Category Button */}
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
            Yeni Kategori Ekle
          </button>
        </motion.div>

        {/* Category Form */}
        {showForm && (
          <motion.div 
            className="form-container"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h3 style={{ marginBottom: '20px', fontSize: '1.125rem', fontWeight: 600 }}>Yeni Kategori</h3>
            
            <div className="form-grid">
              <div className="form-field">
                <label>Kategori Adı</label>
                <input 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Kategori adını girin"
                  onKeyDown={(e) => e.key === 'Enter' && create()}
                />
              </div>
            </div>
            
            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setName('');
                }}
              >
                İptal
              </button>
              <button 
                className="btn btn-primary"
                onClick={create}
                disabled={!name.trim()}
              >
                <PlusIcon width={16} height={16} />
                Kategori Ekle
              </button>
            </div>
          </motion.div>
        )}

        {/* Categories Grid */}
        <motion.div 
          style={{ marginTop: '24px' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {items.length === 0 ? (
            <div className="empty-state">
              <TagIcon />
              <h3>Henüz kategori yok</h3>
              <p>İlk kategorinizi ekleyerek başlayın.</p>
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
              gap: '16px' 
            }}>
              {items.map((item, index) => (
                <motion.div 
                  key={item.id}
                  className="dashboard-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '16px 20px'
                  }}
                >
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
                      <TagIcon width={16} height={16} />
                    </div>
                    <span style={{ fontWeight: 500, color: '#1f2937' }}>{item.name}</span>
                  </div>
                  
                  <button 
                    className="btn btn-danger"
                    style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                    onClick={() => deleteCategory(item.id)}
                  >
                    <TrashIcon width={14} height={14} />
                    Sil
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
} 