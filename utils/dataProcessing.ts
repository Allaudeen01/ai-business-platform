import { SaleRecord, DashboardMetrics, TimeSeriesPoint, CategorySummary } from '../types';

// Helper to parse CSV string into structured objects
export const parseCSV = (csvText: string): SaleRecord[] => {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  
  const records: SaleRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length < headers.length) continue;

    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });

    // Map common CSV headers to our internal model
    // Robustness: Handle different likely column names
    const quantity = parseFloat(row.quantity || row.qty || '0');
    const price = parseFloat(row.price || row.unit_price || row.revenue || '0');
    const cost = parseFloat(row.cost || row.unit_cost || '0');
    
    // Auto-calculate missing fields if possible
    const revenue = row.revenue ? parseFloat(row.revenue) : quantity * price;
    const profit = revenue - (quantity * cost);

    records.push({
      id: `row-${i}`,
      date: row.date || new Date().toISOString().split('T')[0],
      store: row.store || row.location || 'Main Store',
      product_category: row.category || row.product_category || 'General',
      product_name: row.product || row.product_name || 'Item',
      quantity,
      unit_price: price,
      unit_cost: cost,
      revenue,
      profit
    });
  }

  return records;
};

// COST CONTROL STRATEGY:
// Instead of sending 1000s of rows to the AI, we aggregate data first.
export const aggregateData = (data: SaleRecord[]): DashboardMetrics => {
  let totalRevenue = 0;
  let totalProfit = 0;
  let totalOrders = 0;

  const dateMap: Record<string, TimeSeriesPoint> = {};
  const categoryMap: Record<string, number> = {};
  const storeMap: Record<string, number> = {};

  data.forEach(record => {
    totalRevenue += record.revenue;
    totalProfit += record.profit;
    totalOrders += record.quantity;

    // Time Series Aggregation
    if (!dateMap[record.date]) {
      dateMap[record.date] = { date: record.date, revenue: 0, profit: 0, salesCount: 0 };
    }
    dateMap[record.date].revenue += record.revenue;
    dateMap[record.date].profit += record.profit;
    dateMap[record.date].salesCount += record.quantity;

    // Category Aggregation
    categoryMap[record.product_category] = (categoryMap[record.product_category] || 0) + record.revenue;

    // Store Aggregation
    storeMap[record.store] = (storeMap[record.store] || 0) + record.revenue;
  });

  const salesTrend = Object.values(dateMap).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const categoryMix: CategorySummary[] = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const topStores: CategorySummary[] = Object.entries(storeMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const averageMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  return {
    totalRevenue,
    totalProfit,
    totalOrders,
    averageMargin,
    salesTrend,
    categoryMix,
    topStores
  };
};

// Prepare a minimal JSON summary for the AI to keep token usage low
export const prepareAISummary = (metrics: DashboardMetrics) => {
  return {
    period_summary: {
      revenue: metrics.totalRevenue,
      profit: metrics.totalProfit,
      margin_percent: metrics.averageMargin.toFixed(2),
    },
    trend_last_5_points: metrics.salesTrend.slice(-5), // Only send recent trend
    top_3_categories: metrics.categoryMix.slice(0, 3),
    top_3_stores: metrics.topStores.slice(0, 3)
  };
};

export const generateMockCSV = (): string => {
  return `date,store,category,product,quantity,price,cost
2023-10-01,Downtown,Electronics,Headphones,5,50,20
2023-10-02,Downtown,Electronics,Headphones,3,50,20
2023-10-03,Mall,Clothing,T-Shirt,10,20,5
2023-10-04,Mall,Clothing,Jeans,2,40,15
2023-10-05,Downtown,Home,Lamp,4,30,10
2023-10-06,Uptown,Electronics,Charger,20,15,2
2023-10-07,Uptown,Home,Rug,1,100,60
2023-10-08,Mall,Clothing,T-Shirt,12,20,5
2023-10-09,Downtown,Electronics,Headphones,6,50,20
2023-10-10,Downtown,Clothing,Jacket,2,120,50`;
};