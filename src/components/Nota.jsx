import { formatNumber, formatRupiah } from "../utils/formatters";

const noteDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });

/** A handwritten "nota kontan", the carbon-copy sales slip every Indonesian market stall uses. */
export function Nota({ number, buyer, date, items, fees = [], total, paid = false }) {
  return (
    <div className="nota">
      <div className="nota-head">
        <strong>Nota</strong>
        <dl>
          {number ? (
            <div>
              <dt>No.</dt>
              <dd>{number}</dd>
            </div>
          ) : null}
          <div>
            <dt>Tanggal</dt>
            <dd>{noteDate.format(date ? new Date(date) : new Date())}</dd>
          </div>
          {buyer ? (
            <div>
              <dt>Kepada</dt>
              <dd>{buyer}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Banyaknya</th>
            <th scope="col">Nama barang</th>
            <th scope="col">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                {formatNumber(item.quantity)} {item.unit}
              </td>
              <td>{item.name}</td>
              <td>{formatRupiah(item.quantity * item.price)}</td>
            </tr>
          ))}
          {fees.map(([label, value]) => (
            <tr key={label}>
              <td />
              <td>{label}</td>
              <td>{formatRupiah(value)}</td>
            </tr>
          ))}
        </tbody>
        {total === undefined ? null : (
          <tfoot>
            <tr>
              <th scope="row" colSpan={2}>
                Total
              </th>
              <td>{formatRupiah(total)}</td>
            </tr>
          </tfoot>
        )}
      </table>
      {paid ? (
        <span className="stamp">
          <span>Lunas</span>
        </span>
      ) : null}
    </div>
  );
}
