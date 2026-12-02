CREATE DATABASE IF NOT EXISTS barbearia_db;
USE barbearia_db;

CREATE TABLE IF NOT EXISTS servicos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    duracao_min INT NOT NULL,
    preco DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_nome VARCHAR(100) NOT NULL,
    cliente_whatsapp VARCHAR(30) NOT NULL,
    barbeiro VARCHAR(80) NOT NULL,
    servico_id INT NOT NULL,
    data_agendamento DATE NOT NULL,
    horario VARCHAR(10) NOT NULL,
    status VARCHAR(30) DEFAULT 'Confirmado',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (servico_id) REFERENCES servicos(id)
);

INSERT INTO servicos (nome, duracao_min, preco) VALUES
('Corte Degradê / Social', 40, 40.00),
('Barba Terapia & Toalha Quente', 30, 35.00),
('Combo Corte + Barba', 60, 65.00),
('Sobrancelha na Navalha', 15, 15.00);
