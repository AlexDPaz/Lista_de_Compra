const pool = require("./database");
const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static('public')); // Certifique-se de que seus arquivos HTML/CSS/JS estão na pasta "public"

// ----------------------------------------------------
// ROTAS
// ----------------------------------------------------

app.get("/compra", async (req, res) => {
    try {
        const resultado = await pool.query("SELECT * FROM Compraprodutos ORDER BY id ASC");
        res.json(resultado.rows);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao buscar compras" });
    }
});

app.post("/compra", async (req, res) => {
    const { nome, categoria, quantidade, preco } = req.body;

    // Validação corrigida
    if (!nome || !categoria || quantidade == null || preco == null) {
        return res.status(400).json({ mensagem: "Dados da compra incompletos." });
    }

    try {
        const resultado = await pool.query(
            `INSERT INTO Compraprodutos(nome, categoria, quantidade, preco, comprado)
            VALUES($1, $2, $3, $4, $5) RETURNING *`,
            [nome, categoria, quantidade, preco, false]
        );
        res.status(201).json({ mensagem: "Compra incluída com sucesso!", compra: resultado.rows[0] });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao cadastrar compra" });
    }
});


app.put("/compra/:id", async (req, res) => {
    const { nome, categoria, quantidade, preco, comprado } = req.body;
    const { id } = req.params;

    try {
        // COALESCE garante que, se um campo não for enviado (como ao usar a função comprar),
        // ele manterá o valor que já existe no banco de dados.
        const resultado = await pool.query(
            `UPDATE Compraprodutos
            SET nome = COALESCE($1, nome),
                categoria = COALESCE($2, categoria),
                quantidade = COALESCE($3, quantidade),
                preco = COALESCE($4, preco),
                comprado = COALESCE($5, comprado)
            WHERE id = $6 RETURNING *`,
            [nome, categoria, quantidade, preco, comprado, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ erro: "Compra não encontrada." });
        }

        res.json(resultado.rows[0]);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao atualizar compra" });
    }
});

app.delete("/compra/:id", async (req, res) => {
    try {
        const resultado = await pool.query(
            `DELETE FROM Compraprodutos WHERE id = $1 RETURNING *`, 
            [req.params.id]
        );
        
        if (resultado.rows.length === 0) {
            return res.status(404).json({ erro: "Compra não encontrada." });
        }
        
        res.json({ mensagem: "Compra removida com sucesso" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao deletar compra" });
    }
});

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});