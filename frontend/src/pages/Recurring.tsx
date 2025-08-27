import { 
  CalendarIcon,
  ClockIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function Recurring() {
  return (
    <div className="main-content">
      <div className="content-header">
        <h1>Tekrarlayan İşlemler</h1>
        <p>Düzenli finansal işlemlerinizi yönetin</p>
      </div>
      
      <div className="content-body">
        <motion.div 
          className="empty-state"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <ArrowPathIcon />
          <h3>Yakında Gelecek</h3>
          <p>Tekrarlayan işlemler özelliği yakında eklenecek. Düzenli ödemelerinizi ve gelirlerinizi otomatik olarak planlayabileceksiniz.</p>
          
          <div style={{ 
            marginTop: '24px', 
            padding: '16px', 
            background: '#f3f4f6', 
            borderRadius: '12px',
            fontSize: '0.875rem',
            color: '#6b7280'
          }}>
            <strong>Planlanan Özellikler:</strong>
            <ul style={{ marginTop: '8px', marginLeft: '20px' }}>
              <li>• Aylık, haftalık veya günlük tekrarlayan işlemler</li>
              <li>• Otomatik işlem oluşturma</li>
              <li>• Tekrarlayan bütçe planları</li>
              <li>• Hatırlatıcılar ve bildirimler</li>
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}


