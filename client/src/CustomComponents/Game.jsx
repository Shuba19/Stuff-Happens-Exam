import React, {useState, useEffect} from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import {Button, Form, Tab, Spinner, Alert} from "react-bootstrap";
import Table from "./Table.jsx";
import './Css/SingleRound.css'; 
import {RetrieveCards, getDeckInfo} from './API/API.js';
import {useParams} from "react-router-dom";

export default function Game() {
    const { idGame } = useParams();
    const [topCard, setTopCard] = useState(null);
    const [handCards, setHandCards] = useState([]);
    const [loading, setLoading] = useState(false); 
    const [error, setError] = useState(null);
    const [gameStarted, setGameStarted] = useState(false);
    
    const [backgroundStyle, setBackgroundStyle] = useState({
        backgroundImage: "url('/Images/')"
    });

    useEffect(() => {
        const fetchDeckInfo = async () => {
            try {
                const data = await getDeckInfo(idGame);                
                if (data && data.Name) {
                    const imageUrl = `/Images/${data.Name}/Background.png`;                    
                    const newBackgroundStyle = {
                        backgroundImage: `url('${imageUrl}')`
                    };
                    setBackgroundStyle(newBackgroundStyle);                    
                } else {
                    console.error('Deck information not found or missing Name property:', data);
                }
            } catch (err) {
                console.error('Error fetching deck info:', err);
            }
        };
        
        if (idGame) {
            fetchDeckInfo();
        }
    }, [idGame]);

    const handleDropCard = () => {};
    
    const fetchCards = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await RetrieveCards(idGame);
            const gInfo = data.gameTableInfo;
            setTopCard(gInfo.table);
            setHandCards(gInfo.hand);
            setGameStarted(true);
        } catch (err) {
            console.error('Error fetching cards:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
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
                        onClick={fetchCards}
                        className="start-game-button"
                    >
                        Start Game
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
                single={false} 
                idGame={idGame}
            />
        </div>
    );
}