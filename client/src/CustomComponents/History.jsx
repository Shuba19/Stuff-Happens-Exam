import React, { useState, useEffect } from "react";
import { getAllMatches } from './API/API.js';
import MatchRow from './MatchRow.jsx';
import "./Css/History.css";

export default function History() {
    const [matchesNF, setNF] = useState([]);
    const [matchesF, setF] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const matches = await getAllMatches();
                const notFinished = matches.filter(match => match.State === "NotFinished");
                const finished = matches.filter(match => match.State === "Finished").sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
                setNF(notFinished);
                setF(finished);
            } catch (error) {
                console.error("Error fetching matches:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMatches();
    }, []);

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    const totalMatches = matchesF.length;
    const wins = matchesF.filter(match => match.Result === "Win" || match.Result === true).length;
    const losses = totalMatches - wins;

    return (
        <div className="history-container">
            <div className="history-left">
                <div className="stats-box">
                    <h3>Match Statistics</h3>
                    <div className="stats-grid">
                        <div className="stat-item">
                            <span className="stat-label">Total Matches:</span>
                            <span className="stat-value">{totalMatches}</span>
                        </div>
                        <div className="stat-item win-loss-row">
                            <div className="win-loss-container">
                                <div className="win-stat">
                                    <span className="stat-label">Wins:</span>
                                    <span className="stat-value wins">{wins}</span>
                                    <span className="stat-label">  Losses:</span>
                                    <span className="stat-value losses">{losses}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="ongoing-matches-box">
                    <h3>Ongoing Matches</h3>
                    <div className="matches-list">
                        {matchesNF.length === 0 ? (
                            <p className="no-matches">No ongoing matches</p>
                        ) : (
                            matchesNF.map((match, index) => (
                                <MatchRow 
                                    key={`ongoing-${match.idMatch || index}`}
                                    match={match}
                                    type="ongoing"
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>
            <div className="history-right">
                <div className="finished-matches-box">
                    <h3>Finished Matches</h3>
                    <div className="matches-list">
                        {matchesF.length === 0 ? (
                            <p className="no-matches">No finished matches</p>
                        ) : (
                            matchesF.map((match, index) => (
                                <MatchRow 
                                    key={`finished-${match.idMatch || index}`}
                                    match={match}
                                    type="finished"
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}