import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "react-bootstrap";
import { getDeckName } from "./API/API";
import "./Css/Admin.css";
import DeckPopUp from "./AdminCom/DeckPopUp";
import CardPopUp from './AdminCom/CardPopUp';
import {createDeck,updateDeckInfo,getAllDecks,updateCard, createCard, deleteCard, deleteDeck} from "./API/AdminAPI";

export default function Admin() {
    const [deckName, setDeckName] = useState([]);
    const [selectedDeck, setSelectedDeck] = useState(null);
    const [selectedCard, setSelectedCard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDeckPopup, setShowDeckPopup] = useState(false);
    const [editingDeck, setEditingDeck] = useState(null);
    const [saving, setSaving] = useState(false);
    const [showCardPopup, setShowCardPopup] = useState(false);
    const [editingCard, setEditingCard] = useState(null);
    const NaviDex = useNavigate();

    useEffect(() => {
        const fetchDecks = async () => {
            try {
                const dName = await getAllDecks();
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
        setSelectedCard(null); 
    };

    const handleCardClick = (card) => {
        setSelectedCard(card);
    };

    const handleCreateNewDeck = () => {
        setEditingDeck(null);
        setShowDeckPopup(true);
    };
    const handleDeleteSDeck = async (deck) => {
        const response = await deleteDeck(deck.Name);
        if (response.ok) {
            const updatedDecks = await getAllDecks();
            setDeckName(updatedDecks);
            setSelectedDeck(null);
            setSelectedCard(null);
        }
    }
    const handleEditDeck = (deck) => {
        setEditingDeck(deck);
        setShowDeckPopup(true);
    };

    const handleSaveDeck = async (deckData, deckId) => {
        setSaving(true);
        try {
            if (deckId) {
                const oldName = editingDeck ? editingDeck.Name : deckData.Name;
                deckData.oldName = oldName;
                await updateDeckInfo(deckData);
            } else {
                const body ={
                    Name: deckData.Name,
                    Description: deckData.Description,
                    Difficulty: deckData.Difficulty || "Medium",
                    Enabled: deckData.Enabled ? 1 : 0
                }
                await createDeck(body);
            }
            const dName = await getAllDecks();
            setDeckName(dName);
            setSelectedDeck((prev) => ({
                ...prev,
                Name: deckData.Name,
                Description: deckData.Description,
                Difficulty: deckData.Difficulty || "Medium",
                Enabled: deckData.Enabled ? 1 : 0
            }));
            setSelectedCard(null);
        } catch (error) {
            throw error;
        } finally {
            setSaving(false);
        }
    };

    const handleAddCard = () => {
        if (!selectedDeck) {
            alert('Please select a deck first');
            return;
        }
        setEditingCard(null);
        setShowCardPopup(true);
    };

    const handleEditCard = (card) => {
        setEditingCard(card);
        setShowCardPopup(true);
    };
    const handleDeleteCard = async (card) => {
        card.deckName = selectedDeck.Name
        const response = await deleteCard(card);
        if (response.ok) {
            const updatedDecks = await getAllDecks();
            setDeckName(updatedDecks);
            setSelectedDeck((prev) => ({
                ...prev,
                cardList: prev.cardList.filter((c) => c.idCard !== card.idCard)
            }));
            setSelectedCard(null);
        }
        else {
            console.error("Error deleting card:", response);
        }
    }

    const handleSaveCard = async (cardData, cardId) => {
        if(cardId) {
            try {
                const data = {
                    deckName: selectedDeck.Name,
                    oldName: editingCard ? editingCard.Name : cardData.Name,
                    Name: cardData.Name,
                    Description: cardData.Description,
                    cardIndex: cardData.cardIndex || 0
                }
                const response = await updateCard(data);
                if (response.ok) {
                    const updatedDecks = await getAllDecks();
                    setDeckName(updatedDecks);
                    
                    setSelectedDeck((prev) => ({
                        ...prev,
                        cardList: prev.cardList.map((c) =>
                            c.idCard === cardId ? { ...cardData, idCard: cardId } : c  
                        )
                    }));
                    
                    setSelectedCard({ ...cardData, idCard: cardId });
                }
            } catch (error) {
                console.error("Error updating card:", error);
            }
        } else {
            try {
                const response = await createCard(cardData);
                if (response.ok) {
                    const updatedDecks = await getAllDecks();
                    setDeckName(updatedDecks);
                    
                    const newCardData = await response.json();
                    setSelectedDeck((prev) => ({
                        ...prev,
                        cardList: [...(prev.cardList || []), newCardData]  
                    }));
                }
            } catch (error) {
                console.error("Error saving card:", error);
            }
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
                            <>
                                {deckName.map((deck) => (
                                    <div
                                        key={deck.idDeck || deck.id}
                                        className={`deck-item ${selectedDeck?.idDeck === deck.idDeck ? 'selected' : ''}`}
                                        onClick={() => handleDeckSelect(deck)}
                                    >
                                        {deck.Name || deck.name || "Unknown Deck"}
                                    </div>
                                ))}
                                
                                <div
                                    key="CreateNewDeck"
                                    className="deck-item create-deck-item"
                                    onClick={handleCreateNewDeck}
                                >
                                    + Create New Deck
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="deck-details-panel">
                    <h3>Deck Details</h3>
                    {selectedDeck ? (
                        <div className="deck-details">
                            <h4>{selectedDeck.Name || selectedDeck.name}</h4>
                            <div className="deck-stats">
                                <div className="stat-row with-button">
                                    <Button variant="danger"  onClick={() => { handleDeleteSDeck(selectedDeck) }}>
                                        Delete
                                    </Button>
                                    <Button className="edit-deck-btn" variant="outline-primary" onClick={() => handleEditDeck(selectedDeck)}>
                                        Edit Deck
                                    </Button>
                                    
                                    <Button className="edit-deck-btn" variant="outline-primary" onClick={handleAddCard}>
                                        Add Card
                                    </Button>
                                </div>
                            </div>
                            
                            <div className="deck-cards">
                                <h5>Cards in this deck:</h5>
                                <div className="cards-grid">
                                    {selectedDeck.cardList && selectedDeck.cardList.length > 0 ? (
                                        selectedDeck.cardList.map((card, index) => (
                                            <div
                                            key={card.idCard ? `card-${card.idCard}` : `new-card-${index}-${Date.now()}`}
                                                className={`card-item ${selectedCard?.idCard === card.idCard ? 'selected' : ''}`}
                                                onClick={() => handleCardClick(card)}
                                            >
                                                <div className="card-header">
                                                    <span className="card-name">{card.Name || "Unknown Card"}</span>
                                                    <span className="card-index">#{card.cardIndex || index + 1}</span>
                                                </div>
                                                <div className="card-description">
                                                    <p>{card.Description || "No description available"}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="no-cards">No cards available in this deck</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="no-selection">
                            <p>Select a deck to view details and manage cards</p>
                        </div>
                    )}
                </div>

                <div className="card-details-panel">
                    <h3>Card Details</h3>
                    {selectedCard ? (
                        <div className="card-details">
                            <h4>{selectedCard.Name}</h4>
                            <div className="card-info">
                                <div className="info-row">
                                    <label>Card Index:</label>
                                    <span>{selectedCard.cardIndex}</span>
                                </div>
                                <div className="info-row">
                                    <label>Description:</label>
                                    <p>{selectedCard.Description}</p>
                                </div>
                                <div className="card-actions">
                                    <Button variant="primary" size="sm" onClick={() => handleEditCard(selectedCard)}>
                                        Edit Card
                                    </Button>
                                    <Button variant="danger" size="sm" onClick={() => { handleDeleteCard(selectedCard) }}>
                                        Delete Card
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="no-card-selection">
                            <p>Select a card to view details</p>
                        </div>
                    )}
                </div>
            </div>
            <DeckPopUp
                show={showDeckPopup}
                onHide={() => setShowDeckPopup(false)}
                onSave={handleSaveDeck}
                deck={editingDeck}
                isLoading={saving}
            />
            <CardPopUp
                show={showCardPopup}
                onHide={() => setShowCardPopup(false)}
                onSave={handleSaveCard}
                card={editingCard}
                deckName={selectedDeck?.Name || ''}
            />
        </div>
    );
}