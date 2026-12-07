import { useEffect, useState } from 'react';
import { watchPortfolio } from '../lib/portfolioStore';
import { mergeActivities, type ActivityRecord } from '../lib/portfolioActivities';

export function usePortfolioActivities() {
  const [activities, setActivities] = useState(() => mergeActivities([]));
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => watchPortfolio<Partial<ActivityRecord> & { name?: string; description?: string; deleted?: boolean }>('activities', rows => {
    const records: ActivityRecord[] = [];
    for (const { id, data } of rows) {
      if (data.deleted === true) records.push({ id, deleted: true });
      else if (typeof data.name === 'string') {
        records.push({
          ...data,
          id,
          name: data.name,
          description: typeof data.description === 'string' ? data.description : undefined,
        });
      }
    }
    setActivities(mergeActivities(records));
    setStatus('ready');
  }, error => {
    console.error('Could not load activities', error);
    setStatus('error');
  }), []);

  return { activities, status };
}
