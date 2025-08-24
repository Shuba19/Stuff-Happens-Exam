import React, { useState, useEffect } from 'react';
import './DeckPopUp.css';

export default function DeckPopUp({ show, onHide, onSave, deck = null }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [difficulty, setDifficulty] = useState('Medium');
    const [enabled, setEnabled] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (show) {
            if (deck) {
                setName(deck.Name || '');
                setDescription(deck.Description || '');
                setDifficulty(deck.Difficulty || 'Medium');
                setEnabled(deck.Enabled === 1);
            } else {
                setName('');
                setDescription('');
                setDifficulty('Medium');
                setEnabled(false);
            }
            setError('');
        }
    }, [show, deck]);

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

        const deckData = {
            Name: name.trim(),
            Description: description.trim(),
            Difficulty: difficulty,
            Enabled: enabled ? 1 : 0
        };

        try {
            await onSave(deckData, deck?.idDeck || null);
            onHide();
        } catch (error) {
            setError('Failed to save deck');
        }
    };

    const handleClose = () => {
        setName('');
        setDescription('');
        setDifficulty('Medium');
        setEnabled(false);
        setError('');
        onHide();
    };

    if (!show) return null;

    return (
        <div className="popup-overlay" onClick={handleClose}>
            <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                <div className="popup-header">
                    <h3>{deck ? 'Edit Deck' : 'Create New Deck'}</h3>
                    <button className="close-btn" onClick={handleClose}>×</button>
                </div>
                
                <form onSubmit={handleSubmit} className="popup-form">
                    {error && <div className="error-message">{error}</div>}
                    
                    <div className="form-group">
                        <label>Name:</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter deck name"
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Description:</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter deck description"
                            rows="3"
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Difficulty:</label>
                        <select
                            value={difficulty}
                            onChange={(e) => setDifficulty(e.target.value)}
                        >
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                    </div>
                    
                    <div className="form-group checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                checked={enabled}
                                onChange={(e) => setEnabled(e.target.checked)}
                            />
                            Enable deck
                        </label>
                    </div>
                    
                    <div className="popup-buttons">
                        <button type="button" onClick={handleClose}>Cancel</button>
                        <button type="submit">{deck ? 'Update' : 'Create'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}