import { useState } from 'react';
import CodeSnippet from '../components/CodeSnippet';
import CustomSelect from '../components/CustomSelect';
import JsonViewer from '../components/JsonViewer';
import snapshot from '../generated/snapshot.json';

const SERVICE_OPTIONS = snapshot.services.map((s) => ({ value: s.id, label: s.name }));

export default function PlaygroundPage({ origin }) {
  const [serviceId, setServiceId] = useState('speed-post-parcel-retail');
  const [weight, setWeight] = useState('750');
  const [mode, setMode] = useState('distance');
  const [distance, setDistance] = useState('other_states');
  const [fromPin, setFromPin] = useState('560001');
  const [toPin, setToPin] = useState('110001');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const [lastPath, setLastPath] = useState(
    '/v1/calculate?service=speed-post-parcel-retail&weight_g=750&distance=other_states',
  );

  const service = snapshot.services.find((s) => s.id === serviceId);
  const chosen = service.distances.some((d) => d.id === distance) ? distance : service.distances[0].id;

  function buildPath() {
    const params = new URLSearchParams({ service: serviceId, weight_g: weight });
    if (mode === 'distance') {
      params.set('distance', chosen);
    } else {
      params.set('from_pin', fromPin);
      params.set('to_pin', toPin);
    }
    return `/v1/calculate?${params.toString()}`;
  }

  async function onSubmit(event) {
    event.preventDefault();
    const path = buildPath();
    setLoading(true);
    setError(null);
    setLastPath(path);
    try {
      const res = await fetch(path, { headers: { Accept: 'application/json' } });
      const body = await res.json();
      setResponse(body);
      if (!res.ok) setError(`HTTP ${res.status}: ${body?.error?.message || 'Request failed'}`);
    } catch (err) {
      setError(`Network error: ${err.message}`);
      setResponse(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap section">
      <div className="measure">
        <h1>Postage calculator</h1>
        <p>Each answer comes from the live API. The request and the JSON are shown below the form.</p>
      </div>

      <form className="form-grid" onSubmit={onSubmit}>
        <CustomSelect id="pg-service" label="Service" value={serviceId} onChange={setServiceId} options={SERVICE_OPTIONS} />
        <label className="field" htmlFor="pg-weight">
          <span>Weight in grams</span>
          <input id="pg-weight" inputMode="numeric" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </label>
        <CustomSelect
          id="pg-mode"
          label="Price by"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'distance', label: 'Distance class' },
            { value: 'pins', label: 'PIN codes' },
          ]}
        />
        {mode === 'distance' ? (
          <CustomSelect
            id="pg-distance"
            label="Distance class"
            value={chosen}
            onChange={setDistance}
            options={service.distances.map((d) => ({ value: d.id, label: d.label }))}
          />
        ) : (
          <>
            <label className="field" htmlFor="pg-from">
              <span>From PIN code</span>
              <input id="pg-from" inputMode="numeric" value={fromPin} onChange={(e) => setFromPin(e.target.value)} />
            </label>
            <label className="field" htmlFor="pg-to">
              <span>To PIN code</span>
              <input id="pg-to" inputMode="numeric" value={toPin} onChange={(e) => setToPin(e.target.value)} />
            </label>
          </>
        )}
        <button type="submit" className="button" disabled={loading}>
          {loading ? 'Loading...' : 'Get price'}
        </button>
      </form>

      <CodeSnippet label="curl" text={`curl "${origin}${lastPath}"`} />

      {error && <p className="notice notice--error" role="alert">{error}</p>}
      {response?.data?.results && (
        <div className="notice" role="status">
          {!response.data.decided && <p>The distance class is not settled. Possible prices, before GST:</p>}
          <ul className="plain">
            {response.data.results.map((r) => (
              <li key={r.distance}>{`${r.distance_label}: Rs ${r.price_inr} plus GST`}</li>
            ))}
          </ul>
        </div>
      )}
      {response && <JsonViewer label="Response" data={response} />}
    </div>
  );
}
