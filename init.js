import {readFile} from 'node:fs/promises';
import mysql from 'mysql2/promise';
import {config} from './database.js';

const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const connection = await mysql.createConnection(config);
try {
  // Only the bundled schema runs here. HTTP requests use single prepared statements.
  for (const statement of sql.split(';').filter(s => s.trim())) {
    await connection.query(statement);
  }
  const [[row]] = await connection.query('SELECT VERSION() AS version, COUNT(*) AS students FROM student_management.students');
  console.log('MySQL schema ready', row);
} finally {
  await connection.end();
}
