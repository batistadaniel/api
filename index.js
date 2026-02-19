import express from 'express';
import cors from 'cors';
import routes from './src/routes/routes.js';
// import busRoutes from "./src/routes/busRoutes.js";
// import metroRoutes from "./src/routes/metroRoutes.js";



const app = express();
app.use(cors());
app.use(express.json());
app.use("/", routes);
// app.use("/onibus", busRoutes);
// app.use("/metro", metroRoutes);

const port = 3000;

app.get('/', (req, res) => {
    res.send('Bem-vindo à API de Traçados de Linhas de Ônibus do DF!');
});

app.listen(port, () => {
  console.log(`✅ Servidor rodando em  http://localhost:${port}`);
});