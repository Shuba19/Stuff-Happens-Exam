
import sqlite from 'sqlite3';
import crypto from 'crypto';
import { error } from 'console';
import { DBManager } from '../sqlManager.mjs';
import { resolve } from 'path';

export function addGameLogic(DBManagerCP) {

    DBManagerCP.shuffleDeck = async function(deckName) {
        const deck = await this.getDeckByName(deckName);
        if (!deck) {
            let error = { code: 404, message: "Deck not found" };
            return Promise.reject(error);
        }
        const cards = await new Promise((resolve, reject) => {
            this.db.all(`SELECT idCard FROM CARD WHERE idDeck = ?`, [deck.idDeck], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        if (cards.length === 0) {
            let error = { code: 404, message: "No cards found in the deck" };
            return Promise.reject(error);
        }
        const shuffledDeck = cards.sort(() => Math.random() - 0.5);
        const result = { idCard: shuffledDeck.map(card => card.idCard) };
        return Promise.resolve(result);
    }
    //verify actions
    DBManagerCP.verifyUserAction = async function(action) {
        if (!action.s_Card) {
            let error = { code: 400, message: "Select card is required for this action." };
            return Promise.reject(error);
        }
        if (!action.l_Card && !action.r_Card) {
            let error = { code: 400, message: "Left or right card is required for this action." };
            return Promise.reject(error);
        }
        const r_result = await this.validateRightCard(action.s_Card, action.r_Card);
        const l_result = await this.validateLeftCard(action.s_Card,action.l_Card);
        const result = r_result && l_result;
        return Promise.resolve(result);
    }
    DBManagerCP.validateRightCard = async function(s_Card, r_Card) {
        if(!r_Card)
            return Promise.resolve(1);
        if(s_Card.cardIndex === r_Card.cardIndex)
        {
            let error = { code: 400, message: "Select card and right card cannot be the same." };
            return Promise.reject(error);
        }
        if (s_Card.cardIndex < r_Card.cardIndex)
            return Promise.resolve(1);
        return Promise.resolve(0);
    }
    DBManagerCP.validateLeftCard = async function(s_Card, l_Card) {
        if(!l_Card)
            return Promise.resolve(1);
        if(s_Card.cardIndex === l_Card.cardIndex)
            {
                let error = { code: 400, message: "Select card and light card cannot be the same." };
                return Promise.reject(error);
            }
            if (s_Card.cardIndex > l_Card.cardIndex)
                return Promise.resolve(1);
            return Promise.resolve(0);
    }
    return DBManagerCP;
}