
import sqlite from 'sqlite3';
import crypto from 'crypto';
import { error } from 'console';
import { DBManager } from '../sqlManager.mjs';

export function addUserFunctions(DBManagerCP) {
    DBManagerCP.tryLogin = async function (username, password) {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM USER WHERE Username = ?';
            this.db.get(sql, [username], (err, row) => {
                if (err) { reject(err); }
                else if (row === undefined) { resolve(false); }
                else {
                    const user = { idUser: row.idUser, Username: row.Username, Role: row.Role };
                    const salt = Buffer.from(row.Salt, 'hex');
                    crypto.scrypt(password, salt, 32, (err, hashedPassword) => {
                        if (err) reject(err);
                        if (!crypto.timingSafeEqual(Buffer.from(row.Password, 'hex'), hashedPassword))
                            resolve(false);
                        else resolve(user);
                    });
                }
            });
        });

    }    
    DBManagerCP.getUserByName =    async function(username) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM USER WHERE Username = ?`, [username], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }
    DBManagerCP.registerUser =    async function(username, password, role = 'User') {
        const existingUser = await this.getUserByName(username);
        if (existingUser) {
            let error = new Error('User with this username already exists.');
            error.status = 400;
            return Promise.reject(error);
        }
        return new Promise((resolve, reject) => {
            const salt = crypto.randomBytes(16);
            crypto.scrypt(password, salt, 32, (err, hashedPassword) => {
                if (err) return reject(err);
                this.db.run(`INSERT INTO USER (Username, Password, Salt, Role) VALUES (?, ?, ?, ?)`,
                    [username, hashedPassword.toString('hex'), salt.toString('hex'), role],
                    function (err) {
                        if (err) {
                            reject(err);
                        } else {
                            resolve({ idUser: this.lastID, username: username });
                        }
                    });
            });
        });
    }
    return DBManagerCP;
}