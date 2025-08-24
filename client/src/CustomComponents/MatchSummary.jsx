import React from 'react';
import "./Css/Popup.css"; 

export default function MatchSummary({ matchSummary, onClose }) {
    if (!matchSummary || matchSummary.length === 0) {
        return <div>Loading...</div>;
    }

    const getGuessResult = (result, index) => {
        if (index < 3) return "Initial"; 
        return result === 1 ? "Correct" : "Wrong";
    };

    
    const playedCards = matchSummary.slice(3); 
    const correctCount = playedCards.filter(entry => entry.Result === 1).length;
    const totalPlayedCount = playedCards.length;

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                <div className="popup-header">
                    <h2>Match Summary</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>
                
                <div className="popup-stats">
                    <div className="stat-item">
                        <span className="stat-number">{totalPlayedCount}</span>
                        <span className="stat-label">Cards Played</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number correct">{correctCount}</span>
                        <span className="stat-label">Correct</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number wrong">{totalPlayedCount - correctCount}</span>
                        <span className="stat-label">Wrong</span>
                    </div>
                </div>
                
                <div className="popup-body">
                    <h3>Cards Summary:</h3>
                    <div className="cards-container">
                        {matchSummary.map((entry, index) => (
                            <div key={index} className={`card-row ${index < 3 ? 'initial-card' : ''}`}>
                                <div className={`round-number ${index < 3 ? 'initial' : ''}`}>
                                    <span>{index < 3 ? 'I' : `#${index - 2}`}</span>
                                </div>
                                <img 
                                    src={`/Images/${entry.deckName}/${entry.Name}.png`}
                                    alt={entry.Name}
                                    className="card-img"
                                    onError={(e) => {
                                        e.target.src = '/Images/BackCard.png'; 
                                    }}
                                />
                                <div className="card-info">
                                    <span className="card-name">{entry.Name}</span>
                                    <span className="card-index">Index: {entry.cardIndex}</span>
                                </div>
                                <span className={`guess-result ${index < 3 ? 'initial' : ((entry.Result === 1) ? 'correct' : 'wrong')}`}>
                                    {getGuessResult(entry.Result, index)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}