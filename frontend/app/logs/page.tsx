'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import LogStream from '@/components/LogStream';
import { supabase, type Worker } from '@/lib/supabase';
import { FileText } from 'lucide-react';

export default function LogsPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorker, setSelectedWorker] = useState<string>('');

  useEffect(() => {
    supabase.from('workers').select('id, name, status').then(({ data }) => {
      if (data) setWorkers(data as Worker[]);
    });
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="layout-main flex-1 bg-grid">
        <div className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-neon-yellow" /> Live Logs
            </h1>
            {/* Worker filter */}
            <select
              className="input-dark text-xs py-1.5 w-44"
              value={selectedWorker}
              onChange={e => setSelectedWorker(e.target.value)}
              id="select-log-worker"
            >
              <option value="">All Workers</option>
              {workers.map(w => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.status})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="p-6" style={{ height: 'calc(100vh - 72px)' }}>
          <LogStream
            maxLogs={500}
            workerId={selectedWorker || undefined}
            showFilter={true}
          />
        </div>
      </main>
    </div>
  );
}
