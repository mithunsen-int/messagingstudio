import { BillingApi } from '@/utils/billingApi';
import { MrsApi } from '@/utils/MrsApi';
import React, { useEffect, useState } from 'react';

export default function Subscription() {
  const [userId, setUserId] = useState<string>('');
  const [clientSecret, setClientSecret] = useState<string>('');

  const pricingTableId = import.meta.env.VITE_STRIPE_PRICING_TABLE_ID;
  const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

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

  const createCustomerSession = async () => {
    const clientSecret = await BillingApi.createCustomerSession('subscription');
    console.log('clientSecret:::::: ', clientSecret);
    if (typeof clientSecret === 'string') {
      setClientSecret(clientSecret);
    }
  }

  useEffect(() => {
    createCustomerSession();
    init();
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/pricing-table.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  console.log('clientSecret: ', clientSecret);
  console.log('pricingTableId: ', pricingTableId);
  console.log('publishableKey: ', publishableKey);
  console.log('userId: ', userId);

  if (!pricingTableId || !publishableKey) {
    return <div>Error: Environment variables are not set</div>;
  }

  if (!clientSecret || !pricingTableId || !publishableKey) {
    return <div>Loading...</div>;
  }

  return React.createElement('stripe-pricing-table', {
    'pricing-table-id': pricingTableId,
    'publishable-key': publishableKey,
    'client-reference-id': userId,
    'customer-session-client-secret': clientSecret,
  });
}
