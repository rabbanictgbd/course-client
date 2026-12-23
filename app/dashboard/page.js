'use client';
import { ErrorMessage, Loading } from '@/components/States';
import { useFetch } from '@/lib/useFetch';

export default function Overview() {
  const { data, error, reload } = useFetch('/dashboard');
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const max = Math.max(1, ...data.chart.map((row) => row.value));
  return (
    <>
      <h1>Overview</h1>
      <div className="grid">
        {data.cards.map((card) => (
          <div className="card" key={card.label}>
            {card.label}
            <p className="stat">{card.value}</p>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Enrollments by status</h3>
        {data.chart.map((row) => (
          <div className="bar-row" key={row.label}>
            <span>{row.label}</span>
            <div>
              <div className="bar" style={{ width: `${(row.value / max) * 100}%` }} />
            </div>
            <span>{row.value}</span>
          </div>
        ))}
      </div>
    </>
  );
}
