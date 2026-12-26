import identity from '../content/identity.json';
import { SOURCE_URL } from '../content/site';
import snapshot from '../generated/snapshot.json';

export default function StatusPage() {
  const { meta, notifications } = snapshot;
  return (
    <div className="wrap section">
      <div>
        <h1>Sources and coverage</h1>
        <p>
          Data checked on <strong>{meta.checked_on}</strong>. {meta.counts.services} services from{' '}
          {meta.counts.notifications} Gazette notifications listed on the{' '}
          <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">India Post notifications page</a>. A later
          notification may have changed a rate.
        </p>
      </div>

      <div className="table-scroll table-scroll--wide" role="region" aria-label="Gazette notifications" tabIndex={0}>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Notification</th>
              <th scope="col">Date</th>
              <th scope="col">In force</th>
              <th scope="col">Tables</th>
              <th scope="col">Copy read</th>
            </tr>
          </thead>
          <tbody>
            {notifications.map((n) => (
              <tr key={n.id}>
                <th scope="row">{n.number}</th>
                <td className="nowrap">{n.date}</td>
                <td className="nowrap">{n.in_force}</td>
                <td>{n.tables.join(', ')}</td>
                <td>{n.copy_type === 'official' ? 'Official PDF' : 'Third-party copies'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section>
        <h2>Not provided</h2>
        <ul className="plain">
          {identity.project.notProvided.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
