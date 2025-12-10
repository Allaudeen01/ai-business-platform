// 1. Core Data Model: Represents a single row from the CSV
export interface SaleRecord {
  id: string;
  date: string; // YYYY-MM-DD
  store: string;
  product_category: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  revenue: number; // calculated or from CSV
  profit: number; // calculated
}

// 2. Aggregated Data Model: Reduced size for AI consumption and Charts
export interface TimeSeriesPoint {
  date: string;
  revenue: number;
  profit: number;
  salesCount: number;
}

export interface CategorySummary {
  name: string;
  value: number; // usually revenue
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalProfit: number;
  totalOrders: number;
  averageMargin: number;
  salesTrend: TimeSeriesPoint[];
  categoryMix: CategorySummary[];
  topStores: CategorySummary[];
}

// 3. AI Insight Model
export enum InsightType {
  TREND = 'TREND',
  ANOMALY = 'ANOMALY',
  STRATEGY = 'STRATEGY',
  FORECAST = 'FORECAST'
}

export interface AIInsight {
  type: InsightType;
  title: string;
  description: string;
  actionableStep: string; // A specific recommendation
  impactScore: number; // 1-10 scale of importance
}

export interface SimulationParams {
  priceIncreasePercent: number;
  costReductionPercent: number;
}