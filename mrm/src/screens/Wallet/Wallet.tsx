import { BillingApi } from '@/utils/billingApi';
import { MrsApi } from '@/utils/MrsApi';
import React, { useEffect, useState } from 'react';

export default function Wallet() {
  const [userId, setUserId] = useState<string>('');
  const [clientSecret, setClientSecret] = useState<string>('');

  const walletBuyButtonId = import.meta.env.VITE_STRIPE_WALLET_BUY_BUTTON_KEY;
  const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

  const createCustomerSession = async () => {
    const clientSecret = await BillingApi.createCustomerSession('wallet');
    if (typeof clientSecret === 'string') {
      setClientSecret(clientSecret);
    }
  }

  const init = async () => {
    try {
      const userId = await MrsApi.getUserId();
      if (typeof userId === 'string') {
        setUserId(userId);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    createCustomerSession();
    init();
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/buy-button.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  if (!walletBuyButtonId || !publishableKey) {
    return <div>Error: Environment variables are not set</div>;
  }

  if (!clientSecret || !walletBuyButtonId || !publishableKey) {
    return <div>Loading...</div>;
  }

  return React.createElement('stripe-buy-button', {
    'buy-button-id': walletBuyButtonId,
    'publishable-key': publishableKey,
    'client-reference-id': userId,
    'customer-session-client-secret': clientSecret,
    'style': {'textAlign': 'center'}
  });
}
