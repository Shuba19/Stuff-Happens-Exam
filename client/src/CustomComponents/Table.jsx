import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import CustomCard from "./Card.jsx";
import "./Css/TableCss.css";
import "./Css/Button.css";
import { responseAnonymGame, ValidateUserAction, drawCard, getMatchHistory } from './API/API.js';
import MatchSummary from "./MatchSummary.jsx";
export default function Table({ topCard: initialTopCard, handCards: initialHandCards, onDropCard, single, idGame }) {
  const timer = 30;
  const [topCard, setTopCard] = useState(initialTopCard);
  const [handCards, setHandCards] = useState(initialHandCards);
  const [dropIndex, setDropIndex] = useState(null);
  const [timeLeft, setTimeLeft] = useState(timer);
  const [gameActive, setGameActive] = useState(true);
  const [timeFinished, setTimeFinished] = useState(false);
  const [showResultImage, setShowResultImage] = useState(false);
  const [resultType, setResultType] = useState('');
  const [showButton, setShowButton] = useState(false);
  const [isImageFading, setIsImageFading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [matchHistory, setMatchHistory] = useState(null);
  const [gameFinished, setGameFinished] = useState(false);
  const intervalRef = useRef(null);  
  const Navidex = useNavigate();


  const finishedHistoryHandler = async () => {
    const matchHistory = await getMatchHistory(idGame);

    setMatchHistory(matchHistory);
    setShowPopup(true);
  }

  const closePopup = () => {
    setShowPopup(false);
    setMatchHistory(null);
    setGameFinished(true);
    setShowButton(true);
  }
  useEffect(() => {
    if (gameActive && topCard) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            setGameActive(false);
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            if (single) {
              showResult('timer', 2000, true);
              setTopCard(null);
            } else {
              setTimeFinished(true);
            }
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
    }
  }, [gameActive, topCard, single, idGame]);

  const showResult = (type, duration = 1000, showButtonAfter = true) => {
    setResultType(type);
    setShowResultImage(true);
    setIsImageFading(false);

    setTimeout(() => {
      setIsImageFading(true);

      setTimeout(() => {
        setShowResultImage(false);
        setIsImageFading(false);
        if (showButtonAfter) {
          setShowButton(true);
        }
      }, 300);
    }, duration);
  };

  const showEndGame = (won) => {
    setResultType(won ? 'win' : 'lose');
    setShowResultImage(true);
    setIsImageFading(false);

    setTimeout(() => {
      setIsImageFading(true);

      setTimeout(() => {
        setShowResultImage(false);
        finishedHistoryHandler(idGame)
      }, 300);
    }, 2000);
  };

  const handleEndTimer = () => {
    setTimeFinished(false);
    const action = {
      "timer": true,
      "action": {
        "s_Card": { "idCard": topCard.idCard }
      }
    }
    setTopCard(null);
    ValidateUserAction(idGame, action).then(data => {
      if (data) {
        if (data.State === "NotFinished") {
          showResult('timer', 2000, true);
        } else {
          showEndGame(data.winned === "WIN");
        }
      }
    })
  }

  const handleDragStart = (e) => {
    e.dataTransfer.setData("text/plain", "topCard");
    e.dataTransfer.effectAllowed = "move";
  };

  const drawCardFromDeck = async () => {
    if (idGame) {
      try {
        const data = await drawCard(idGame);
        if (data.finished) {
          showEndGame(data.result);
          return;
        }
        setTopCard(data);
        setGameActive(true);
        setTimeLeft(timer);
        setShowButton(false);

      } catch (error) {
        console.error('Error drawing new card:', error);
      }
    }
  }

  const handleButtonClick = () => {
    setShowButton(false);

    if (single) {
      Navidex("/");
    } else {
      if(gameFinished){
        Navidex("/newGame")
      }
      else{
      drawCardFromDeck();
      }
    }
  };

  const handleDrop = async (e, index) => {
    e.preventDefault();
    setGameActive(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (topCard) {
      const oldHC = [...handCards];
      const newHand = [...handCards];
      const insertAt = index !== null && index !== undefined ? index : handCards.length;
      newHand.splice(insertAt, 0, topCard);
      setHandCards(newHand);

      let action = {
        "action": {
          "s_Card": { "idCard": topCard.idCard },
          "l_Card": { "idCard": null },
          "r_Card": { "idCard": null }
        }
      }

      if (insertAt == 0) {
        action.action.r_Card.idCard = newHand[1].idCard;
      } else if (insertAt == handCards.length) {
        action.action.l_Card.idCard = newHand[handCards.length - 1].idCard;
      } else {
        action.action.l_Card.idCard = newHand[insertAt - 1].idCard;
        action.action.r_Card.idCard = newHand[insertAt + 1].idCard;
      }

      setTopCard(null);
      setDropIndex(null);
      const msg = {
        timer: false,
        action: action
      }
      const data = single ? await responseAnonymGame(action) : await ValidateUserAction(idGame, msg);
      if (onDropCard) onDropCard(topCard, insertAt);

      if (data) {
        if (data.result) {
          newHand[insertAt].cardIndex = data.s_Card.cardIndex;
          setHandCards([...newHand]);
        } else {
          setHandCards(oldHC);
        }

        if (!single) {
          if (data.State === "NotFinished") {
            showResult(data.result ? 'correct' : 'wrong', 1000, true);
          } else {
            showEndGame(data.winned === "WIN");
          }
        } else {
          showResult(data.result ? 'correct' : 'wrong', 1000, true);
        }
      }
    }
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDropIndex(index);
  };

  const handleDragLeave = () => {
    setDropIndex(null);
  };

  
  const getImageSrc = (type) => {
    switch (type) {
      case 'correct': return '/Images/Right.png';
      case 'wrong': return '/Images/Lose.png';
      case 'timer': return '/Images/timer.png';
      case 'win': return '/Images/EGWin.png';
      case 'lose': return '/Images/EGLose.png';
      default: return '/Images/Lose.png';
    }
  };

  return (
    <div className="table-root">
      <div className="table-first-row">
        <div className="table-back-card">
          <img src={"/Images/BackCard.png"} alt="Back Card" className="table-back-card-img" />
        </div>

        {topCard ? (
          <div draggable onDragStart={handleDragStart} className="table-top-card">
            <CustomCard
              name={topCard.Name}
              description={topCard.Description}
              id={topCard.id}
              imageUrl={"/Images/" + topCard.deckName + "/" + topCard.Name + ".png"}
              cardIndex={null}
            />
          </div>
        ) : (
          <div className="table-spacer"></div>
        )}

        <div className="table-spacer"></div>
      </div>

      <div className="table-hand-zone">
        <div className="timer-display">
          {timeLeft}s
        </div>

        {handCards.length === 0 ? (
          <div
            onDrop={e => handleDrop(e, 0)}
            onDragOver={e => handleDragOver(e, 0)}
            onDragLeave={handleDragLeave}
            className={`table-drop-empty${dropIndex === 0 ? " active" : ""}`}
          >
            Drop a card here
          </div>
        ) : (
          <>
            <div
              onDrop={e => handleDrop(e, 0)}
              onDragOver={e => handleDragOver(e, 0)}
              onDragLeave={handleDragLeave}
              className={`table-drop-divider${dropIndex === 0 ? " active" : ""}`}
            />
            {handCards.map((card, idx) => (
              <React.Fragment key={`card-${card.idCard}-${idx}`}>
                <div className="table-card-container">
                  <CustomCard
                    name={card.Name}
                    description={card.Description}
                    id={card.id}
                    imageUrl={"/Images/" + card.deckName + "/" + card.Name + ".png"}
                    cardIndex={card.cardIndex}
                  />
                </div>
                <div
                  onDrop={e => handleDrop(e, idx + 1)}
                  onDragOver={e => handleDragOver(e, idx + 1)}
                  onDragLeave={handleDragLeave}
                  className={`table-drop-divider${dropIndex === idx + 1 ? " active" : ""}`}
                />
              </React.Fragment>
            ))}
          </>
        )}
      </div>

      {showResultImage && (
        <div className="result-overlay">
          <img
            src={getImageSrc(resultType)}
            alt="Result"
            className={`result-image ${isImageFading ? 'fade-out' : ''}`}
          />
        </div>
      )}
      {showButton && (
        <div className="button-overlay">
          <button
            className="button"
            onClick={handleButtonClick}
          >
            {single ? "Home" : (gameFinished? "New Game":"New Round")}
          </button>
        </div>
      )}
      {timeFinished && handleEndTimer()}

      {showPopup && (
        <MatchSummary
          matchSummary={matchHistory}
          onClose={closePopup}
        />
      )}
    </div>
  );
}