import express from 'express';
import cors from 'cors';
import semobRoutes from "./src/controllers/semob.js"; 



const app = express();
app.use(cors());
app.use("/api", semobRoutes);

const port = 3000;

app.get('/', (req, res) => {
    res.send('Bem-vindo à API de Traçados de Linhas de Ônibus do DF!');
});

app.listen(port, () => {
  console.log(`✅ Servidor rodando em  http://localhost:${port}`);
});