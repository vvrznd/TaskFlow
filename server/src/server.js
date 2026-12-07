import dotenv from 'dotenv';

dotenv.config();

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET не задан в .env');
}

const { default: app } = await import('./app.js');
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`TaskFlow запущен: http://localhost:${port}`);
});
