# 💈 BarberTech - Sistema de Agendamento de Barbearia (Full Stack)

Aplicação web Full Stack de agendamento online para barbearia, com verificação dinâmica de disponibilidade, prevenção de conflitos e histórico via MySQL. 
🔗 [Versão Frontend Online](https://mavibento.github.io/barbearia-agendamento/)

## ✨ Funcionalidades e Tecnologias
* **Funcionalidades:** Catálogo de serviços dinâmico, bloqueio inteligente de horários em tempo real (`GET /api/horarios-ocupados`), validação de conflitos no backend (`POST /api/agendamentos` - HTTP 409) e Agenda Confirmada com `INNER JOIN`.
* **Stack:** HTML5, CSS3 (Dark Mode), JavaScript, Node.js, Express e MySQL.

## 🚀 Como executar localmente
1. Execute o script `banco.sql` no MySQL Workbench para criar o banco `barbearia_db`.
2. Configure sua senha local no arquivo `server.js`.
3. No terminal, execute:
   ```bash
   npm install
   node server.js
   ```
4. Acesse `http://localhost:3003` no navegador.
