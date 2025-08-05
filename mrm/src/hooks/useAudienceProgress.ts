import { MrsApi } from '@/utils/MrsApi';
import { useEffect, useState } from 'react';

type ProgressData = {
  status: 'processing' | 'completed' | 'error';
  audienceId?: string;
  validCount: number;
  invalidCount: number;
  totalProcessed: number;
  error?: string;
};

export const useAudienceProgress = (audienceId: string | null) => {
  const [progress, setProgress] = useState<ProgressData | null>(null);

  useEffect(() => {
    if (!audienceId) return;

    // process.env.REACT_APP_WS_URL ||
    let baseUrl = MrsApi.baseUrl;
    baseUrl = baseUrl.replace(/\/$/, '');
    const wsUrl = baseUrl.startsWith('https')
      ? baseUrl.replace(/^https/, 'wss')
      : baseUrl.replace(/^http/, 'ws');
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket Connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'audience_progress' && data.audienceId === audienceId) {
        setProgress({
          status: data.status,
          validCount: data.validCount,
          invalidCount: data.invalidCount,
          totalProcessed: data.totalProcessed,
          error: data.error,
        });
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, [audienceId]);

  return progress;
};
