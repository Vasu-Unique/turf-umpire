import { useState } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminMatchesTab } from './admin/AdminMatchesTab';
import { AdminRulesTab } from './admin/AdminRulesTab';
import { AdminDataTab } from './admin/AdminDataTab';

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<'matches' | 'rules' | 'data'>('matches');

  return (
    <AdminLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'matches' && <AdminMatchesTab />}
      {activeTab === 'rules' && <AdminRulesTab />}
      {activeTab === 'data' && <AdminDataTab />}
    </AdminLayout>
  );
}
