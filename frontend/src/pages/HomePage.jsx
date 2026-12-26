import { Link } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import snapshot from '../generated/snapshot.json';

export function TariffTable({ table }) {
  return (
    <div className="table-scroll" role="region" aria-label={table.name} tabIndex={0}>
      <table className="data-table">
        <caption>{`${table.name} (Table ${table.table}, ${table.notification})`}</caption>
        <thead>
          <tr>
            <th scope="col">Weight</th>
            {table.distances.map((d) => (
              <th key={d.id} scope="col" className="num">{d.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.slab_label}>
              <th scope="row">{row.slab_label}</th>
              {table.distances.map((d) => (
                <td key={d.id} className="num">{row.prices[d.id]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HomePage({ origin }) {
  return (
    <>
      <section className="hero">
        <div className="wrap measure">
          <p className="eyebrow">Free REST API, no key</p>
          <h1>India Post and Speed Post charges, from the Gazette</h1>
          <p className="lede">
            Send a service, a weight and a distance class or two PIN codes. Get the price in rupees before GST, with the
            notification it comes from.
          </p>
          <CodeSnippet
            label="Speed Post parcel, 750 g, to another state"
            text={`curl "${origin}/v1/calculate?service=speed-post-parcel-retail&weight_g=750&distance=other_states"`}
          />
          <p className="cta-row">
            <Link to="/playground" className="button">Calculate postage</Link>
            <Link to="/docs">Read the API docs</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Retail parcel tariffs in rupees</h2>
          <p className="measure muted">
            GST is extra. In force from 1 August 2026. All services, including documents and contractual rates, are in{' '}
            <Link to="/docs">the API</Link>.
          </p>
          {snapshot.homeTables.map((table) => (
            <TariffTable key={table.id} table={table} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap measure">
          <h2>What it does not decide</h2>
          <p>
            A Department of Posts clarification of 5 August 2026 is reported to list the zones and six metro cities;
            only a second-hand copy was found, so it is not used to choose a price. When two PIN codes allow more than
            one price, the answer gives each one and marks itself undecided. See{' '}
            <Link to="/status">sources and coverage</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
