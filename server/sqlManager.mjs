let t_deck = `CREATE TABLE IF NOT EXISTS DECK (
    idDeck INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL UNIQUE,
    Description TEXT NOT NULL,
    Difficulty TEXT NOT NULL DEFAULT 'Medium'),
    Enabled INTEGER NOT NULL DEFAULT 0`;
let t_user = `CREATE TABLE IF NOT EXISTS USER (
    idUser INTEGER PRIMARY KEY AUTOINCREMENT,
    Username TEXT NOT NULL UNIQUE,
    Password TEXT NOT NULL,
    Salt TEXT NOT NULL,
    Role TEXT NOT NULL DEFAULT 'User')`;
let t_card = `CREATE TABLE IF NOT EXISTS CARD (
    idCard INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    Description TEXT NOT NULL,
    cardIndex INTEGER NOT NULL,
    idDeck INTEGER NOT NULL,
    FOREIGN KEY (idDeck) REFERENCES DECK(idDeck) ON DELETE CASCADE ON UPDATE CASCADE)`;
let t_match = `CREATE TABLE IF NOT EXISTS MATCH (
    idMatch INTEGER PRIMARY KEY AUTOINCREMENT,
    idUser INTEGER NOT NULL,
    idDeck INTEGER NOT NULL,
    startedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    finishedAt DATETIME,
    State TEXT NOT NULL DEFAULT 'NotFinished',
    DeckSeed TEXT NOT NULL,
    Result TEXT,
    Foreign Key (idUser) REFERENCES USER(idUser) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (idDeck) REFERENCES DECK(idDeck) ON DELETE CASCADE ON UPDATE CASCADE)`;
let t_matchHistory = `CREATE TABLE IF NOT EXISTS MATCHHISTORY (
    idMatchHistory INTEGER PRIMARY KEY AUTOINCREMENT,
    idMatch INTEGER NOT NULL,
    idCard INTEGER NOT NULL,
    result INTEGER NOT NULL,
    R_Card TEXT,
    L_Card TEXT,
    FOREIGN KEY (idMatch) REFERENCES MATCH(idMatch) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (idCard) REFERENCES CARD(idCard) ON DELETE CASCADE ON UPDATE CASCADE)`;

import fs from 'fs';
import sqlite from 'sqlite3';
import crypto from 'crypto';
import { error } from 'console';
import { addUserFunctions } from './SQL_Modules/UserSQL.mjs';
import { addDeckFunctions } from './SQL_Modules/DeckSQL.mjs';
import { addCardFunctions } from './SQL_Modules/CardSQL.mjs';
import { addMatchFunctions } from './SQL_Modules/MatchSQL.mjs';
import { addGameLogic } from './SQL_Modules/GameLogic.mjs';
export class DBManager {
    constructor() {
        this.db = new sqlite.Database('db.sqlite', (err) => { if (err) throw err; });
        this.MaxDeckCards = 50;
        addUserFunctions(this);
        addDeckFunctions(this);
        addCardFunctions(this);
        addMatchFunctions(this);
        addGameLogic(this);
    }
    async createTables() {
        const runAsync = (sql) => {
            return new Promise((resolve, reject) => {
                this.db.run(sql, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        };
        return runAsync(t_user)
            .then(() => runAsync(t_deck))
            .then(() => runAsync(t_card))
            .then(() => runAsync(t_match))
            .then(() => runAsync(t_matchHistory))
            .catch(err => {});
    }
    async Populate() {
        const JsonPop = JSON.parse(fs.readFileSync('.\\Request\\JsonPop.json', 'utf8'));
        const User = JsonPop.user;
        const Deck = JsonPop.Deck;
        for (const user of User) {
            try {
                await this.registerUser(user.name.toString(), user.password.toString(), user.role.toString());
            } catch (err) {}
        }
        for (const deck of Deck) {
            try {
                await this.createDeck(deck.Name, deck.Description, deck.Difficulty);
            } catch (err) { }
        }
        for (const deck of Deck) {
            for (const card of deck.Cards) {
                try {
                    await this.createCard(card.Name, card.Description, card.cardIndex, deck.Name);
                } catch (err) {}
            }
        }
    }
}
