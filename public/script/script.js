const API = "http://localhost:3000/compra";
let editandoId = null;

// LISTAR
async function listar() {
    const res = await fetch(API);
    const dados = await res.json();

    $("#lista").html("");

    dados.forEach(item => {
        const status = item.comprado ? "✔️" : "❌";
        // Adicionada uma classe condicional se quiser estilizar os comprados depois
        $("#lista").append(`
            <li class="${item.comprado ? 'comprado' : ''}">
                <div class="info-item">
                    <strong>${item.nome}</strong> (${item.categoria}) <br>
                    <small>Qtd: ${item.quantidade} | R$ ${item.preco}</small>
                </div>
                <div class="acoes">
                    ${status}
                    <button onclick="comprar(${item.id})">Comprar</button>
                    <button onclick="editar(${item.id}, '${item.nome}', '${item.categoria}', ${item.quantidade}, ${item.preco})">Editar</button>
                    <button class="btn-excluir" onclick="deletar(${item.id})">Excluir</button>
                </div>
            </li>
        `);
    });
}

// CADASTRAR
async function cadastrar() {
    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nome: $("#nome").val(),
            categoria: $("#categoria").val(),
            quantidade: $("#quantidade").val(),
            preco: $("#preco").val()
        })
    });
    limpar();
    listar();
}

// DELETAR
async function deletar(id) {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    listar();
}

// MARCAR COMO COMPRADO
async function comprar(id) {
    await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comprado: true })
    });
    listar();
}

// PREPARAR EDIÇÃO
function editar(id, nome, categoria, quantidade, preco) {
    $("#nome").val(nome);
    $("#categoria").val(categoria);
    $("#quantidade").val(quantidade);
    $("#preco").val(preco);

    editandoId = id;
    $("#btnCadastrar").hide();
    $("#btnSalvar").show();
}

// SALVAR EDIÇÃO
async function salvar() {
    await fetch(`${API}/${editandoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nome: $("#nome").val(),
            categoria: $("#categoria").val(),
            quantidade: $("#quantidade").val(),
            preco: $("#preco").val(),
            comprado: false 
        })
    });

    editandoId = null;
    limpar();
    $("#btnCadastrar").show();
    $("#btnSalvar").hide();
    listar();
}

// LIMPAR CAMPOS
function limpar() {
    $("#nome").val("");
    $("#categoria").val("");
    $("#quantidade").val("");
    $("#preco").val("");
}

// INICIAR SISTEMA
listar();