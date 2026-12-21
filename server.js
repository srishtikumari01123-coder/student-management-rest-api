import express from 'express';
import {createPool} from './database.js';
import {validateStudent} from './validation.js';

const db = createPool();
const app = express();
app.disable('x-powered-by');
app.use(express.json({limit:'16kb'}));
const path = '/api/students';

app.get('/health', async (req,res) => {
  await db.query('SELECT id FROM students LIMIT 1');
  res.json({status:'ok', database:'connected'});
});

app.param('id', (req,res,next,value) => {
  if (!/^[1-9]\d{0,9}$/.test(value) || Number(value)>4294967295)
    return res.status(400).json({error:'Use a positive numeric record ID.'});
  next();
});

function checkBody(req,res,next) {
  if (!req.is('application/json')) return res.status(415).json({error:'Send application/json.'});
  const {student,errors} = validateStudent(req.body);
  if (Object.keys(errors).length) return res.status(400).json({error:'Validation failed',fields:errors});
  const {studentId,name,email,course,year,status} = student;
  res.locals.values = [studentId,name,email,course,year,status];
  next();
}

const notFound = res => res.status(404).json({error:'Student not found'});
async function find(id) {
  const [rows] = await db.execute('SELECT * FROM students WHERE id = ?', [id]);
  return rows[0];
}

app.post(path, checkBody, async (req,res) => {
  const [result] = await db.execute(
    'INSERT INTO students (studentId,name,email,course,year,status) VALUES (?,?,?,?,?,?)',
    res.locals.values);
  res.status(201).location(path+'/'+result.insertId).json(await find(result.insertId));
});

app.get(path, async (req,res) => {
  const [rows] = await db.query('SELECT * FROM students ORDER BY id DESC');
  res.json(rows);
});

app.get(path+'/:id', async (req,res) => {
  const row = await find(req.params.id);
  return row ? res.json(row) : notFound(res);
});

app.put(path+'/:id', checkBody, async (req,res) => {
  const [result] = await db.execute(
    'UPDATE students SET studentId=?,name=?,email=?,course=?,year=?,status=? WHERE id=?',
    [...res.locals.values,req.params.id]);
  if (!result.affectedRows) return notFound(res);
  res.json(await find(req.params.id));
});

app.delete(path+'/:id', async (req,res) => {
  const [result] = await db.execute('DELETE FROM students WHERE id=?',[req.params.id]);
  return result.affectedRows ? res.status(204).end() : notFound(res);
});

app.use((req,res) => res.status(404).json({error:'Route not found'}));
app.use((err,req,res,next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({error:'Student ID or email already registered.'});
  if (err.type === 'entity.parse.failed') return res.status(400).json({error:'Malformed JSON.'});
  if (err.status === 413) return res.status(413).json({error:'Request exceeds 16 KB.'});
  if (err.status === 415) return res.status(415).json({error:'Unsupported encoding.'});
  console.error('Request error:',err.code || err.name);
  res.status(503).json({error:'Service temporarily unavailable.'});
});

try {
  await db.query('SELECT id FROM students LIMIT 1');
  const port = Number(process.env.PORT || 3000);
  const server = app.listen(port,'127.0.0.1',()=>console.log('MySQL connected. API listening at http://127.0.0.1:'+port));
  for (const signal of ['SIGTERM','SIGINT']) {
    process.once(signal,()=>server.close(()=>db.end()));
  }
} catch (err) {
  console.error('Database startup failed. Check .env and run npm run db:init.',err.code);
  await db.end();
  process.exitCode=1;
}
