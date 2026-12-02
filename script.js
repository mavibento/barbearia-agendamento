const servicosFallback = [
    { id: 1, nome: 'Corte Degradê / Social', duracao_min: 40, preco: 40.00 },
    { id: 2, nome: 'Barba Terapia & Toalha Quente', duracao_min: 30, preco: 35.00 },
    { id: 3, nome: 'Combo Corte + Barba', duracao_min: 60, preco: 65.00 },
    { id: 4, nome: 'Sobrancelha na Navalha', duracao_min: 15, preco: 15.00 }
];

const todosHorarios = ['09:00', '10:00', '11:00', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30', '19:30'];

let servicos = [];
let agendaLocal = [];

const listaServicosEl = document.getElementById('listaServicos');
const servicoSelect = document.getElementById('servicoSelect');
const barbeiroSelect = document.getElementById('barbeiroSelect');
const dataInput = document.getElementById('dataInput');
const gradeHorarios = document.getElementById('gradeHorarios');
const horarioSelecionadoInput = document.getElementById('horarioSelecionado');
const tabelaAgendaEl = document.getElementById('tabelaAgenda');

// Define a data mínima e padrão como hoje
const hojeISO = new Date().toISOString().split('T')[0];
dataInput.min = hojeISO;
dataInput.value = hojeISO;

// 1. Carrega serviços
async function carregarServicos() {
    try {
        const res = await fetch('/api/servicos');
        servicos = res.ok ? await res.json() : servicosFallback;
    } catch (e) {
        servicos = servicosFallback;
    }

    listaServicosEl.innerHTML = servicos.map(s => `
        <div class="servico-card">
            <h3>${s.nome}</h3>
            <p class="servico-duracao">⏱️ Duração média: ${s.duracao_min} min</p>
            <p class="servico-preco">R$ ${Number(s.preco).toFixed(2).replace('.', ',')}</p>
        </div>
    `).join('');

    servicoSelect.innerHTML = servicos.map(s => `
        <option value="${s.id}">${s.nome} - R$ ${Number(s.preco).toFixed(2).replace('.', ',')}</option>
    `).join('');
}

// 2. Carrega grade de horários bloqueando os já ocupados
async function atualizarHorarios() {
    const barbeiro = barbeiroSelect.value;
    const data = dataInput.value;
    horarioSelecionadoInput.value = '';

    let ocupados = [];
    try {
        const res = await fetch(`/api/horarios-ocupados?barbeiro=${encodeURIComponent(barbeiro)}&data=${data}`);
        if (res.ok) ocupados = await res.json();
    } catch (e) {
        ocupados = agendaLocal
            .filter(a => a.barbeiro === barbeiro && a.data_raw === data)
            .map(a => a.horario);
    }

    gradeHorarios.innerHTML = todosHorarios.map(hora => {
        const isOcupado = ocupados.includes(hora);
        return `
            <button type="button" class="slot-btn" ${isOcupado ? 'disabled title="Horário Ocupado"' : ''} onclick="selecionarHorario(this, '${hora}')">
                ${hora}
            </button>
        `;
    }).join('');
}

function selecionarHorario(botao, hora) {
    document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
    botao.classList.add('selected');
    horarioSelecionadoInput.value = hora;
}

barbeiroSelect.addEventListener('change', atualizarHorarios);
dataInput.addEventListener('change', atualizarHorarios);

// 3. Carrega tabela da agenda confirmada
async function carregarAgenda() {
    let lista = [];
    try {
        const res = await fetch('/api/agendamentos');
        lista = res.ok ? await res.json() : agendaLocal;
    } catch (e) {
        lista = agendaLocal;
    }

    if (lista.length === 0) {
        tabelaAgendaEl.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#888;">Nenhum agendamento registrado ainda. Seja o primeiro!</td></tr>';
        return;
    }

    tabelaAgendaEl.innerHTML = lista.map(item => `
        <tr>
            <td>${item.data_formatada}</td>
            <td><strong>${item.horario}</strong></td>
            <td>${item.cliente_nome}</td>
            <td>${item.barbeiro}</td>
            <td>${item.servico_nome}</td>
            <td>R$ ${Number(item.preco).toFixed(2).replace('.', ',')}</td>
            <td><span class="status-ok">${item.status}</span></td>
        </tr>
    `).join('');
}

// 4. Envia novo agendamento
document.getElementById('formAgendamento').addEventListener('submit', async (e) => {
    e.preventDefault();

    const horario = horarioSelecionadoInput.value;
    if (!horario) {
        alert('Por favor, clique em um dos horários disponíveis antes de confirmar!');
        return;
    }

    const cliente_nome = document.getElementById('clienteNome').value;
    const cliente_whatsapp = document.getElementById('clienteWhatsapp').value;
    const barbeiro = barbeiroSelect.value;
    const servico_id = Number(servicoSelect.value);
    const data_agendamento = dataInput.value;

    try {
        const res = await fetch('/api/agendamentos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cliente_nome, cliente_whatsapp, barbeiro, servico_id, data_agendamento, horario })
        });

        const dados = await res.json();
        if (!res.ok) {
            alert(dados.erro || 'Erro ao agendar.');
            await atualizarHorarios();
            return;
        }
    } catch (err) {
        // Fallback estático online
        const servObj = servicos.find(s => s.id === servico_id);
        const partesData = data_agendamento.split('-');
        agendaLocal.unshift({
            data_raw: data_agendamento,
            data_formatada: `${partesData[2]}/${partesData[1]}/${partesData[0]}`,
            horario,
            cliente_nome,
            barbeiro,
            servico_nome: servObj.nome,
            preco: servObj.preco,
            status: 'Confirmado'
        });
    }

    alert(`Agendamento confirmado para ${horario}!`);
    e.target.reset();
    dataInput.value = hojeISO;
    await atualizarHorarios();
    await carregarAgenda();
});

// Inicialização
(async () => {
    await carregarServicos();
    await atualizarHorarios();
    await carregarAgenda();
})();
