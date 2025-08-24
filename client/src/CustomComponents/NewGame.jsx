import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "react-bootstrap";
import { getDeckName } from "./API/API";
import "./Css/NewGame.css";
import {CreateNewGame} from "./API/API";
export default function NewGame() {
    const [deckName, setDeckName] = useState([]);
    const [selectedDeck, setSelectedDeck] = useState(null);
    const [loading, setLoading] = useState(true);
    const Navidex = useNavigate()

    useEffect(() => {
        const fetchDecks = async () => {
            try {
                const dName = await getDeckName();
                setDeckName(dName);
            } catch (error) {
                console.error("Error fetching decks:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDecks();
    }, []);

    const handleDeckSelect = (deck) => {
        setSelectedDeck(deck);
    };

    const handlePlayGame = async () => {
        const res = await CreateNewGame(selectedDeck.Name);
        if (res) {
            Navidex(`/game/${res.idMatch}`);
        } else {
            console.error("Failed to create game");
        }
    };

    if (loading) {
        return <div className="loading">Loading decks...</div>;
    }

    return (
        <div className="new-game-wrapper">
            <div className="new-game-container">
                <div className="deck-list-panel">
                    <h3 className="panel-title-fixed">Choose a Deck</h3>
                    <div className="deck-list">
                        {deckName.length === 0 ? (
                            <p className="no-decks">No decks available</p>
                        ) : (
                            deckName.map((deck) => (
                                <div
                                    key={deck.idDeck || deck.id}
                                    className={`deck-item ${selectedDeck?.idDeck === deck.idDeck ? 'selected' : ''}`}
                                    onClick={() => handleDeckSelect(deck)}
                                >
                                    {deck.Name || deck.name || "Unknown Deck"}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="deck-details-panel">
                    <h3>Deck Details</h3>
                    {selectedDeck ? (
                        <div className="deck-details">
                            <h4>{selectedDeck.Name || selectedDeck.name}</h4>
                            <div className="deck-description">
                                <p>{selectedDeck.Description || selectedDeck.description || "No description available."}</p>
                            </div>
                            <div className="deck-stats">
                                <div className="stat-row">
                                    <span>Cards: {selectedDeck.cardCount || selectedDeck.Cards || "N/A"}</span>
                                </div>
                                <div className="stat-row with-button">
                                    <span>Difficulty: {selectedDeck.Difficulty || selectedDeck.difficulty || "Medium"}</span>
                                    <Button 
                                        className="play-button"
                                        onClick={handlePlayGame}
                                    >
                                        Start Game
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="no-selection">
                            <p>Select a deck to view details and start playing</p>
                        </div>
                    )}
                </div>

                <div className="gif-panel">
                    <div className="gif-container">
                        {selectedDeck ? (
                            <img 
                                src={"/Images/" + selectedDeck.Name + "/Preview.gif"} 
                                alt={`${selectedDeck.Name} preview`}
                                className="deck-gif"
                            />
                        ) : (
                            <p className="no-gif">
                                {selectedDeck ? "No preview available" : "Select a deck to see preview"}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}