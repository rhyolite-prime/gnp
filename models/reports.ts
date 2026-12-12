export type ReportParameterKey =
  | 'dateRange'
  | 'partner'
  | 'plan'
  | 'status'
  | 'channel'
  | 'publication'
  | 'newspapers'
  | 'granularity';

export type ReportGranularity = 'day' | 'week' | 'month';

/**
 * Request contract mirroring an upgraded C++ `gnp::dto::ReportDto` in `gnp-api`.
 * Existing `ReportDto` supports `partnerId`, `startDate`, `endDate`; extending it with
 * optional filter fields enables a single uniform DTO across `ReportsController`.
 */
export interface ReportRequestDto {
  reportId?: string;
  startDate?: string;
  endDate?: string;
  partnerId?: string | null;
  publicationId?: string;
  newspaperIds?: string[];
  plan?: string;
  planId?: string | null;
  status?: string;
  channel?: string;
  affiliateId?: string;
  gameType?: string;
  granularity?: ReportGranularity;
  pageNo?: number;
  pageSize?: number;
  addReportBreakdown?: boolean;
}

export interface ReportDefinition {
  id: string;
  groupId: string;
  name: string;
  shortName?: string;
  description: string;
  isSuggestedNew?: boolean;
  suggestedRationale?: string;
  parameters: ReportParameterKey[];
  endpoint: string;
}

export interface ReportGroupDefinition {
  id: string;
  title: string;
  description: string;
  iconName: string;
  badge?: string;
  reports: ReportDefinition[];
}

export interface ReportKpiMetric {
  key: string;
  label: string;
  value: string;
  rawValue: number;
  changePercent: number;
  changeDirection: 'up' | 'down' | 'flat';
  /** Whether an upward change is positive (false for churn, error rate, latency, failed payments, backlog). */
  positiveIsGood: boolean;
  subtitle: string;
  sparkline?: number[];
  sparklineType?: 'line' | 'bar';
}

export interface ReportChartSpec {
  id: string;
  title: string;
  subtitle?: string;
  chartTypeBadge: string;
  span: 'full' | 'half' | 'two-thirds' | 'third';
  height?: number;
  option: Record<string, any>;
}

export type ReportCellFormat =
  | 'text'
  | 'currency'
  | 'number'
  | 'percent'
  | 'date'
  | 'datetime'
  | 'badge'
  | 'code'
  | 'progress';

export interface ReportTableColumn {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  format?: ReportCellFormat;
}

/** Pagination envelope returned with paged report-table rows. */
export interface ReportPagination {
  pageNo: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

/** `result` shape for POST /api/v1/reports/newspaper-engagement. */
export interface NewspaperEngagementReport {
  endpoint: string;
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent' | 'currency';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<{
    publication: string;
    editionsPublished: number;
    sessions: number;
    uniqueReaders: number;
    totalViews: number;
    avgReadMin: number;
    completionPct: number;
    copiesSold: number;
    revenueGhs: number;
  }>;
  partners: Array<{
    name: string;
    enrolled: number;
    quota: number;
  }>;
}

/** `result` shape for POST /api/v1/reports/edition-performance. */
export interface NewspaperEditionPerformanceReport {
  endpoint: string;
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent' | 'currency';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<{
    publication: string;
    editionDate: string;
    editionNumber: string;
    editionPages: number;
    sessions: number;
    uniqueReaders: number;
    pageViews: number;
    avgReadMin: number;
    completionPct: number;
  }>;
}

/** `result` shape for POST /api/v1/reports/commercial-partners. */
export interface CommercialPartnerDirectoryReport {
  endpoint: string;
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent' | 'currency';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<Record<string, any>>;
  totalCount?: number;
  pageNo?: number;
  pageSize?: number;
  data?: Array<Record<string, any>>;
}

/** `result` shape for POST /api/v1/reports/partner-quota. */
export interface PartnerQuotaReport {
  endpoint: string;
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent' | 'currency';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<{
    partnerName: string;
    assignedQuota: number;
    enrolledSeats: number;
    remainingSeats: number;
    utilizationPct: number;
    status: string;
  }>;
}

/** `result` shape for POST /api/v1/reports/partner-api-usage. */
export interface PartnerApiUsageReport {
  endpoint: string;
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<{
    partnerName: string;
    endpointRoute: string;
    requests30d: number;
    avgLatencyMs: number;
    errorRatePct: number;
    status: string;
  }>;
}

/** `result` shape for POST /api/v1/reports/partner-engagement. */
export interface PartnerSubscriberEngagementReport {
  endpoint: string;
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<{
    partnerName: string;
    enrolledSeats: number;
    monthlyActiveReaders: number;
    editionReads: number;
    topPublication: string;
    status: string;
  }>;
}

/** `result` shape for POST /api/v1/reports/plan-distribution. */
export interface PlanDistributionReport {
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<{
    planCode: string;
    planName: string;
    billingCycle: string;
    unitPrice: number;
    subscribers: number;
    mrrGhs: number;
    status: string;
  }>;
}

