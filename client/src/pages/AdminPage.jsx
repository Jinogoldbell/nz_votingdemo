import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';

const initialParty = { name: '', leader: '', description: '', colour: '#16845b' };

export default function AdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [party, setParty] = useState(initialParty);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      setDashboard(await api('/admin/dashboard'));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function addParty(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = await api('/admin/parties', { method: 'POST', body: party });
      setParty(initialParty);
      setMessage(`${data.party.name} was added and is available on open ballots.`);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.details?.map((item) => item.message).join('. ') || requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const totalVotes = dashboard?.elections.reduce((total, election) => total + election.totalVotes, 0) || 0;

  return (
    <section className="admin-page">
      <header className="admin-header">
        <div>
          <p className="eyebrow">ADMINISTRATION</p>
          <h1>Election dashboard</h1>
          <p>Manage fictional parties and review submitted demo votes.</p>
        </div>
        <button className="button button-outline" onClick={loadDashboard} disabled={loading}>Refresh counts</button>
      </header>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}
      {loading && <p className="loading">Loading administration dashboard…</p>}
      {dashboard && (
        <>
          <div className="admin-stats">
            <article className="admin-stat"><span>Recorded demo votes</span><strong>{totalVotes}</strong></article>
            <article className="admin-stat"><span>Parties</span><strong>{dashboard.parties.length}</strong></article>
            <article className="admin-stat"><span>Elections</span><strong>{dashboard.elections.length}</strong></article>
          </div>

          <div className="admin-columns">
            <section className="form-card admin-form-card">
              <p className="eyebrow">PARTY MANAGEMENT</p>
              <h2>Add a party</h2>
              <form onSubmit={addParty}>
                <label>Party name<input required minLength="2" maxLength="100" value={party.name} onChange={(event) => setParty({ ...party, name: event.target.value })} /></label>
                <label>Party leader<input required minLength="2" maxLength="100" value={party.leader} onChange={(event) => setParty({ ...party, leader: event.target.value })} /></label>
                <label>Description <span className="field-hint">Optional · up to 500 characters</span><textarea rows="4" maxLength="500" value={party.description} onChange={(event) => setParty({ ...party, description: event.target.value })} /></label>
                <label>Party colour<input type="color" value={party.colour} onChange={(event) => setParty({ ...party, colour: event.target.value })} /></label>
                <button className="button button-full" disabled={busy}>{busy ? 'Adding party…' : 'Add party'}</button>
              </form>
            </section>

            <section className="admin-results">
              <div className="admin-section-heading">
                <div><p className="eyebrow">LIVE DEMO TALLIES</p><h2>Votes and winners</h2></div>
                <span>Admin only</span>
              </div>
              <p className="muted">Counts can change while an election is open. A demo winner is the party with the most votes; ties are shown.</p>
              {dashboard.elections.length === 0 && <p className="muted">No elections have been created yet.</p>}
              {dashboard.elections.map((election) => (
                <article className="admin-election-card" key={election._id}>
                  <div className="admin-election-heading">
                    <div><h3>{election.title}</h3><span className="status-pill">{election.status}</span></div>
                    <strong>{election.totalVotes} votes</strong>
                  </div>
                  {election.winners.length > 0 && (
                    <p className="admin-winner">
                      {election.status === 'closed'
                        ? election.winners.length > 1 ? 'Winner tie: ' : 'Winner: '
                        : election.winners.length > 1 ? 'Current tie: ' : 'Current leader: '}
                      {election.winners.map((winner) => winner.name).join(' · ')}
                    </p>
                  )}
                  {election.winners.length === 0 && <p className="muted admin-no-votes">No votes submitted yet.</p>}
                  <div className="admin-vote-list">
                    {election.partyResults.map((result) => (
                      <div className="admin-vote-row" key={result.party._id}>
                        <span><i style={{ backgroundColor: result.party.colour }} />{result.party.name}</span>
                        <strong>{result.votes}</strong>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          </div>
        </>
      )}
    </section>
  );
}
