// Lista que guarda as tarefas
var tarefas = JSON.parse(localStorage.getItem("kanbanEstadoOperacional"));
if(tarefas == null){
    tarefas = [];
}
var idEmEdicao = null;
var grafico = null;
var formTarefa = document.getElementById("formTarefa");
var campoTitulo = document.getElementById("titulo");
var campoDescricao = document.getElementById("descricao");
var campoPrioridade = document.getElementById("prioridade");
var campoPrazo = document.getElementById("prazo");

formTarefa.addEventListener("submit", function(evento){
    evento.preventDefault();
    if (idEmEdicao == null){
        var registroTarefaKanban = {
            id: new Date().getTime(),
            titulo: campoTitulo.value,
            descricao: campoDescricao.value,
            prioridade: campoPrioridade.value,
            prazo: campoPrazo.value,
            situacao: "todo"
        };
        tarefas.push(registroTarefaKanban);
    } else {
        var posicao = -1;
        for (var i = 0; i < tarefas.length; i++){
            if (tarefas[i].id == idEmEdicao){
                posicao = i;
            }
        }
        if (posicao != -1){
            tarefas[posicao].titulo = campoTitulo.value;
            tarefas[posicao].descricao = campoDescricao.value;
            tarefas[posicao].prioridade = campoPrioridade.value;
            tarefas[posicao].prazo = campoPrazo.value;
        }
        idEmEdicao = null;
        document.getElementById("tituloFormulario").textContent = "Cadastrar tarefa";
        document.getElementById("botaoSalvar").textContent = "Cadastrar tarefa";
        document.getElementById("botaoCancelar").classList.add("esconder");
    }

    salvarDados();
    formTarefa.reset();
    sincronizarEstadoQuadro();
});

function salvarDados(){
    localStorage.setItem("kanbanEstadoOperacional", JSON.stringify(tarefas));
}

function sincronizarEstadoQuadro(){
    var sequenciaVisualTarefas = [
        document.getElementById("listaTodo"),
        document.getElementById("listaDoing"),
        document.getElementById("listaDone")
    ];
    sequenciaVisualTarefas[0].innerHTML = "";
    sequenciaVisualTarefas[1].innerHTML = "";
    sequenciaVisualTarefas[2].innerHTML = "";
    for (var i = 0; i < tarefas.length; i++){
        var tarefa = tarefas[i];
        var cartao = document.createElement("div");
        cartao.className = "cartao prioridade-" + tarefa.prioridade;
        var titulo = document.createElement("h4");
        titulo.textContent = tarefa.titulo;
        var descricao = document.createElement("p");
        descricao.textContent = tarefa.descricao;
        var prioridade = document.createElement("p");
        prioridade.textContent = "Prioridade: " + tarefa.prioridade;
        var prazo = document.createElement("p");
        prazo.textContent = "Prazo: " + formatarData(tarefa.prazo);
        var botoes = document.createElement("div");
        botoes.className = "botoesCartao";
        var botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.onclick = function(){
            editarTarefa(tarefa.id);
        };
        botaoEditar.setAttribute("data-id", tarefa.id);
        botaoEditar.onclick = function(){
            var id = Number(this.getAttribute("data-id"));
            editarTarefa(id);
        };
        var botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.setAttribute("data-id", tarefa.id);
        botaoExcluir.onclick = function(){
            var id = Number(this.getAttribute("data-id"));
            excluirTarefa(id);
        };
        botoes.appendChild(botaoEditar);
        botoes.appendChild(botaoExcluir);
        if(tarefa.situacao != "todo"){
            var botaoTodo = document.createElement("button");
            botaoTodo.textContent = "A fazer";
            botaoTodo.setAttribute("data-id", tarefa.id);
            botaoTodo.onclick = function(){
                moverTarefa(Number(this.getAttribute("data-id")), "todo");
            };
            botoes.appendChild(botaoTodo);
        }
        if(tarefa.situacao != "doing"){
            var botaoDoing = document.createElement("button");
            botaoDoing.textContent = "Em andamento";
            botaoDoing.setAttribute("data-id", tarefa.id);
            botaoDoing.onclick = function(){
                moverTarefa(Number(this.getAttribute("data-id")), "doing");
            };
            botoes.appendChild(botaoDoing);
        }
        if(tarefa.situacao != "done"){
            var botaoDone = document.createElement("button");
            botaoDone.textContent = "Concluir";
            botaoDone.setAttribute("data-id", tarefa.id);
            botaoDone.onclick = function(){
                moverTarefa(Number(this.getAttribute("data-id")), "done");
            };
            botoes.appendChild(botaoDone);
        }
        cartao.appendChild(titulo);
        cartao.appendChild(descricao);
        cartao.appendChild(prioridade);
        cartao.appendChild(prazo);
        cartao.appendChild(botoes);
        if(tarefa.situacao == "todo"){
            sequenciaVisualTarefas[0].appendChild(cartao);
        }else if(tarefa.situacao == "doing"){
            sequenciaVisualTarefas[1].appendChild(cartao);
        }else{
            sequenciaVisualTarefas[2].appendChild(cartao);
        }
    }
    atualizarIndicadores();
}

