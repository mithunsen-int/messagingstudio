import { InvoiceListResponseType, PlanUsageType, SubscribedPlanType, WalletBalanceType } from '@/screens/Billing/Billing.type';
import axios from 'axios';

interface ApiError {
  json: object;
  noConnection?: boolean;
  _id?: string;
}

export class BillingApi {
  static token = '';
  static baseUrl = (() => {
    switch (import.meta.env.MODE) {
      case 'production':
        return 'https://api.messagingstudio.com';
      case 'staging':
        return 'https://api.stg.messagingstudio.com';
      case 'development':
        return 'http://localhost:3000';
      default:
        return 'http://localhost:3000';
    }
  })();

  static headers: any = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/plain, */*',
    'Access-Control-Allow-Origin': '*',
  };

  static client = axios.create({
    baseURL: BillingApi.baseUrl,
    headers: BillingApi.headers,
    withCredentials: true, // Enable sending cookies
  });

  static refreshClient() {
    BillingApi.client = axios.create({
      baseURL: BillingApi.baseUrl,
      headers: BillingApi.headers,
      withCredentials: true, // Enable sending cookies
    });
  }

  static noConnectionError(): ApiError {
    return { json: { server: 'down' }, noConnection: true };
  }

  static checkToInvalidateToken(error: any) {
    console.warn(error.response);
    if (
      error &&
      error.response &&
      error.response.data &&
      (error.response.data.detail == 'Authentication credentials were not provided.' ||
        error.response.data.detail === 'Invalid token.')
    ) {
      BillingApi.setToken('');
      BillingApi.saveToken();
      return;
    }
    if (error && error.response && error.response.data && error.response.data.detail) {
      throw { json: error.response.data } as ApiError;
    }
  }

  static setToken(token: string) {
    BillingApi.token = token;
    BillingApi.headers.Authorization = `Bearer ${token}`;
    BillingApi.refreshClient();
  }

  static saveToken() {
    localStorage.setItem('billing_token', BillingApi.token);
  }

  static loadToken() {
    const token = localStorage.getItem('billing_token');
    if (token) {
      BillingApi.setToken(token);
    }
  }

  static async getInvoiceList(
    searchText: string,
    type: string,
    page: number,
    limit: number,
    sortField: string,
    sortDirection: 'asc' | 'desc' | null,
  ): Promise<InvoiceListResponseType> {
    try {
      let invoiceType = '';
      if (type === 'paid') {
        invoiceType = 'type=Paid';
      } else if (type === 'unpaid') {
        invoiceType = 'type=Unpaid';
      }

      let search = '';
      if (searchText) {
        search = `&search=${searchText}`;
      }

      let sort = '';
      if (sortField) {
        sort = `&sortBy=${sortField}&order=${sortDirection}`;
      }

      const response = await BillingApi.client.get(
        `/payment/get-invoice-list?${invoiceType}&page=${page}&limit=${limit}${search}${sort}`,
      );
      if (response.status > 299) {
        console.log('error getting invoice list');
        throw Error('error getting invoice list');
      }
      return response.data?.data || ({} as InvoiceListResponseType);
    } catch (error) {
      BillingApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getSubscribedPlan(): Promise<SubscribedPlanType> {
    try {
      const response = await BillingApi.client.get('/payment/get-subscribed-plan');
      if (response.status > 299) {
        console.log('error getting subscribed plan');
        throw Error('error getting subscribed plan');
      }
      return response.data?.data
        ? (response.data?.data as SubscribedPlanType)
        : ({} as SubscribedPlanType);
    } catch (error) {
      BillingApi.checkToInvalidateToken(error);
      throw error;
    }
  }

  static async getWalletBalance(): Promise<WalletBalanceType> {
    try {
      const response = await BillingApi.client.get('/payment/get-wallet-balance');
      return response.data?.data as WalletBalanceType;
    } catch (error) {
      console.error('error getting wallet balance', error);
      return { balance: 0 };
    }
  }

  static async createCustomerSession(type: 'wallet' | 'subscription'): Promise<string> {
    try {
      const response = await BillingApi.client.post('/payment/create-customer-session', { type });
      return response.data?.data?.clientSecret as string || '';
    } catch (error) {
      console.error('error creating customer session', error);
      return '';
    }
  }

  static async getUserPlanUsage(): Promise<PlanUsageType> {
    try {
      const response = await BillingApi.client.get('/plan/usage');
      return response.data?.data as PlanUsageType;
    } catch (error) {
      console.error('error getting plan usage', error);
      return { plan: 'free', limits: { maxDesigns: 0, maxCampaigns: 0 }, used: { designs: 0, campaigns: 0 }, walletBalance: 0 };
    }
  }
}