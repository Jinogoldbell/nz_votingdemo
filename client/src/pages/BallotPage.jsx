import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BallotPage() {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [ballot, setBallot] = useState(null);
  const [partyId, setPartyId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/elections/${electionId}/ballot`)
      .then(setBallot)
      .catch((requestError) => setError(requestError.message));
  }, [electionId]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api(`/elections/${electionId}/ballot`, {
        method: 'POST',
        body: { partyId },
      });
      await refreshUser();
      navigate('/', { state: { notice: result.message } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !ballot) return <div className="narrow-content"><div className="alert alert-error" role="alert">{error}</div><Link className="text-link" to="/">Return to overview</Link></div>;
  if (!ballot) return <p className="loading">Loading ballot…</p>;

  return (
    <section className="ballot-page">
      <Link className="back-link" to="/">← Back to overview</Link>
      <div className="ballot-heading">
        <p className="eyebrow">DEMO BALLOT</p>
        <h1>{ballot.election.title}</h1>
        <p>Choose one fictional party for your demo vote.</p>
      </div>
      <div className="notice-box ballot-notice">Your party choice is stored as an anonymous demo ballot. An account can submit once per election.</div>
      {ballot.hasVoted ? (
        <div className="success-panel">
          <span className="success-icon" aria-hidden="true">✓</span>
          <div><h2>Vote submitted</h2><p>This account has already voted in this demo election. Your choice is not displayed or linked to your profile.</p></div>
        </div>
      ) : (
        <form className="ballot-form" onSubmit={submit}>
          <section className="vote-section">
            <div className="vote-section-title"><span>1</span><div><h2>Choose a party</h2><p>Select the party you want to support.</p></div></div>
            <div className="choice-grid">
              {ballot.parties.map((party) => (
                <label className={`choice-card ${partyId === party._id ? 'choice-selected' : ''}`} key={party._id}>
                  <input type="radio" name="party" value={party._id} checked={partyId === party._id} onChange={() => setPartyId(party._id)} required />
                  <span className="party-dot" style={{ backgroundColor: party.colour }} />
                  <span><strong>{party.name}</strong><small>{party.description}</small></span>
                </label>
              ))}
              {ballot.parties.length === 0 && <p className="muted">No parties are available for this election.</p>}
            </div>
          </section>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <div className="submit-row"><p>Review your choice before submitting. You cannot change a submitted vote.</p><button className="button" disabled={busy || !partyId}>{busy ? 'Submitting…' : 'Submit demo vote'}</button></div>
        </form>
      )}
    </section>
  );
}
