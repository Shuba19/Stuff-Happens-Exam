import React, {useState, useEffect} from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import {Button, Form, Tab, Spinner, Alert} from "react-bootstrap";
import Table from "./Table.jsx";
import './Css/SingleRound.css'; 
import {fetchAnonymGame} from './API/API.js';

export default function SingleRound() {
    const [topCard, setTopCard] = useState(null)
    const [handCards, setHandCards] = useState([]);
    const [loading, setLoading] = useState(false); 
    const [error, setError] = useState(null);
    const [gameStarted, setGameStarted] = useState(false); 

    const backgroundStyle = {
        backgroundImage: "url('/Images/Pokemon/Background.png')"
    };

    const fetchCards = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await fetchAnonymGame();
            setTopCard(data.table);
            setHandCards(data.hand);
            setGameStarted(true); 
        } catch (err) {
            console.error('Error fetching cards:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    const handleDropCard = () => {};
    const startGame = () => {
        fetchCards();
    };

    if (loading) {
        return (
            <div className="single-round-background" style={backgroundStyle}>
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                    <div className="text-center">
                        <Spinner animation="border" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </Spinner>
                        <p className="mt-2">Loading game...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="single-round-background" style={backgroundStyle}>
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                    <Alert variant="danger">
                        <Alert.Heading>Error loading game</Alert.Heading>
                        <p>{error}</p>
                        <Button variant="outline-danger" onClick={fetchCards}>
                            Try Again
                        </Button>
                    </Alert>
                </div>
            </div>
        );
    }

    if (!gameStarted) {
        return (
            <div className="single-round-background" style={backgroundStyle}>
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                    <Button 
                        variant="primary" 
                        onClick={startGame}
                        size="lg"
                        style={{
                            padding: '15px 30px',
                            fontSize: '18px',
                            fontWeight: 'bold'
                        }}
                    >
                        Start Round
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="single-round-background" style={backgroundStyle}>
            <Table
                topCard={topCard}
                handCards={handCards}
                onDropCard={handleDropCard}
                draggable
                single={true} 
            />
        </div>
    );
}