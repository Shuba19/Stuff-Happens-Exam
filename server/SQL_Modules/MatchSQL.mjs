import sqlite from 'sqlite3';
import crypto from 'crypto';
import { error, table } from 'console';
import "datejs"
export function addMatchFunctions(DBManagerCP) {

    //Match
    DBManagerCP.createMatch = async function (idUser, deckName) {
        const Deck = await this.getDeckByName(deckName);
        if (!Deck) {
            let error = { code: 404, message: "Deck not found" };
            return Promise.reject(error);
        }
        const Seed = await this.shuffleDeck(deckName);
        const deckSeed = JSON.stringify(Seed);
        return new Promise((resolve, reject) => {
            this.db.run(`INSERT INTO MATCH (idUser, idDeck, DeckSeed) VALUES (?, ?,?)`, [idUser, Deck.idDeck, deckSeed], function (err) {
                if (err) reject(err);
                else resolve({ idMatch: this.lastID, idUser: idUser });
            });
        });
    }
    DBManagerCP.getCountAction = async function (idMatch, idUser) {
        const SQL = `
        SELECT COUNT(*) as count FROM MATCHHISTORY mh
         INNER JOIN MATCH m ON m.idMatch = mh.idMatch
         WHERE m.idMatch = ? AND m.idUser = ?;`;
        return new Promise((resolve, reject) => {
            this.db.get(SQL, [idMatch, idUser], (err, row) => {
                if (err) {
                    console.error("Error executing SQL:", err);
                    reject(err);
                } else {
                    resolve(row.count);
                }
            });
        });
    }
    DBManagerCP.gameStart = async function (idMatch, idUser) {
        const exstGame = await this.getMatchInfo(idMatch, idUser);
        if (!exstGame) {
            let error = { code: 404, message: "Game not found" };
            return Promise.reject(error);
        }
        if (exstGame.State !== 'NotFinished') {
            let error = { code: 400, message: "Game already finished" };
            return Promise.reject(error);
        }
        const handCards = await this.getHandCards(idMatch, idUser, exstGame);
        const topCard = await this.drawCard(idMatch, idUser, exstGame);
        const response = {
            hand: handCards,
            table: topCard,
        }
        return Promise.resolve(response);
    }
    DBManagerCP.getHandCards = async function (idMatch, idUser, match) {
        const HandCards = [];
        const idCards = await JSON.parse(match.DeckSeed).idCard;
        for (let i = 0; i < 3; i++) {
            const card = await this.getCardById(idCards[i], match.idDeck);
            HandCards.push(card);
        }
        const winnedCard = await this.getWinnedCards(idMatch, idUser);
        HandCards.push(...winnedCard);
        HandCards.sort((a, b) => a.cardIndex - b.cardIndex);
        return Promise.resolve(HandCards);
    }
    DBManagerCP.drawCard = async function (idMatch, idUser, match) {
        const count = await this.getCountAction(idMatch, idUser);
        const newCard = JSON.parse(match.DeckSeed).idCard;
        const cardDrawn = await this.getCardByIdCardFront(newCard[count + 3], match.idDeck);
        return Promise.resolve(cardDrawn);
    }
    DBManagerCP.getMatchesByUser = async function (idUser) {
        return new Promise((resolve, reject) => {
            const SQL = `SELECT m.idMatch, d.Name as DeckName, m.State, m.Result,m.startedAt FROM  MATCH m
            INNER JOIN DECK d ON m.idDeck = d.idDeck
            WHERE m.idUser = ?
            ORDER BY m.startedAt DESC`
            this.db.all(SQL, [idUser], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
    DBManagerCP.getDeckInfoByMatch = async function (idMatch, idUser) {
        const SQL = `SELECT d.Name, d.idDeck FROM DECK d
        INNER JOIN MATCH m ON d.idDeck = m.idDeck  
        WHERE m.idMatch = ? AND m.idUser = ?`;
        return new Promise((resolve, reject) => {
            this.db.get(SQL, [idMatch, idUser], (err, row) => {
                if (err) reject(err);
                else if (row) {
                    resolve(row);
                } else {
                    let error = { code: 404, message: "Deck not found for this match" };
                    reject(error);
                }
            });
        });
    }
    DBManagerCP.getStateMatch = async function (idMatch, idUser) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT State FROM MATCH WHERE idMatch = ? AND idUser = ?`, [idMatch, idUser], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }
    DBManagerCP.getMatchInfo = async function (idMatch, idUser) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM MATCH WHERE idMatch = ? AND idUser = ?`, [idMatch, idUser], (err, row) => {
                if (err) reject(err);
                else if (row) {
                    resolve(row);
                } else {
                    let error = { code: 404, message: "Match not found" };
                    reject(error);
                }
            });
        });
    }
    DBManagerCP.getMatchHistory = async function (idMatch, idUser) {
        const matchInfo = await this.getMatchInfo(idMatch, idUser);
        if (!matchInfo) {
            let error = { code: 404, message: "Match not found" };
            return Promise.reject(error);
        }
        const matchCard = [];
        const idCards = await JSON.parse(matchInfo.DeckSeed).idCard;
        for (let i = 0; i < 3; i++) {
            let card = await this.getCardById(idCards[i], matchInfo.idDeck);
            card.Result = -1;
            card.idMatch = idMatch;

            matchCard.push(card);
        }
        return new Promise((resolve, reject) => {
            const SQL = `SELECT m.idMatch, mh.idMatchHistory, d.Name as deckName,
             c.Name as Name, mh.result as Result, m.State, c.cardIndex
            FROM MATCHHISTORY mh
            INNER JOIN CARD c ON mh.idCard = c.idCard
            INNER JOIN MATCH m ON mh.idMatch = m.idMatch
            INNER JOIN DECK d ON m.idDeck = d.idDeck
            WHERE m.idMatch = ? AND m.idUser = ?
            ORDER BY mh.idMatchHistory`;
            this.db.all(SQL, [idMatch, idUser], (err, rows) => {
                if (err) reject(err);
                else resolve(matchCard.concat(rows));
            });
        });
    }
    DBManagerCP.getAllMatchesHistories = async function (idUser) {
        return new Promise((resolve, reject) => {
            const SQL = `SELECT m.idMatch, mh.idMatchHistory, d.Name as DeckName, c.Name as CardName,
             mh.result as Result, m.State, m.startedAt
            FROM MATCHHISTORY mh
            INNER JOIN CARD c ON mh.idCard = c.idCard
            INNER JOIN MATCH m ON mh.idMatch = m.idMatch
            INNER JOIN DECK d ON m.idDeck = d.idDeck
            WHERE  m.idUser = ?
            ORDER BY m.startedAt DESC`;
            this.db.all(SQL, [idUser], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
    //match History
    DBManagerCP.checkExistingAction = async function (idMatch, action) {
        const s_Card = action.s_Card;
        const r_Card = action.r_Card ? action.r_Card.idCard : null;
        const l_Card = action.l_Card ? action.l_Card.idCard : null;
        const query = `SELECT COUNT(*) as count FROM MATCHHISTORY WHERE idMatch = ? AND idCard = ? AND R_Card IS ? AND L_Card IS ?`;
        return new Promise((resolve, reject) => {
            this.db.get(query, [idMatch, s_Card.idCard, r_Card, l_Card], (err, row) => {
                if (err) reject(err);
                else if (row) {
                    resolve(row.count > 0);
                }
            });
        });


    }
    DBManagerCP.createMatchHistory = async function (idMatch, idUser, action) {
        if (!action.s_Card) {
            let error = { code: 400, message: "Select card is required for this action." };
            return Promise.reject(error);
        }
        const exstGame = await this.getMatchInfo(idMatch, idUser);
        if (!exstGame) {
            let error = { code: 404, message: "Game not found" };
            return Promise.reject(error);
        }
        if (exstGame.State !== 'NotFinished') {
            let error = { code: 400, message: "Game already finished" };
            return Promise.reject(error);
        }


        const s_Card = action.s_Card ? await this.getCardById(action.s_Card.idCard, exstGame.idDeck) : null;
        const l_Card = action.l_Card ? await this.getCardById(action.l_Card.idCard, exstGame.idDeck) : null;
        const r_Card = action.r_Card ? await this.getCardById(action.r_Card.idCard, exstGame.idDeck) : null;
        const actionCheck = {
            s_Card: s_Card,
            l_Card: l_Card,
            r_Card: r_Card
        }
        const existingAction = await this.checkExistingAction(idMatch, actionCheck);
        if (existingAction) {
            let error = { code: 400, message: "Action already exists in match history" };
            return Promise.reject(error);
        }

        const result = await this.verifyUserAction(actionCheck);
        if (result !== 1 && result !== 0) {
            let error = { code: 400, message: "Invalid action result" };
            return Promise.reject(error);
        }
        const message = {
            result,
            response: result ? "Correct" : "Wrong",
            s_Card: result ? s_Card : null,
        }
        return new Promise((resolve, reject) => {
            const idCard = action.s_Card ? action.s_Card.idCard : null;
            const r_Card = action.r_Card ? action.r_Card.idCard : null;
            const l_Card = action.l_Card ? action.l_Card.idCard : null;
            this.db.run(`INSERT INTO MATCHHISTORY (idMatch, idCard, result, R_Card, L_Card) VALUES (?, ?, ?, ?, ?)`, [idMatch, idCard, result, r_Card, l_Card], function (err) {
                if (err) reject(err);
                else resolve(message);
            });
        });
    }
    DBManagerCP.updateMatchTimer = async function (idMatch, idUser, action) {
        const exstGame = await this.getMatchInfo(idMatch, idUser);
        if (!exstGame) {
            let error = { code: 404, message: "Game not found" };
            return Promise.reject(error);
        }
        if (exstGame.State !== 'NotFinished') {
            let error = { code: 400, message: "Game already finished" };
            return Promise.reject(error);
        }
        if (!action || !action.s_Card) {
            let error = { code: 400, message: "Select card is required for this action." };
            return Promise.reject(error);
        }
        const extMove = await this.checkExistingAction(idMatch, action);
        if (extMove) {
            let error = { code: 400, message: "Action already exists in match history" };
            return Promise.resolve(error);
        }
        const SQL = `
        INSERT INTO MATCHHISTORY (idMatch, idCard, result, R_Card, L_Card)
        VALUES (?, ?, ?, ?, ?)`;
        return new Promise((resolve, reject) => {
            this.db.run(SQL, [idMatch, action.s_Card.idCard, 0, null, null], function (err) {
                if (err) {
                    console.error("Error inserting match history:", err);
                    reject(err);
                } else {
                    resolve({ message: "Action recorded due to timer run out" });
                }
            });
        });
    }
    DBManagerCP.updateMatchState = async function (idMatch, idUser) {
        const exstGame = await this.getStateMatch(idMatch, idUser);
        if (!exstGame) {
            let error = { code: 404, message: "Game not found" };
            return Promise.reject(error);
        }
        const errorCount = await this.getMatchErrorCount(idMatch);
        const winCount = await this.getMatchCorrectCount(idMatch);
        if (errorCount < 3 && winCount < 3) {
            let message = { code: 200, message: "Game cannot be finished, not enough wins or errors", State: "NotFinished" };
            return Promise.resolve(message);
        }
        const FinishState = (winCount >= 3) ? 'Win' : 'Lost';
        const timeStamp = (new Date()).toString("yyyy-MM-dd HH:mm:ss");

        return new Promise((resolve, reject) => {
            this.db.run(`UPDATE MATCH SET finishedAt = ?, State = 'Finished', Result = ? WHERE idMatch = ?`, [timeStamp, FinishState, idMatch], function (err) {
                if (err) {
                    let error = { code: 500, message: "Error updating match state" };
                    reject(error);
                }
                else resolve({ message: 'Match state updated successfully', State: FinishState, winned: (winCount >= 3) ? "WIN" : "LOSE" });
            });
        });
    }
    DBManagerCP.getMatchErrorCount = async function (idMatch) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT COUNT(*) as count FROM MATCHHISTORY WHERE idMatch = ? AND result = 0`, [idMatch], (err, row) => {
                if (err) reject(err);
                else resolve(row.count);
            });
        });
    }

    DBManagerCP.getMatchCorrectCount = async function (idMatch) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT COUNT(*) as count FROM MATCHHISTORY WHERE idMatch = ? AND result = 1`, [idMatch], (err, row) => {
                if (err) reject(err);
                else resolve(row.count);
            });
        });
    }
    DBManagerCP.getWinnedCards = async function (idMatch, idUser) {
        return new Promise((resolve, reject) => {
            const SQL = `SELECT c.idCard, d.Name as deckName, c.Name, c.cardIndex, c.Description
             FROM MATCHHISTORY mh
            INNER JOIN DECK d ON c.idDeck = d.idDeck
            INNER JOIN CARD c ON mh.idCard = c.idCard
            INNER JOIN MATCH m ON mh.idMatch = m.idMatch
            WHERE m.idMatch = ? AND m.idUser = ? AND mh.result = 1`;
            this.db.all(SQL, [idMatch, idUser], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
    //anonym func
    DBManagerCP.anonymStartGame = async function () {
        const shuffleDeck = await this.shuffleDeck("Pokemon");
        if (!shuffleDeck) {
            let error = { code: 404, message: "Deck not found" };
            return Promise.reject(error);
        }
        const response = {
            hand: [],
            table: []
        }
        for (let i = 0; i < 3; i++) {
            response.hand.push(await DBManagerCP.getCardById(shuffleDeck.idCard[i], 1));
        }
        response.table = await DBManagerCP.getCardByIdCardFront(shuffleDeck.idCard[3], 1);
        response.hand.sort((a, b) => a.cardIndex - b.cardIndex);
        return Promise.resolve(response);
    }
    DBManagerCP.getAnonymAction = async function (action) {
        if (!action.s_Card) {
            let error = { code: 400, message: "Select card is required for this action." };
            return Promise.reject(error);
        }
        const s_Card = action.s_Card ? await this.getCardById(action.s_Card.idCard, 1) : null;
        const l_Card = action.l_Card ? await this.getCardById(action.l_Card.idCard, 1) : null;
        const r_Card = action.r_Card ? await this.getCardById(action.r_Card.idCard, 1) : null;
        const actionCheck = {
            s_Card: s_Card,
            l_Card: l_Card,
            r_Card: r_Card
        }
        const result = await this.verifyUserAction(actionCheck);
        if (result !== 1 && result !== 0) {
            let error = { code: 400, message: "Invalid action result" };
            return Promise.reject(error);
        }
        const message = {
            result,
            response: result ? "Correct" : "Wrong",
            s_Card: result ? s_Card : null,
        }
        return Promise.resolve(message);
    }
    return DBManagerCP;
}