import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Css/MatchRow.css";
import MatchSummary from "./MatchSummary.jsx";
import { getMatchHistory } from './API/API.js';

export default function MatchRow({ match, type }) {
    const [showPopup, setShowPopup] = useState(false);
    const [matchHistory, setMatchHistory] = useState(null);
    const Navidex = useNavigate();
    const handlePlay = () => {
        Navidex(`/game/${match.idMatch}`);
    };

    const finishedHistoryHandler = async () => {
        const matchHistory = await getMatchHistory(match.idMatch);
        setMatchHistory(matchHistory);
        setShowPopup(true);
    }

    const closePopup = () => {
        setShowPopup(false);
        setMatchHistory(null);
    }

    const getResultDisplay = (result) => {
        if (result === true || result === "Win" || result === 1) {
            return "Win";
        } else if (result === false || result === "Loss" || result === 0) {
            return "Loss";
        }
        return result || "Unknown";
    };

    return (
        <>
            <div className={`match-row ${type}`} onClick={type === "finished" ? finishedHistoryHandler : null}>
                <div className="match-info">
                    <span className="deck-name">
                        {match.DeckName || match.deckName || "Unknown Deck" }
                        {match.startedAt}
                    </span>
                    {type === "finished" && (
                        <span className={`match-result ${getResultDisplay(match.Result).toLowerCase()}`} >
                            {getResultDisplay(match.Result)}
                        </span>
                    )}
                </div>

                {type === "ongoing" && (
                    <button className="play-button" onClick={handlePlay}>
                        Play
                    </button>
                )}
            </div>
            {showPopup && (
                <MatchSummary
                    matchSummary={matchHistory}
                    onClose={closePopup}
                />
            )}
        </>
    );
}