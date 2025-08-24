import React, { useState, useEffect } from 'react';
import './CardPopUp.css';
export default function CardPopUp({ show, onHide, onSave, card = null, deckName = '' }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [cardIndex, setCardIndex] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (show) {
            if (card) {
                setName(card.Name || '');
                setDescription(card.Description || '');
                setCardIndex(card.cardIndex || '');
            } else {
                setName('');
                setDescription('');
                setCardIndex('');
            }
            setError('');
        }
    }, [show, card, deckName]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!name.trim()) {
            setError('Name is required');
            return;
        }
        
        if (!description.trim()) {
            setError('Description is required');
            return;
        }

        if (!cardIndex || cardIndex < 1) {
            setError('Card index must be a positive number');
            return;
        }

        try {
            const cardData = {
                Name: name.trim(),
                Description: description.trim(),
                cardIndex: parseInt(cardIndex),
                deckName: deckName
            };
            if(card)
            {

            }
            await onSave(cardData, card?.idCard || null);
            onHide();
        } catch (error) {
            setError('Failed to save card: ' + error.message);
        }
    };

    const handleClose = () => {
        setName('');
        setDescription('');
        setCardIndex('');
        setError('');
        onHide();
    };

    if (!show) return null;

    return (
        <div className="popup-overlay" onClick={handleClose}>
            <div className="popup-content card-popup" onClick={(e) => e.stopPropagation()}>
                <div className="popup-header">
                    <h3>{card ? 'Edit Card' : 'Create New Card'}</h3>
                    <button className="close-btn" onClick={handleClose}>×</button>
                </div>
                
                <form onSubmit={handleSubmit} className="popup-form">
                    {error && <div className="error-message">{error}</div>}
                    
                    <div className="form-row">
                        <div className="form-group">
                            <label>Card Name:</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter card name"
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Card Index:</label>
                            <input
                                type="number"
                                value={cardIndex}
                                onChange={(e) => setCardIndex(e.target.value)}
                                placeholder="1"
                                min="1"
                                max="100"
                                required
                            />
                        </div>
                    </div>
                    
                    <div className="form-group">
                        <label>Description:</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter card description"
                            rows="3"
                            required
                        />
                    </div>
                    
                    <div className="popup-buttons">
                        <button type="button" onClick={handleClose}>
                            Cancel
                        </button>
                        <button type="submit">
                            {card ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}