/** `result` shape for POST /api/v1/reports/subscriber-retention-cohorts. */
export interface SubscriberRetentionCohortsReport {
  summary: Array<{
    key: 'm1RetentionPct' | 'm3RetentionPct' | 'm6RetentionPct' | 'avgTenureMonths' | string;
    label: string;
    value: number;
    format: 'number' | 'percent' | 'currency';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns: ReportTableColumn[];
  rows: Array<{
    cohortMonth: string;
    initialSubscribers: number;
    m1Pct: number | null;
    m3Pct: number | null;
    ltvGhs: number;
  }>;
}

/** `result` shape for POST /api/v1/reports/subscriber-account-status. */
export interface SubscriberAccountStatusReport {
  summary: Array<{
    key: string;
    label: string;
    value: number;
    format: 'number' | 'percent';
    changePct?: number;
  }>;
  charts: Array<Record<string, any>>;
  columns?: ReportTableColumn[];
  rows?: Array<{
    account: string;
    email: string;
    plan: string;
    status: string;
    billingCycle: string;
    startedOn: string;
    expiresOn: string;
    lastRenewalOn: string | null;
    daysSinceRenewal: number | null;
  }>;
  pagination?: ReportPagination;
}

export type SubscriberAccountStatusTablePage = Pick<SubscriberAccountStatusReport, 'columns' | 'rows' | 'pagination'>;

export interface ReportExistingTableRef {
  table: string;
  modelClass: string;
  usedColumns: string[];
  notes?: string;
}

export interface ReportRecommendedTableRef {
  table: string;
  changeType: 'new_table' | 'alter_table';
  summary: string;
  keyColumns: string[];
  ddlSnippet: string;
}

export interface ReportBackendBlueprint {
  httpMethod: 'POST' | 'GET';
  endpoint: string;
  controllerMethod: string;
  serviceMethod: string;
  cppDtoFields: string[];
  existingTables: ReportExistingTableRef[];
  schemaGaps: string[];
  recommendedTables: ReportRecommendedTableRef[];
  sampleSqlQuery: string;
}

export interface PartnerInvoiceLineItem {
  description: string;
  details: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface PartnerInvoiceDocument {
  invoiceNo: string;
  date: string;
  dueDate: string;
  status: 'PAID' | 'PARTIALLY_PAID' | 'PENDING' | 'OVERDUE';
  billingPeriod: string;
  billedTo: {
    partnerId: string;
    name: string;
    identifier: string;
    contactName: string;
    address: string;
    email: string;
    phone: string;
    currency: string;
  };
  items: PartnerInvoiceLineItem[];
  subtotal: number;
  vat: number;
  getflNhil: number;
  discount: number;
  amountPaid: number;
  totalDue: number;
  balanceDue: number;
}

export interface GeneratedReportResult {
  reportMeta: {
    reportId: string;
    reportName: string;
    groupId: string;
    groupTitle: string;
    isSuggestedNew: boolean;
    generatedAt: string;
    currency: string;
    period: {
      startDate: string;
      endDate: string;
      totalDays: number;
      granularity: ReportGranularity;
    };
    appliedFilters: Record<string, string>;
  };
  executiveSummary: string;
  kpis: ReportKpiMetric[];
  charts: ReportChartSpec[];
  tableTitle: string;
  tableSubtitle?: string;
  columns: ReportTableColumn[];
  rows: Record<string, any>[];
  invoice?: PartnerInvoiceDocument;
  blueprint: ReportBackendBlueprint;
}

export interface SchemaMigrationRecommendation {
  id: string;
  tableName: string;
  changeType: 'new_table' | 'alter_table';
  domain: string;
  priority: 'P0 - Critical' | 'P1 - High' | 'P2 - Performance';
  title: string;
  problemInCurrentApi: string;
  solutionSummary: string;
  relatedExistingModels: string[];
  impactedReportIds: string[];
  columns: {
    name: string;
    pgType: string;
    nullable: boolean;
    description: string;
  }[];
  sqlDdl: string;
}

export interface ExistingApiFinding {
  id: string;
  severity: 'bug' | 'gap' | 'stub';
  locationInGnpApi: string;
  title: string;
  detail: string;
  recommendedFix: string;
}

/**
 * Response `result` of `GET|POST /api/v1/reports/partner-invoice` (report id `partner_invoices`).
 * Dates are pre-formatted by the backend (`DD/MM/YYYY`); totals are authoritative — the UI must not recompute them.
 */
export interface PartnerInvoiceReportLineItem {
  amount: number;
  description: string;
  details: string;
  quantity: number;
  unitPrice: number;
}

export interface PartnerInvoiceReportSeries {
  name: string;
  data: number[];
}

export interface PartnerInvoiceReportChartItem {
  name: string;
  value: number;
}

export type PartnerInvoiceReportChart =
  | {
      id: string;
      title: string;
      type: 'stacked_bar';
      labels: string[];
      yAxisLabel?: string;
      series: PartnerInvoiceReportSeries[];
    }
  | {
      id: string;
      title: string;
      type: 'donut';
      items: PartnerInvoiceReportChartItem[];
    };

export interface PartnerInvoiceReportTaxPolicy {
  vatPercent: number;
  getflNhilPercent: number;
  discountPercent: number;
  note: string;
}

export interface PartnerInvoiceReport {
  invoiceNo: string;
  date: string;
  dueDate: string;
  billingPeriod: string;
  partnerId: string;
  partnerName: string;
  partnerAddress: string;
  partnerEmail: string;
  billedTo: {
    name: string;
    email: string;
  };
  items: PartnerInvoiceReportLineItem[];
  subtotal: number;
  vat: number;
  getflNhil: number;
  discount: number;
  totalDue: number;
  outstandingBalance: number;
  totalBalance: number;
  taxPolicy: PartnerInvoiceReportTaxPolicy;
  charts: PartnerInvoiceReportChart[];
}
