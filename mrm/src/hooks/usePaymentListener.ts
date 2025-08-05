import { MrsApi } from '@/utils/MrsApi';
import { useState, useEffect, useRef } from 'react';

type PaymentEvent = {
  event: string;
  data: unknown;
};

export const usePaymentListener = () => {
  const [paymentEvent, setPaymentEvent] = useState<PaymentEvent | null>(null);
  const ws = useRef<WebSocket | null>(null);

  const handleWebSocket = () => {
    try {
      let baseUrl = MrsApi.baseUrl;
      baseUrl = baseUrl.replace(/\/$/, '');
      const wsUrl = baseUrl.startsWith('https')
        ? baseUrl.replace(/^https/, 'wss')
        : baseUrl.replace(/^http/, 'ws');
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => {
        console.log('WebSocket connected');
      };

      ws.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('#### A message arrived from websocket ####');
        setPaymentEvent({
          event: data.event,
          data: data.data,
        });
      };

      ws.current.onclose = () => {
        console.log('WebSocket disconnected');
      };
    } catch (error) {
      console.error('Websocket Error:', error);
    }
  };

  useEffect(() => {
    handleWebSocket();

    return () => {
      ws.current?.close();
    };
  }, []);

  return paymentEvent;
};
