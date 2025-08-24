import sqlite from 'sqlite3';
import crypto from 'crypto';
import { error } from 'console';
import { DBManager } from '../sqlManager.mjs';

export function addCardFunctions(DBManagerCP) {

    //Card
    DBManagerCP.createCard = async function (name, description, cardIndex, nameDeck) {
        const Deck = await this.getDeckByName(nameDeck);
        if (!Deck) {
            let error = { code: 404, message: "Deck not found" };
            return Promise.reject(error);
        }
        const existingCard = await this.getCardByCardNameDeckName(name, nameDeck);
        if (existingCard) {
            let error = { code: 400, message: "Card already exists in this deck" };
            return Promise.reject(error);
        }
        const indexCard = await this.getCardFromIndex(nameDeck, cardIndex);
        console.log("indexCard", indexCard);
        if (indexCard) {
            let error = { code: 400, message: `Card with index ${cardIndex} already exists in this deck.` };
            return Promise.reject(error);
        }
        const cardCount = await this.getCounterDeckCards(Deck.idDeck);
        if (cardCount >= this.MaxDeckCards) {
            let error = { code: 400, message: `Cannot add more than ${this.MaxDeckCards} cards to a deck.` };
            return Promise.reject(error);
        }

        return new Promise((resolve, reject) => {
            this.db.run(`INSERT INTO CARD (Name,Description, cardIndex, idDeck) VALUES (?,?, ?, ?)`, [name, description, cardIndex, Deck.idDeck], function (err) {
                if (err) reject(err);
                else resolve({ idCard: this.lastID, Name: name, Description: description, cardIndex: cardIndex, idDeck: Deck.idDeck });
            });
        });
    }
    DBManagerCP.getCardFromIndex = async function (nameDeck, cardIndex) {
        const SQL = `
        SELECT * FROM CARD WHERE idDeck = (SELECT idDeck FROM DECK WHERE Name = ?) AND cardIndex = ?`;
        return new Promise((resolve, reject) => {
            this.db.get(SQL, [nameDeck, cardIndex], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }
    DBManagerCP.getAdminAllcards = async function (idDeck) {
        return new Promise((resolve, reject) => {
            this.db.all(`
                SELECT * FROM CARD c
                WHERE c.idDeck = ?
                ORDER BY c.cardIndex`, [idDeck], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
    DBManagerCP.getCardByCardNameDeckName = async function (cardName, deckName) {
        let SQL = `
                SELECT c.idCard, c.Name, c.Description, c.idDeck
                FROM CARD c
                INNER JOIN DECK d ON c.idDeck = d.idDeck
                WHERE c.Name = ? AND d.Name = ?`;
        return new Promise((resolve, reject) => {
            this.db.get(SQL, [cardName, deckName], (err, row) => {
                if (err) {
                    let error = { code: 404, message: "Card not found" };
                    reject(error);
                } else {
                    resolve(row);
                }
            });
        });

    }
    DBManagerCP.getCardById = async function (idCard, idDeck) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT idCard,d.Name as deckName,c.Name,c.Description, c.cardIndex FROM CARD c 
                INNER JOIN DECK d ON c.idDeck = d.idDeck
                WHERE c.idCard = ? AND c.idDeck = ?`, [idCard, idDeck], (err, row) => {
                if (err) reject(err);
                else { resolve(row) };
            });
        });
    }
    DBManagerCP.getCardByIdCardFront = async function (idCard, idDeck) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT idCard,d.Name as deckName,c.Name,c.Description FROM CARD c
                INNER JOIN DECK d ON c.idDeck = d.idDeck
                 WHERE c.idCard = ? AND d.idDeck = ?`, [idCard, idDeck], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }
    DBManagerCP.updateCard = async function (oldName, DeckName, newName, newDescription, newCardIndex) {
        const card = await this.getCardByCardNameDeckName(oldName, DeckName);
        if (!card) {
            const error = { code: 404, message: "Card not found" };
            return Promise.reject(error);
        }
        const indexCard = await this.getCardFromIndex(DeckName, newCardIndex);
        if (indexCard && indexCard.idCard !== card.idCard) {
            const error = { code: 400, message: `Card with index ${newCardIndex} already exists in this deck.` };
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            this.db.run(`UPDATE CARD SET Name = ?, Description = ?,cardIndex = ? WHERE idCard = ?`, [newName, newDescription, newCardIndex, card.idCard], function (err) {
                if (err) reject(err);
                else resolve({ message: 'Card updated successfully' });
            });
        });
    }
    DBManagerCP.deleteCard = async function (name, deckName) {
        const card = await this.getCardByCardNameDeckName(name, deckName);
        if (!card) {
            const error = { code: 404, message: "Card not found" };
            return Promise.reject(error);
        }
        const indexCard = await this.getCardFromIndex(card.idDeck, card.cardIndex);
        if (indexCard) {
            const error = { code: 404, message: "Card index not found" };
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            this.db.run(`DELETE FROM CARD WHERE idCard = ?`, [card.idCard], function (err) {
                if (err) reject(err);
                else resolve({ message: 'Card deleted successfully' });
            });
        });
    }

    return DBManagerCP;
};