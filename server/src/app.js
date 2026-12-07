import express from 'express';
import cors from 'cors';

const app=express();
app.use(cors({origin:'http://localhost:5173'}));
app.use(express.json());

let tasks=[
 {id:1,title:'Подготовить макет',project:'TaskFlow',status:'В работе',priority:'Высокий'},
 {id:2,title:'Проверить API',project:'Обучение',status:'Нужно сделать',priority:'Средний'},
];

app.get('/api/health',(req,res)=>res.json({status:'ok'}));
app.get('/api/tasks',(req,res)=>res.json(tasks));
app.get('/api/tasks/:id',(req,res)=>{
 const task=tasks.find(item=>String(item.id)===req.params.id);
 if(!task)return res.status(404).json({message:'Задача не найдена'});
 res.json(task);
});
app.post('/api/tasks',(req,res)=>{
 const {title,project='Личное',status='Нужно сделать',priority='Средний'}=req.body;
 if(typeof title!=='string'||!title.trim())return res.status(400).json({message:'Название обязательно'});
 const task={id:Date.now(),title:title.trim(),project,status,priority};
 tasks.unshift(task);res.status(201).json(task);
});
app.patch('/api/tasks/:id',(req,res)=>{
 const index=tasks.findIndex(item=>String(item.id)===req.params.id);
 if(index<0)return res.status(404).json({message:'Задача не найдена'});
 tasks[index]={...tasks[index],...req.body};res.json(tasks[index]);
});
app.delete('/api/tasks/:id',(req,res)=>{
 const before=tasks.length;tasks=tasks.filter(item=>String(item.id)!==req.params.id);
 if(before===tasks.length)return res.status(404).json({message:'Задача не найдена'});
 res.status(204).end();
});
export default app;
