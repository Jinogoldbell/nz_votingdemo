import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

function formatDate(value) {
  return new Intl.DateTimeFormat('en-NZ', { dateStyle: 'medium' }).format(new Date(value));
}

export default function HomePage() {
  const [elections, setElections] = useState([]);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    api('/elections')
      .then((data) => setElections(data.elections))
      .catch((requestError) => setError(requestError.message));
  }, []);

  const openElection = elections.find((election) => election.status === 'open'
    && new Date(election.startDate) <= new Date() && new Date(election.endDate) >= new Date());

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">YOUR VOICE, YOUR CHOICE</p>
          <h1>Explore how voting works.</h1>
          <p className="hero-intro">
            A safe, fictional demonstration where you choose one party, submit your vote,
            and see published results.
          </p>
          {openElection && (
            <Link className="button" to={user ? `/elections/${openElection._id}/ballot` : '/register'}>
              {user ? 'View demo ballot' : 'Get started'} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
        <div className="hero-aside">
          <div className="hero-symbol" aria-hidden="true">✓</div>
          <p className="eyebrow">ONE DEMO VOTE</p>
          <h2>Choose a party.<br />Submit your vote.</h2>
          <p>Practice the voting flow using fictional parties and demo accounts.</p>
        </div>
      </section>

      <section className="content-section">
        {location.state?.notice && <div className="alert alert-success" role="status">{location.state.notice}</div>}
        <div className="section-heading">
          <div>
            <p className="eyebrow">DEMO ELECTIONS</p>
            <h2>Choose where to begin</h2>
          </div>
        </div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {!error && elections.length === 0 && <p className="muted">No demo elections are available yet. Run the server seed command.</p>}
        <div className="election-grid">
          {elections.map((election) => {
            const isOpen = election._id === openElection?._id;
            return (
              <article className="election-card" key={election._id}>
                <div className="card-topline">
                  <span className={`status-pill ${isOpen ? 'status-open' : ''}`}>
                    {isOpen ? 'Voting open' : election.resultsPublished ? 'Results published' : election.status}
                  </span>
                  <span className="card-dates">{formatDate(election.startDate)} – {formatDate(election.endDate)}</span>
                </div>
                <h3>{election.title}</h3>
                <p>{election.description || 'A fictional election for learning and demonstration.'}</p>
                <div className="card-actions">
                  {isOpen && (
                    <Link className="text-link" to={user ? `/elections/${election._id}/ballot` : '/register'}>
                      {user ? 'Open ballot' : 'Create an account'} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                  {election.resultsPublished && (
                    <Link className="text-link" to={`/elections/${election._id}/results`}>View results →</Link>
                  )}
                  {!isOpen && !election.resultsPublished && <span className="muted">Not accepting demo votes</span>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="info-strip">
        <div><span className="info-number">01</span><h3>Choose a party</h3><p>Review the fictional parties and select one.</p></div>
        <div><span className="info-number">02</span><h3>Submit your vote</h3><p>Confirm your choice to record an anonymous demo ballot.</p></div>
        <div><span className="info-number">03</span><h3>One vote per account</h3><p>The demo blocks repeat submissions for the same election.</p></div>
      </section>
    </>
  );
}
