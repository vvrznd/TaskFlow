import express from 'express';
import cors from 'cors';
import {pool} from './db/pool.js';

const app=express();
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}));
app.use(express.json());

app.get('/api/health',async(req,res,next)=>{
 try{await pool.query('SELECT 1');res.json({status:'ok'});}catch(e){next(e);}
});
app.get('/api/tasks',async(req,res,next)=>{
 try{const r=await pool.query('SELECT id,title,description,project,status,priority,due_date AS "dueDate" FROM tasks ORDER BY created_at DESC');res.json(r.rows);}catch(e){next(e);}
});
app.get('/api/tasks/:id',async(req,res,next)=>{
 try{const r=await pool.query('SELECT id,title,description,project,status,priority,due_date AS "dueDate" FROM tasks WHERE id=$1',[req.params.id]);if(!r.rowCount)return res.status(404).json({message:'Задача не найдена'});res.json(r.rows[0]);}catch(e){next(e);}
});
app.post('/api/tasks',async(req,res,next)=>{
 try{
  const {title,description='',project='Личное',status='Нужно сделать',priority='Средний',dueDate=null}=req.body;
  if(typeof title!=='string'||!title.trim())return res.status(400).json({message:'Название обязательно'});
  const r=await pool.query('INSERT INTO tasks(title,description,project,status,priority,due_date) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,title,description,project,status,priority,due_date AS "dueDate"',[title.trim(),description,project,status,priority,dueDate||null]);
  res.status(201).json(r.rows[0]);
 }catch(e){next(e);}
});
app.patch('/api/tasks/:id',async(req,res,next)=>{
 try{
  const {title,description='',project='Личное',status='Нужно сделать',priority='Средний',dueDate=null}=req.body;
  const r=await pool.query('UPDATE tasks SET title=$1,description=$2,project=$3,status=$4,priority=$5,due_date=$6 WHERE id=$7 RETURNING id,title,description,project,status,priority,due_date AS "dueDate"',[title,description,project,status,priority,dueDate||null,req.params.id]);
  if(!r.rowCount)return res.status(404).json({message:'Задача не найдена'});res.json(r.rows[0]);
 }catch(e){next(e);}
});
app.delete('/api/tasks/:id',async(req,res,next)=>{
 try{const r=await pool.query('DELETE FROM tasks WHERE id=$1',[req.params.id]);if(!r.rowCount)return res.status(404).json({message:'Задача не найдена'});res.status(204).end();}catch(e){next(e);}
});
export default app;
