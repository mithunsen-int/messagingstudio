export type FunnelIssueType = "Reported" | "Disconnected" | "Undelivered";

export interface FunnelRow {
  id: number;
  funnel: string;
  stage: string;
  audience: number;
  spent: number;
  issues: {
    count: number;
    type: FunnelIssueType;
  } | null;
  disable?: boolean;
}

export interface CPXMetricRow {
  label: string;
  cpi: number;
  cpl: number;
  cpa: number;
  cpc: number;
}
