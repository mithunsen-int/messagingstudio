import Heading1 from '@/components/common/Heading1';
import { Separator } from '@/components/ui/separator';
import InvoiceTable from '@/components/billing/InvoiceTable';
import WalletInfo from '@/components/billing/WalletInfo';
import Plan from '@/components/billing/Plan';
import { useEffect, useState } from 'react';
import { CardInfoProps, InvoiceRow, PaginationType, SubscribedPlanType } from './Billing.type';
import { useNavigate } from 'react-router-dom';
import { BillingApi } from '@/utils/billingApi';
import { MrsApi } from '@/utils/MrsApi';
import { usePaymentListener } from '@/hooks/usePaymentListener';

export default function Billing() {
  const navigate = useNavigate();
  const subscriptionKey = import.meta.env.VITE_STRIPE_MANAGE_SUB_KEY || '';
  const [userId, setUserId] = useState<string>('');

  const [totalPaid, setTotalPaid] = useState<number>(0);
  const [totalUnpaid, setTotalUnpaid] = useState<number>(0);

  const [selectedPlan, setSelectedPlan] = useState<SubscribedPlanType>();
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [cardInfo, setCardInfo] = useState<CardInfoProps>({
    name: '',
    number: '',
    expiry: '',
    cvc: '',
  });
  const [invoiceList, setInvoiceList] = useState<InvoiceRow[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState<string>('');
  const [searchType, setSearchType] = useState<string>('');
  const paymentEvent = usePaymentListener();

  const reloadSubscriptionInfo = async () => {
    await getSubscribedPlan();
    await getInvoiceList();
  };

  const reloadWalletInfo = async () => {
    await fetchWalletBalance();
    await getInvoiceList();
  };

  useEffect(() => {
    if (paymentEvent) {
      console.log(':::::: paymentEvent :::::', paymentEvent);
      if (paymentEvent.event === 'subscription_updated') {
        const { id } = paymentEvent.data as { id: string };
        if (id === userId) {
          reloadSubscriptionInfo();
        }
      } else if (paymentEvent.event === 'wallet_updated') {
        const { id } = paymentEvent.data as { id: string };
        if (id === userId) {
          reloadWalletInfo();
        }
      }
    }
  }, [paymentEvent]);

  const onNextPage = () => {
    getInvoiceList(pagination.currentPage + 1);
  };

  const onPreviousPage = () => {
    getInvoiceList(pagination.currentPage - 1);
  };

  const getInvoiceList = async (
    page: number = 1,
    type: string = 'all',
    searchText: string = '',
    sortField: string = 'date',
    sortDirection: 'asc' | 'desc' | null = 'desc',
  ) => {
    try {
      const invoiceListResponse = await BillingApi.getInvoiceList(
        searchText,
        type,
        page,
        10,
        sortField,
        sortDirection,
      );
      if (invoiceListResponse) {
        setInvoiceList(invoiceListResponse.invoices);
        setTotalPaid(invoiceListResponse.totalPaid);
        setTotalUnpaid(invoiceListResponse.totalUnpaid);
        setPagination(invoiceListResponse.pagination);
        setSearch(searchText);
        setSearchType(type);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const getSubscribedPlan = async () => {
    try {
      const subscribedPlanResponse = await BillingApi.getSubscribedPlan();
      console.log('subscribedPlanResponse', subscribedPlanResponse);
      if (subscribedPlanResponse) {
        setSelectedPlan(subscribedPlanResponse);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchWalletBalance = async () => {
    const response = await BillingApi.getWalletBalance();
    if (response) {
      setWalletBalance(response.balance);
    }
  };

  const getUserInfo = async () => {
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
    getUserInfo();
    fetchWalletBalance();
    getInvoiceList();
    getSubscribedPlan();
  }, []);

  const manageSubscription = () => {
    if (!subscriptionKey) {
      return;
    }
    window.open(
      `https://billing.stripe.com/p/login/${subscriptionKey}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const handleFilterInvoiceType = (type: string) => {
    getInvoiceList(1, type, search);
  };

  const handleSearch = (search: string) => {
    getInvoiceList(1, searchType, search);
  };

  const handleSort = (field: string, direction: 'asc' | 'desc' | null) => {
    getInvoiceList(1, searchType, search, field, direction);
  };

  return (
    <div className="billing">
      <Heading1 type="billing" />
      <Separator className="my-[20px]" />
      <div className="my-4">
        <div className="flex flex-col gap-[1.25rem]">
          {/* Top Section: Plan & Card */}
          <div className="flex flex-row gap-[1.25rem]">
            {/* Plan section */}
            <Plan
              selectedPlan={selectedPlan}
              onInvite={() => {}}
              onChangeBilling={manageSubscription}
              onCancel={manageSubscription}
              onManage={manageSubscription}
              onUpgrade={() => {
                navigate('/subscription');
              }}
            />
            {/* Card Info */}
            <WalletInfo
              balance={walletBalance}
              cardInfo={cardInfo}
              onChange={() => {}}
              onCardAdded={(card) => {
                setCardInfo(card);
              }}
              onTopUp={(amount) => {
                setWalletBalance(amount);
              }}
            />
          </div>

          {/* Invoices Table Section */}
          <InvoiceTable
            invoiceData={invoiceList}
            pagination={pagination}
            onNextPage={onNextPage}
            onPreviousPage={onPreviousPage}
            totalPaid={totalPaid}
            totalUnpaid={totalUnpaid}
            onFilterInvoiceType={handleFilterInvoiceType}
            onSearch={handleSearch}
            onSort={handleSort}
          />
        </div>
      </div>
    </div>
  );
}
