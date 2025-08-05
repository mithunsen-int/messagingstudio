export interface WalletInfoProps {
  balance: number;
  cardInfo?: CardInfoProps;
  onChange?: () => void;
  onCardAdded?: (card: CardInfoProps) => void;
  onTopUp?: (amount: number) => void;
}

export interface PaginationType {
  currentPage: number
  itemsPerPage: number
  totalItems: number
  totalPages: number
}

export interface InvoiceListResponseType {
  invoices: InvoiceRow[]
  totalPaid: number;
  totalUnpaid: number;
  pagination: PaginationType
}

export interface InvoiceRow {
  amount:         number;
  currency:       string;
  date:           number;
  invoiceId:      string;
  invoicePdf:     string;
  status:         string;
  subscriptionId: string;
  user:           string;
  _id:            string;
}
export interface InvoiceTableProps {
  invoiceData: InvoiceRow[];
  pagination: PaginationType;
  totalPaid: number;
  totalUnpaid: number;
  onNextPage: () => void;
  onPreviousPage: () => void;
  onFilterInvoiceType: (type: string) => void;
  onSearch: (search: string) => void;
  onSort: (field: string, direction: 'asc' | 'desc' | null) => void;
}

export interface PlanType {
  id: number;
  name: string;
  image: string;
  features: string[];
  seats: string;
  cost: string;
  billingType: string;
}

export interface PlanProps {
  selectedPlan: SubscribedPlanType;
  onInvite?: () => void;
  onChangeBilling?: () => void;
  onCancel?: () => void;
  onManage?: () => void;
  onContactSales?: () => void;
  onUpgrade?: () => void;
}

export interface CardInfoProps {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
}

export interface SubscribedPlanType {
  plan: ProductType;
  _id: string;
  userId: string;
  customerId: string;
  subscriptionId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  start: number;
  end: number;
  __v: number;
}

export interface ProductType {
  id: string;
  active: boolean;
  amount: number;
  amount_decimal: string;
  currency: string;
  interval: string;
  interval_count: number;
  nickname: string;
  product: string;
  features: string;
  seats: string;
  imageUrl: string;
}

export interface WalletBalanceType {
  balance: number;
}

export interface PlanUsageType {
  plan: string;
  limits: {
    maxDesigns: number;
    maxCampaigns: number;
  };
  used: {
    designs: number;
    campaigns: number;
  };
  walletBalance: number;
}