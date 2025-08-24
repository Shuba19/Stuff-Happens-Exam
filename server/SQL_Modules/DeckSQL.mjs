
import sqlite from 'sqlite3';
import crypto from 'crypto';
import { error } from 'console';
import { DBManager } from '../sqlManager.mjs';

export function addDeckFunctions(DBManagerCP) {


    DBManagerCP.getDecks = async function () {
        const SQL = `SELECT d.*, COUNT(c.idCard) as cardCount
                     FROM DECK d INNER JOIN CARD c ON d.idDeck = c.idDeck
                        WHERE d.Enabled = 1
                     GROUP BY d.idDeck
                     HAVING COUNT(c.idCard) >= 15`;
        return new Promise((resolve, reject) => {
            this.db.all(SQL, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
    DBManagerCP.getAllDecks = async function () {
        const SQL = `SELECT * FROM DECK  `;
        return new Promise((resolve, reject) => {
            this.db.all(SQL, [], async (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    try {
                        const enrichedRows = await Promise.all(
                            rows.map(async (row) => {
                                const cards = await this.getAdminAllcards(row.idDeck);
                                return {
                                    ...row,
                                    cardList: cards,
                                    cardCount: cards.length
                                };
                            })
                        );
                        resolve(enrichedRows);
                    } catch (error) {
                        reject(error);
                    }
                }
            });
        });
    }
    DBManagerCP.getDeckByName = async function (name) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM DECK WHERE Name = ?`, [name], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }
    DBManagerCP.createDeck = async function (name, description = 'No description', Difficulty = 'Medium') {
        const existingDeck = await this.getDeckByName(name);
        if (existingDeck) {
            const error = { code: 400, message: "Already Exist" }
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            this.db.run(`INSERT INTO DECK (Name, Description, Difficulty) VALUES (?,?,?)`, [name, description, Difficulty], function (err) {
                if (err) reject(err);
                else resolve({ idDeck: this.lastID, Name: name });
            });
        });
    }
    DBManagerCP.deleteDeck = async function (name) {
        const deck = await this.getDeckByName(name);
        if (!deck) {
            const error = { code: 404, message: "Deck not found" };
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            this.db.run(`DELETE FROM DECK WHERE Name = ?`, [name], function (err) {
                if (err) reject(err);
                else resolve({ message: 'Deck deleted successfully' });
            });
        });
    }
    DBManagerCP.updateDeck = async function (oldName, newName, newDescription, Difficulty = 'Medium', Enabled = 0) {
        const deck = await this.getDeckByName(oldName);
        if (!deck) {
            const error = { code: 404, message: "Deck not found" };
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            this.db.run(
                `UPDATE DECK SET Name = ?, Description = ?, Difficulty = ?, Enabled = ? WHERE Name = ?`,
                [newName, newDescription,Difficulty, Enabled,oldName], function (err) {
                    if (err) reject(err);
                    else resolve({ message: 'Deck updated successfully' });
                }
            );
        });
    }
    DBManagerCP.getCounterDeckCards = async function (idDeck) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT COUNT(*) as count FROM CARD WHERE idDeck = ?`, [idDeck], (err, row) => {
                if (err) reject(err);
                else resolve(row.count);
            });
        });
    }
    return DBManagerCP;
}