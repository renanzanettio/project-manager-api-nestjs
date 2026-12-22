# Project Manager API

API de um quadro Kanban para o primeiro desafio do fellowship. Usa NestJS 11,
MongoDB 7 e Mongoose 8. O projeto é local e não inclui autenticação.
Use dados fictícios. Não exponha as portas na internet.

## Execução

Na pasta do projeto, com Docker e Compose instalados, execute

```bash
docker compose up --build
```

Após a inicialização, consulte http://127.0.0.1:3000/users.
Em outro terminal, use `docker compose ps` e `docker compose logs api`.
Para parar, use Ctrl+C e `docker compose down`. O volume mongo_data mantém os dados.

Para editar com Node 24 e npm, pare os serviços com `docker compose down` e rode

```bash
docker compose up -d mongo
npm ci
npm run start:dev
```

A URI local padrão é mongodb://127.0.0.1:27017/project_manager_v2.
No Compose, MONGO_URI usa o serviço mongo. O banco v2 é separado do primeiro guia.

## Rotas

| Método | Caminho | Uso |
| --- | --- | --- |
| POST | /users | Cadastrar uma pessoa |
| GET | /users?q=ana | Listar ou buscar por nome, sobrenome, cargo, usuário ou e-mail |
| GET | /users/:id | Ver perfil e configurações |
| PATCH | /users/:id | Atualizar perfil e preferências |
| PUT, GET, DELETE | /users/:id/photo | Enviar, consultar ou remover foto |
| POST | /tasks | Criar tarefa |
| GET | /tasks?q=quadro | Listar ou buscar por título e descrição |
| GET | /tasks/:id | Consultar tarefa e participantes |
| PATCH | /tasks/:id | Editar, mover, atualizar progresso e trocar participantes |
| DELETE | /tasks/:id | Excluir tarefa, capa e histórico |
| PUT, GET, DELETE | /tasks/:id/cover | Enviar, consultar ou remover capa |
| GET | /reports/board | Pessoas, contadores, minutos estimados e mais ativos |
| GET | /reports/users/:id | Últimas atividades e resumo semanal |

## Primeira tarefa

Envie JSON para POST /users.

```json
{
  "firstName": "Ana",
  "lastName": "Lima",
  "email": "ana@example.com",
  "jobPosition": "Gerente de projeto",
  "username": "analima"
}
```

O nome de usuário é gerado quando omitido. E-mail e username são únicos.
O cadastro aceita password opcional (12 a 128 caracteres). Só o hash Argon2
é persistido. Não há login, troca de senha ou verificação de identidade.

Para editar, use PATCH /users/:id com os campos desejados. As redes recebem
somente o identificador, sem URL ou @. Envie null para remover um vínculo.
As preferências ficam salvas. Não há envio de e-mails.

```json
{
  "twitter": "analima",
  "instagram": "ana.lima",
  "linkedin": "ana-lima",
  "notifyNewTasks": true,
  "notifyNewMembers": false,
  "notifyWeeklyReports": true
}
```

Use o _id criado nos dois campos abaixo. Envie o objeto para POST /tasks.

```json
{
  "title": "Revisar o quadro",
  "description": "Conferir os cartões da equipe",
  "status": "To Do",
  "priority": "Mid",
  "createdBy": "ID_DA_ANA",
  "participants": ["ID_DA_ANA"],
  "startDate": "2026-12-18T09:00:00-03:00",
  "endDate": "2026-12-18T10:30:00-03:00"
}
```

Datas precisam de hora e fuso. O término não pode anteceder o início.
A prioridade aceita Low, Mid ou High. O criador é fixo. A lista de 1 a 100
participantes distintos é substituída inteira quando enviada. Todos devem existir.
As consultas incluem dados resumidos das pessoas. A criação gera createdAt.

Mova a tarefa com PATCH /tasks/:id. Substitua o marcador pelo ID de quem fez a edição.

```json
{ "status": "In Progress", "progress": 45, "actorId": "ID_DA_ANA" }
```

Status aceita To Do, In Progress e Done. O progresso inicia em zero, é manual
e aceita de 0 a 100. Não há subtarefas nem comentários. actorId é opcional e
declarado pelo cliente. Quando omitido, a edição não pontua para nenhuma pessoa.

## Imagens

Envie um arquivo no campo image de multipart/form-data usando PUT.
No CMD, substitua o ID e o caminho no comando abaixo.

```cmd
curl.exe -X PUT -F "image=@C:/Fotos/ana.jpg" http://127.0.0.1:3000/users/ID_DA_ANA/photo
```

O teto adotado é 5 MiB e 25 milhões de pixels por arquivo JPG, JPEG, PNG ou
WebP estático. A API converte para WebP e guarda o binário no documento do MongoDB.
A maior dimensão é de até 512 px na foto e 1600 px na capa. O JSON traz photoUrl
ou coverUrl. Use GET no caminho retornado para obter a imagem.

## Como ler as métricas

Há um quadro. Todos os usuários cadastrados são membros. O total em minutos
soma os intervalos planejados de todas as tarefas atuais, inclusive sobrepostos.
O ranking mostra até três pessoas por quantidade de eventos atribuídos nos últimos
30 dias. Uma ação pode gerar eventos de criação, inclusão e conclusão.

O perfil traz até dez eventos e o resumo dos últimos sete dias corridos.
Contam cartões em Done concluídos nessa janela que ainda incluem a pessoa.
A média usa a duração planejada desses cartões. Não há cronômetro.
Reabrir remove a conclusão atual. Concluir de novo conta uma vez no resumo.
Cada tarefa retém seus cem eventos mais recentes. Removê-la também apaga os
eventos dela e altera os relatórios. As consultas são pensadas para um quadro pequeno.

## Conferência

Com Node 24 e as dependências instaladas, rode os comandos abaixo.
O último depende da API ativa em 127.0.0.1:3000.

```bash
npm run build
npm run lint
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

Confira 400 para dados inválidos, 404 para um ID inexistente e 409 para
e-mail ou usuário repetido. Upload acima do limite retorna 413 e tipo
não suportado pode retornar 415. A exclusão bem-sucedida retorna 204.