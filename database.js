import {readFileSync} from "node:fs";
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config({quiet:true});
const {DB_HOST, DB_PORT, DB_USER, DB_PASSWORD} = process.env;
if (!DB_USER || !DB_PASSWORD) throw new Error('Set DB_USER and DB_PASSWORD in .env first.');

export const config = {
  host: DB_HOST || '127.0.0.1',
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  ...(process.env.DB_PUBLIC_KEY ? {serverPublicKey: readFileSync(process.env.DB_PUBLIC_KEY,"utf8")} : {}),
  timezone: 'Z',
  connectTimeout: 5000
};

export function createPool() {
  return mysql.createPool({...config, database: 'student_management', connectionLimit: 8});
}
