import dados from "../models/dados.js";

const { bruxos } = dados;

// GET /bruxos - Listar todos os bruxos com filtros
const getAllBruxos = (req, res) => {
    const { nome, casa, nivelMagia, ativo } = req.query;
    let resultado = bruxos;

    // Filtro por nome (busca parcial)
    if (nome) {
        resultado = resultado.filter(bruxo => 
            bruxo.nome.toLowerCase().includes(nome.toLowerCase())
        );
    }

    // Filtro por casa de Hogwarts
    if (casa) {
        resultado = resultado.filter(bruxo => 
            bruxo.casa.toLowerCase() === casa.toLowerCase()
        );
    }

    // Filtro por nível de magia
    if (nivelMagia) {
        resultado = resultado.filter(bruxo => 
            bruxo.nivelMagia.toLowerCase() === nivelMagia.toLowerCase()
        );
    }

    // Filtro por status ativo
    if (ativo !== undefined) {
        resultado = resultado.filter(bruxo => 
            bruxo.ativo === (ativo === 'true')
        );
    }

    res.status(200).json({
    total: resultado.length,
    success: true,
    message: "Lista de bruxos convocada com sucesso!",
    data: resultado
  });
};

const getBruxoById = (req, res) => {
    const { id } = req.params;

    // Validar se ID é um número
    if (isNaN(id)) {
        return res.status(400).json({
            success: false,
            message: "ID deve ser um número válido!"
        });
    }

    // Buscar bruxo pelo ID
    const bruxo = bruxos.find(b => b.id === parseInt(id));

    if (!bruxo) {
        return res.status(404).json({
            success: false,
            message: "Nenhum bruxo foi encontrado no Beco Diagonal!",
            error: "WIZARD_NOT_FOUND",
            suggestions: [
                "Check the wizard name spelling",
                "Verify if the wizard is registered"
            ]
        });
    }

    res.status(200).json({
        success: true,
        bruxo: bruxo
    });
};

const createBruxo = (req, res) => {
    const { nome, casa, anoNascimento, especialidade, nivelMagia, ativo } = req.body;

    if (!nome || !casa || !anoNascimento || !especialidade || !nivelMagia) {
        return res.satatus(400).json({
        sucess: false,
        message: "Feitiço mal executado! Verifique os ingredientes.",
        error: "VALIDATION_ERROR",
        details: {
            "house": "House selection is required",
            "wand": "Wand core must be specified"
        }
    });
}

const novoBruxo  = {
    id: bruxos.length + 1,
    nome: nome,
    casa: casa,
    anoNascimento: parseInt(anoNascimento),
    especialidade: especialidade,
    nivelMagia: nivelMagia,
    ativo: ativo
}

const nomeValidar = bruxos.find(n => n.nome === nome)

if (nomeValidar) {
    return res.status(409).json({
    message: "Já existe um bruxo com esse nome!",
    success: false,
    error: "DUPLICATE_WIZARD",
    existingId : 142
   });
}

bruxos.push(novoBruxo);

res.status(201).json({
    sucess: true,
    message: "Novo bruxo matriculado em Hogwarts!",
    bruxo: novoBruxo
});
}

const deleteBruxo = (req, res) => {
    const id = parseInt(req.params.id);

    if(isNaN(id)){
        return res.status(400).json({
            sucess: false,
            message: "O ID deve ser válio!"
        });
    }

const bruxoParaRemover = bruxos.find(b => b.id === id);

if(!bruxoParaRemover) {
    return res.satatus(404).json({
        sucess: false,
        message: `Bruxo com o ID ${id} não existe!`
    });
}

const bruxosFiltrados = bruxos.filter(bruxo => bruxo.id !== id);

bruxos.splice(0, bruxos.length, ...bruxosFiltrados);

res.status(200).json({
    sucess: true,
    message: `Bruxo com o id ${id} expulso de Hogwarts com sucesso!`
});
}

const updateBruxo = (req, res) => {
    const { id } = req.params;
    const { nome, casa, anoNascimento, especialidade, nivelMagia, ativo } = req.body;

    // Validar ID
    if (isNaN(id)) {
        return res.status(400).json({
            success: false,
            message: "ID deve ser um número válido!"
        });
    }

    const idParaEditar = parseInt(id);
    
    // Verificar se bruxo existe
    const bruxoExiste = bruxos.find(b => b.id === idParaEditar);
    if (!bruxoExiste) {
        return res.status(404).json({
            success: false,
            message: `Bruxo com ID ${id} não encontrado para atualização!`
        });
    }

    // Atualizar bruxo usando map
    const bruxosAtualizados = bruxos.map(bruxo => 
        bruxo.id === idParaEditar 
            ? { 
                ...bruxo, 
                ...(nome && { nome }),
                ...(casa && { casa }),
                ...(anoNascimento && { anoNascimento: parseInt(anoNascimento) }),
                ...(especialidade && { especialidade }),
                ...(nivelMagia && { nivelMagia }),
                ...(ativo !== undefined && { ativo })
              }
            : bruxo
    );

    // Atualizar array global
    bruxos.splice(0, bruxos.length, ...bruxosAtualizados);

    // Buscar bruxo atualizado para retorno
    const bruxoAtualizado = bruxos.find(b => b.id === idParaEditar);

    res.status(200).json({
        success: true,
        message: `Dados do bruxo ID ${id} atualizados com sucesso!`,
        bruxo: bruxoAtualizado
    });
};

export { getAllBruxos, getBruxoById, createBruxo, deleteBruxo, updateBruxo };