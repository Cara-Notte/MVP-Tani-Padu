import { mockFoodPrices } from "../data/foodPrices";
import { mockFoodStocks } from "../data/foodStocks";
import { stockStatus } from "./market";

export const historyLength = 30;

const basePrices = Object.fromEntries(mockFoodPrices.map((item) => [item.id, item.price]));
const baseStocks = Object.fromEntries(mockFoodStocks.map((item) => [item.id, item.stock]));

export function priceStatus(change) {
  if (change > 0) return "Naik";
  if (change < 0) return "Turun";
  return "Stabil";
}

// Every step drifts back toward the starting value, so a dashboard left open all day stays believable.
function drift(value, base, spread, pull) {
  return value + (base - value) * pull + (Math.random() - 0.5) * 2 * base * spread;
}

function nextPrice(value, base) {
  return Math.max(500, Math.round(drift(value, base, 0.012, 0.08) / 50) * 50);
}

export function createMarket(prices, stocks) {
  const history = Object.fromEntries(
    prices.map((item) => {
      const base = basePrices[item.id] || item.price;
      const series = [item.price];
      while (series.length < historyLength) series.unshift(nextPrice(series[0], base));
      return [item.id, series];
    })
  );

  return { prices, stocks, history, updatedAt: new Date() };
}

export function stepMarket(market) {
  const prices = market.prices.map((item) => {
    const price = nextPrice(item.price, basePrices[item.id] || item.price);
    const change = price - item.price;
    return { ...item, price, change, status: priceStatus(change) };
  });
  const stocks = market.stocks.map((item) => {
    const stock = Math.max(0, Math.round(drift(item.stock, baseStocks[item.id] || item.stock, 0.02, 0.06)));
    return { ...item, stock, status: stockStatus(stock) };
  });
  const history = Object.fromEntries(
    prices.map((item) => [item.id, [...market.history[item.id], item.price].slice(-historyLength)])
  );

  return { prices, stocks, history, updatedAt: new Date() };
}

export function seriesPercent(series) {
  return ((series.at(-1) - series[0]) / Math.max(1, series[0])) * 100;
}

/** Combines average price movement with how many commodities are running low. */
export function assessPressure({ stocks, history }) {
  const trends = Object.values(history).map(seriesPercent);
  const averageTrend = trends.reduce((sum, value) => sum + value, 0) / Math.max(1, trends.length);
  const lowStock = stocks.filter((item) => item.status !== "Aman").length;
  const critical = stocks.filter((item) => item.status === "Kritis").length;
  const stockPressure = (lowStock * 1.4 + critical * 1.1) / Math.max(1, stocks.length);
  const score = averageTrend * 0.6 + stockPressure;

  return {
    averageTrend,
    lowStock,
    outlook: score > 1.2 ? "Cenderung naik" : score < -0.6 ? "Cenderung turun" : "Cenderung stabil"
  };
}
