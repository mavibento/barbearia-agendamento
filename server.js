const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Coloque sua senha do MySQL aqui para testar localmente
    database: 'barbearia_db'
});

db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar no MySQL:', err.message);
        return;
    }
    console.log('Conectado ao banco MySQL barbearia_db!');
});

// Rota GET: Lista os serviços disponíveis
app.get('/api/servicos', (req, res) => {
    db.query('SELECT * FROM servicos', (err, results) => {
        if (err) return res.status(500).json({ erro: 'Erro ao buscar serviços.' });
        res.json(results);
    });
});

// Rota GET: Retorna apenas os horários já ocupados para um barbeiro e data
app.get('/api/horarios-ocupados', (req, res) => {
    const { barbeiro, data } = req.query;
    const sql = 'SELECT horario FROM agendamentos WHERE barbeiro = ? AND data_agendamento = ? AND status != "Cancelado"';

    db.query(sql, [barbeiro, data], (err, results) => {
        if (err) return res.status(500).json({ erro: 'Erro ao verificar horários.' });
        const ocupados = results.map(r => r.horario);
        res.json(ocupados);
    });
});

// Rota GET: Lista os agendamentos usando INNER JOIN com a tabela servicos
app.get('/api/agendamentos', (req, res) => {
    const sql = `
        SELECT a.id, a.cliente_nome, a.cliente_whatsapp, a.barbeiro, 
               DATE_FORMAT(a.data_agendamento, '%d/%m/%Y') AS data_formatada,
               a.horario, a.status, s.nome AS servico_nome, s.preco
        FROM agendamentos a
        INNER JOIN servicos s ON a.servico_id = s.id
        ORDER BY a.data_agendamento DESC, a.horario ASC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ erro: 'Erro ao listar agendamentos.' });
        res.json(results);
    });
});

// Rota POST: Salva um novo agendamento validando conflito de horário
app.post('/api/agendamentos', (req, res) => {
    const { cliente_nome, cliente_whatsapp, barbeiro, servico_id, data_agendamento, horario } = req.body;

    const checkSql = 'SELECT id FROM agendamentos WHERE barbeiro = ? AND data_agendamento = ? AND horario = ? AND status != "Cancelado"';
    db.query(checkSql, [barbeiro, data_agendamento, horario], (err, rows) => {
        if (err) return res.status(500).json({ erro: 'Erro interno.' });
        if (rows.length > 0) {
            return res.status(409).json({ erro: 'Este horário acabou de ser reservado por outro cliente!' });
        }

        const insertSql = 'INSERT INTO agendamentos (cliente_nome, cliente_whatsapp, barbeiro, servico_id, data_agendamento, horario) VALUES (?, ?, ?, ?, ?, ?)';
        db.query(insertSql, [cliente_nome, cliente_whatsapp, barbeiro, servico_id, data_agendamento, horario], (err2, result) => {
            if (err2) return res.status(500).json({ erro: 'Erro ao salvar agendamento.' });
            res.status(201).json({ mensagem: 'Horário reservado com sucesso!', id: result.insertId });
        });
    });
});

app.listen(3003, () => {
    console.log('Servidor BarberTech rodando em http://localhost:3003');
});
