
import { useEffect, useState } from "react";
import "./App.css";

const initialCandidates = ["Suresh", "Deepank", "Abhik"];

function App() {
  const [votes, setVotes] = useState(() => {
    try {
      const savedVotes = localStorage.getItem("classMonitorVotes");

      if (!savedVotes) return [];

      const parsedVotes = JSON.parse(savedVotes);

      if (!Array.isArray(parsedVotes)) return [];

      // Remove invalid or incomplete old votes
      return parsedVotes.filter(
        (vote) =>
          vote &&
          typeof vote.studentName === "string" &&
          vote.studentName.trim() !== "" &&
          initialCandidates.includes(vote.candidate)
      );
    } catch (error) {
      console.error("Error loading saved votes:", error);
      return [];
    }
  });

  const [studentName, setStudentName] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState("Suresh");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem("classMonitorVotes", JSON.stringify(votes));
  }, [votes]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const totalVotes = votes.length;

  const getCandidateVotes = (candidate) =>
    votes.filter((vote) => vote.candidate === candidate);

  const candidateResults = initialCandidates
    .map((candidate) => ({
      name: candidate,
      count: getCandidateVotes(candidate).length,
    }))
    .sort((a, b) => b.count - a.count);

  const highestVotes = candidateResults[0].count;

  const winners =
    highestVotes > 0
      ? candidateResults.filter(
          (candidate) => candidate.count === highestVotes
        )
      : [];

  const isTie = winners.length > 1;

  const handleVote = (e) => {
    e.preventDefault();

    const name = studentName.trim();

    if (!name) {
      showToast("Please enter your name!", "error");
      return;
    }

    if (!selectedCandidate) {
      showToast("Please select a candidate!", "error");
      return;
    }

    const alreadyVoted = votes.some(
      (vote) =>
        vote &&
        typeof vote.studentName === "string" &&
        vote.studentName.trim().toLowerCase() === name.toLowerCase()
    );

    if (alreadyVoted) {
      showToast("You have already voted!", "error");
      return;
    }

    const newVote = {
      id: Date.now(),
      studentName: name,
      candidate: selectedCandidate,
    };

    setVotes((previousVotes) => [...previousVotes, newVote]);

    setStudentName("");
    setSelectedCandidate("Suresh");

    showToast("Your vote has been submitted successfully!");
  };

  const deleteVote = (id) => {
    setVotes((previousVotes) =>
      previousVotes.filter((vote) => vote.id !== id)
    );

    showToast("Vote deleted successfully!");
  };

  return (
    <div className="app">
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span>{toast.type === "success" ? "✓" : "!"}</span>
          {toast.message}
        </div>
      )}

      <header className="header">
        <h2>Voting System</h2>
        <span className="status">● Election Live</span>
      </header>

      <main className="container">
        <section className="hero">
          <p className="eyebrow">CLASS MONITOR ELECTION</p>
          <h1>Your Vote, Your Voice.</h1>
          <p>Choose your class monitor and make your vote count.</p>
        </section>

        <section className="vote-section">
          <div className="section-heading">
            <h2>Cast Your Vote</h2>
            <p>Enter your details and select your candidate.</p>
          </div>

          <form onSubmit={handleVote} className="vote-form">
            <div className="form-group">
              <label htmlFor="studentName">Your Name</label>
              <input
                id="studentName"
                type="text"
                placeholder="Enter your full name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="candidate">Select Candidate</label>
              <select
                id="candidate"
                value={selectedCandidate}
                onChange={(e) => setSelectedCandidate(e.target.value)}
              >
                {initialCandidates.map((candidate) => (
                  <option key={candidate} value={candidate}>
                    {candidate}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="submit-btn">
              Submit Vote →
            </button>
          </form>
        </section>

        <section className="results-section">
          <div className="section-heading">
            <h2>Election Results</h2>
            <p>Live voting statistics and candidate performance.</p>
          </div>

          <div className="total-votes">
            <span>Total Votes</span>
            <strong>{totalVotes}</strong>
          </div>

          {totalVotes > 0 && (
            <div className="winner-banner">
              <div className="winner-icon">🏆</div>
              <div>
                <span className="winner-label">
                  {isTie ? "IT'S A TIE!" : "CURRENT WINNER"}
                </span>
                <h3>{winners.map((winner) => winner.name).join(" & ")}</h3>
                <p>{highestVotes} vote(s)</p>
              </div>
            </div>
          )}

          <div className="candidate-grid">
            {candidateResults.map((candidate) => {
              const percentage =
                totalVotes === 0
                  ? 0
                  : Math.round((candidate.count / totalVotes) * 100);

              const isWinner =
                totalVotes > 0 && candidate.count === highestVotes;

              return (
                <div
                  className={`candidate-card ${isWinner ? "winner-card" : ""}`}
                  key={candidate.name}
                >
                  <div className="candidate-top">
                    <h3>{candidate.name}</h3>

                    {isWinner && (
                      <span className="winner-badge">
                        🏆 Leading Candidate
                      </span>
                    )}
                  </div>

                  <strong className="vote-count">{candidate.count}</strong>
                  <span className="vote-text">Votes</span>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>

                  <span className="percentage">{percentage}%</span>
                </div>
              );
            })}
          </div>

          <div className="leaderboard">
            <h3>Candidate Leaderboard</h3>

            {candidateResults.map((candidate, index) => (
              <div className="leaderboard-row" key={candidate.name}>
                <span className="rank">#{index + 1}</span>
                <span>{candidate.name}</span>

                <strong className="leader-votes">
                  {candidate.count} votes
                </strong>
              </div>
            ))}
          </div>
        </section>

        <section className="voters-section">
          <div className="section-heading">
            <h2>Voter List</h2>
            <p>Students who have already submitted their votes.</p>
          </div>

          {votes.length === 0 ? (
            <div className="empty-state">
              <span>🗳️</span>
              <h3>No votes yet</h3>
              <p>Be the first student to cast a vote!</p>
            </div>
          ) : (
            <div className="voter-list">
              {votes.map((vote) => (
                <div className="voter-row" key={vote.id}>
                  <div>
                    <h4>{vote.studentName}</h4>
                    <p>Voted for {vote.candidate}</p>
                  </div>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteVote(vote.id)}
                  >
                    Delete Vote
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>Voting System © 2026 | Class Monitor Election</p>
      </footer>
    </div>
  );
}

export default App;