function formatarData(data){
    var partes = data.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function editarTarefa(id){
    var posicao = -1;
    for (var i = 0; i < tarefas.length; i++){
        if (tarefas[i].id == id){
            posicao = i;
        }
    }
    if (posicao != -1){
        campoTitulo.value = tarefas[posicao].titulo;
        campoDescricao.value = tarefas[posicao].descricao;
        campoPrioridade.value = tarefas[posicao].prioridade;
        campoPrazo.value = tarefas[posicao].prazo;
        idEmEdicao = id;
        document.getElementById("tituloFormulario").textContent = "Editar tarefa";
        document.getElementById("botaoSalvar").textContent = "Salvar alterações";
        document.getElementById("botaoCancelar").classList.remove("esconder");
    }
}
document.getElementById("botaoCancelar").addEventListener("click", function(){
    formTarefa.reset();
    idEmEdicao = null;
    document.getElementById("tituloFormulario").textContent = "Cadastrar tarefa";
    document.getElementById("botaoSalvar").textContent = "Cadastrar tarefa";
    document.getElementById("botaoCancelar").classList.add("esconder");
});

function excluirTarefa(id){
    var confirmar = confirm("Deseja excluir esta tarefa?");
    if (confirmar == true){
        var novaLista = [];
        for (var i = 0; i < tarefas.length; i++){
            if (tarefas[i].id != id){
                novaLista.push(tarefas[i]);
            }
        }
        tarefas = novaLista;
        if (idEmEdicao == id){
            formTarefa.reset();
            idEmEdicao = null;
            document.getElementById("tituloFormulario").textContent = "Cadastrar tarefa";
            document.getElementById("botaoSalvar").textContent = "Cadastrar tarefa";
            document.getElementById("botaoCancelar").classList.add("esconder");
        }
        salvarDados();
        sincronizarEstadoQuadro();
    }
}

function moverTarefa(id, novaSituacao){
    for (var i = 0; i < tarefas.length; i++){
        if (tarefas[i].id == id){
            tarefas[i].situacao = novaSituacao;
        }
    }
    salvarDados();
    sincronizarEstadoQuadro();
}

function atualizarIndicadores(){
    var quantitativoSituacoes = [0, 0, 0];
    for (var i = 0; i < tarefas.length; i++){
        if (tarefas[i].situacao == "todo"){
            quantitativoSituacoes[0]++;
        } else if (tarefas[i].situacao == "doing"){
            quantitativoSituacoes[1]++;
        } else if (tarefas[i].situacao == "done"){
            quantitativoSituacoes[2]++;
        }
    }
    document.getElementById("quantidadeTodo").textContent = quantitativoSituacoes[0];
    document.getElementById("quantidadeDoing").textContent = quantitativoSituacoes[1];
    document.getElementById("quantidadeDone").textContent = quantitativoSituacoes[2];
    atualizarDistribuicaoKanban(quantitativoSituacoes);
}

function atualizarDistribuicaoKanban(quantitativoSituacoes){
    var dados = [
        quantitativoSituacoes[0],
        quantitativoSituacoes[1],
        quantitativoSituacoes[2]
    ];
    if (grafico == null){
        var contexto = document.getElementById("graficoTarefas");
        grafico = new Chart(contexto, {
            type: "pie",
            data: {
                labels: ["A fazer", "Em andamento", "Concluídas"],
                datasets: [{
                    data: dados,
                    backgroundColor: ["#6c8ed4", "#e5a12b", "#36a269"]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }else{
        grafico.data.datasets[0].data = dados;
        grafico.update();
    }
}
sincronizarEstadoQuadro();
