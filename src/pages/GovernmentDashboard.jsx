import { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { LineChart, Sparkline } from "../components/LineChart";
import { Produce, produceFor } from "../components/Produce";
import { StatusBadge } from "../components/StatusBadge";
import { assessPressure, createMarket, seriesPercent, stepMarket } from "../utils/foodSimulation";
import { formatNumber, formatRupiah } from "../utils/formatters";
import { directionOf, formatPercent, stockVariant } from "../utils/market";
import { getFoodPrices, getFoodStocks, setFoodPrices, setFoodStocks } from "../utils/storage";

const updateEvery = 5000;
// Over a whole chart, less than half a percent is a sideways market.
const sidewaysLimit = 0.5;
const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

function Change({ direction, children }) {
  return (
    <span className={`change change-${direction}`}>
      <Icon name={direction} size={15} />
      {children}
    </span>
  );
}

export function GovernmentDashboard() {
  const [market, setMarket] = useState(() => createMarket(getFoodPrices(), getFoodStocks()));
  const [isLive, setIsLive] = useState(true);
  const [selectedId, setSelectedId] = useState(() => market.prices[0]?.id);

  useEffect(() => {
    if (!isLive) return undefined;
    const interval = window.setInterval(() => setMarket(stepMarket), updateEvery);
    return () => window.clearInterval(interval);
  }, [isLive]);

  useEffect(() => {
    setFoodPrices(market.prices);
    setFoodStocks(market.stocks);
  }, [market]);

  const pressure = useMemo(() => assessPressure(market), [market]);
  const selected = market.prices.find((item) => item.id === selectedId) || market.prices[0];
  const selectedSeries = market.history[selected.id];
  const selectedTrend = seriesPercent(selectedSeries);
  const selectedDirection = directionOf(selectedTrend, sidewaysLimit);
  const maxStock = Math.max(1, ...market.stocks.map((item) => item.stock));
  const lowStocks = market.stocks
    .filter((item) => item.status !== "Aman")
    .sort((first, second) => first.stock - second.stock);
  const priceFor = (commodity) => market.prices.find((item) => item.commodity === commodity);

  return (
    <main className="page dashboard">
      <div className="dash-head">
        <Produce name="beras" size={84} />
        <div>
          <h1>Pantauan pangan Rajeg</h1>
          <p>
            <StatusBadge>Data simulasi</StatusBadge> Diperbarui{" "}
            <span className="clock">{clock.format(market.updatedAt)}</span>
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => setIsLive((value) => !value)}>
          <Icon name={isLive ? "pause" : "play"} size={18} />
          {isLive ? "Jeda pembaruan" : "Lanjutkan"}
        </button>
      </div>

      <section className="attention" aria-labelledby="attention-title">
        <h2 id="attention-title">{lowStocks.length ? "Stok perlu perhatian" : "Semua stok aman"}</h2>
        {lowStocks.length ? (
          <ul>
            {lowStocks.map((item) => (
              <li key={item.id} className={item.status === "Kritis" ? "is-critical" : ""}>
                <Produce name={produceFor(item.commodity)} size={52} />
                <span>
                  <strong>{item.commodity}</strong> tinggal {formatNumber(item.stock)} {item.unit} di{" "}
                  {item.region}
                </span>
                <StatusBadge variant={stockVariant(item.status)}>{item.status}</StatusBadge>
              </li>
            ))}
          </ul>
        ) : (
          <p>Tidak ada komoditas di bawah 120 satuan.</p>
        )}
      </section>

      <div className="dash-split">
        <section className="dash-section">
          <h2>Pergerakan harga</h2>
          <div className="chips picture-chips" role="group" aria-label="Pilih komoditas">
            {market.prices.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === selected.id}
                onClick={() => setSelectedId(item.id)}
              >
                <Produce name={produceFor(item.commodity)} size={38} />
                {item.commodity}
              </button>
            ))}
          </div>
          <p className="chart-figure">
            <strong>{formatRupiah(selected.price)}</strong>
            <Change direction={selectedDirection}>
              {formatPercent(selectedTrend)} dalam {selectedSeries.length - 1} pembaruan
            </Change>
          </p>
          <LineChart
            series={selectedSeries}
            format={formatRupiah}
            direction={selectedDirection}
            live={isLive}
            label={`Harga ${selected.commodity}, data simulasi`}
          />
        </section>

        <section className="outlook">
          <h2>Perkiraan harga pangan</h2>
          <p className="outlook-value">{pressure.outlook}</p>
          <dl className="facts">
            <div>
              <dt>Rata-rata perubahan harga</dt>
              <dd>{formatPercent(pressure.averageTrend)}</dd>
            </div>
            <div>
              <dt>Komoditas dengan stok rendah</dt>
              <dd>
                {pressure.lowStock} dari {market.stocks.length}
              </dd>
            </div>
          </dl>
          <p className="note">Dihitung dari dua angka di atas. Bukan ramalan resmi.</p>
        </section>
      </div>

      <section className="dash-section">
        <h2>Semua komoditas</h2>
        <table className="data-table market-table">
          <thead>
            <tr>
              <th scope="col">Komoditas</th>
              <th scope="col">Harga</th>
              <th scope="col" className="wide-only">
                Tren
              </th>
              <th scope="col">Stok</th>
              <th scope="col" className="wide-only">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {market.stocks.map((item) => {
              const price = priceFor(item.commodity);

              return (
                <tr key={item.id}>
                  <th scope="row">
                    <span className="with-picture">
                      <Produce name={produceFor(item.commodity)} size={40} />
                      <span>
                        {item.commodity}
                        <small>{item.region}</small>
                      </span>
                    </span>
                  </th>
                  <td>
                    {price ? (
                      <>
                        {formatRupiah(price.price)}
                        <Change direction={directionOf(price.change)}>
                          {price.change ? formatRupiah(Math.abs(price.change)) : "Tetap"}
                        </Change>
                      </>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="wide-only">
                    {price ? (
                      <Sparkline
                        series={market.history[price.id]}
                        direction={directionOf(seriesPercent(market.history[price.id]), sidewaysLimit)}
                        live={isLive}
                      />
                    ) : null}
                  </td>
                  <td>
                    {formatNumber(item.stock)} {item.unit}
                    <span className={`stock-bar stock-bar-${stockVariant(item.status)}`} aria-hidden="true">
                      <span style={{ transform: `scaleX(${item.stock / maxStock})` }} />
                    </span>
                    <span className="narrow-only">
                      <StatusBadge variant={stockVariant(item.status)}>{item.status}</StatusBadge>
                    </span>
                  </td>
                  <td className="wide-only">
                    <StatusBadge variant={stockVariant(item.status)}>{item.status}</StatusBadge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </main>
  );
}
