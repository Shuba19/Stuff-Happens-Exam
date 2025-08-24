import React from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";
import "./Css/Home.css";

export default function Home({ isLogged }) {
    const navigate = useNavigate();

    const btnLoginHandler = () => {
        navigate("/login");
    }

    const btnRoundHandler = () => {
        navigate("/SingleRound");
    }

    const btnStartNewGameHandler = () => {
        navigate("/newGame");
    }

    return (
        <div className="home-wrapper">
            <img src={"/Images/HomeBack.png"} alt="BackGround" className="bground" />
            <div className="home-overlay">
                <div className="home-container">
                    <div className="home-panel">
                        <div className="home-title">
                            <h1>Welcome to Stuff Happens!</h1>
                        </div>
                        <div className="home-body">
                            <p>
                                Stuff Happens is a card game where players try to collect cards that describe various situations, and events.
                            </p>
                            <p>
                                The game is played with a deck of cards, each card representing a unique situation or event.
                            </p>
                            <p>
                                In each round the player must drag the card in the top and has to guess the correct position, based on the index of the cards
                                and the description of the card.
                            </p>
                            <p>
                                If you want to try the game, you can start a trial round.
                            </p>
                            <div className="div-button-home">
                                <Button variant="primary" onClick={btnRoundHandler}>
                                    Start Round
                                </Button>
                                {!isLogged ? (
                                    <Button variant="outline-primary" onClick={btnLoginHandler}>
                                        Login
                                    </Button>
                                ) : (
                                    <Button variant="success" onClick={btnStartNewGameHandler}>
                                        Start New Game
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}