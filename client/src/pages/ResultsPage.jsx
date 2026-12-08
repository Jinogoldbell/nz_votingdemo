import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';

export default function ResultsPage() {
  const { electionId } = useParams();
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/elections/${electionId}/results`)
      .then(setResults)
      .catch((requestError) => setError(requestError.message));
  }, [electionId]);

  if (error) return <div className="narrow-content"><div className="alert alert-error" role="alert">{error}</div><Link className="text-link" to="/">Return to overview</Link></div>;
  if (!results) return <p className="loading">Loading results…</p>;

  const maxPartyVotes = Math.max(1, ...results.partyResults.map((item) => item.votes));
  return (
    <section className="results-page">
      <Link className="back-link" to="/">← Back to overview</Link>
      <p className="eyebrow">PUBLISHED DEMO RESULTS</p>
      <h1>{results.election.title}</h1>
      <p className="results-total">{results.totalBallots} anonymous demo ballots recorded</p>
      <section className="results-card results-winner">
        <h2>{results.winners.length === 0 ? 'No winner yet' : results.winners.length === 1 ? 'Demo winner' : 'Demo tie'}</h2>
        <p>{results.winners.length === 0 ? 'No votes have been recorded.' : results.winners.map((party) => party.name).join(' · ')}</p>
      </section>
      <section className="results-card results-party-card"><h2>Party votes</h2>
          {results.partyResults.length === 0 ? <p className="muted">No parties are available.</p> : results.partyResults.slice().sort((a, b) => b.votes - a.votes).map((item) => (
            <div className="result-row" key={item.party._id}>
              <div className="result-label"><span>{item.party.name}</span><strong>{item.votes}</strong></div>
              <div className="progress-track"><span style={{ width: `${(item.votes / maxPartyVotes) * 100}%`, backgroundColor: item.party.colour }} /></div>
            </div>
          ))}
      </section>
      <p className="results-disclaimer">These are fictional demo results only. The administrator dashboard displays current counts; only published results appear here.</p>
    </section>
  );
}
