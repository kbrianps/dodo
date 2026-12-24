<p align="center"><img src="docs/logo.svg" width="380" alt="dodo"></p>

<p align="center"><b>Um dodozinho que come as suas tarefas.</b><br>Um kanban simples para você, para o seu time e para os agentes de IA que trabalham com vocês.</p>

<p align="center"><a href="README.md">English</a> | Português</p>

<p align="center"><a href="https://dodo.kbrianps.com/app/"><b>Abra no navegador</b></a>, sem criar conta</p>

<p align="center"><img src="site/shots/pt/dodo.webp" width="900" alt="Um quadro do dodo no tema Dodô"></p>

- **Grátis, e sempre vai ser.** O dodo inteiro, sem plano pago nem período de teste. O código é aberto, na licença GPL 3.
- **Simples.** Aperte `N`, digite, dê Enter. Datas, tags, subtarefas, checklists, arquivos e comentários aparecem quando você quiser.
- **Trabalha com agentes de IA.** Passe uma tarefa para o Claude Code, Codex, OpenCode, Kimi ou Gemini CLI. O agente aceita, escreve o que fez e pede sua revisão.
- **Seu para mudar.** Um mod é uma pasta com um arquivo JavaScript. Solte na página Mods e pronto.
- **Sério ou bobo.** Quatro estilos, temas do escuro ao carnaval e um dodô para vestir. O estilo Sério não tem mascote nenhum.
- **Pequeno.** Um processo Bun, um arquivo SQLite, sem dependências e sem etapa de build.

| Início | Tarefa |
| --- | --- |
| ![Página inicial](site/shots/pt/home.webp) | ![Janela da tarefa](site/shots/pt/task.webp) |
| **Mods** | **Criador de perfil** |
| ![Página de mods](site/shots/pt/mods.webp) | ![Criador de perfil](site/shots/pt/avatar.webp) |

## Situação

Já funciona para uma pessoa, no computador ou no celular, com atualização ao vivo entre telas. Ainda não existem: contas, convites e respostas da IA no chat. As pessoas do quadro de exemplo são fictícias.

## No navegador ou no computador

| | [No navegador](https://dodo.kbrianps.com/app/) | No seu computador ou servidor |
| --- | --- | --- |
| Instalar | Nada | [Bun](https://bun.sh) |
| Dados | Só naquele navegador (IndexedDB) | Pasta `data/` |
| Quadros, tarefas, anexos, temas, ajuda | Sim | Sim |
| Os três mods que vêm com o dodo | Sim | Sim |
| Instalar com ícone próprio e abrir sem internet | Sim | Não |
| Seus próprios mods | Não | Sim |
| Agentes de IA por MCP | Não | Sim |

No navegador, nada vai para um servidor. Limpar os dados do site apaga tudo: baixe uma cópia de vez em quando em Configurações, Seus dados. No mesmo lugar você restaura a cópia, nesse ou em outro navegador. A página Início avisa quando está na hora de baixar outra. O `site/sw.js` guarda os arquivos do dodo para abrir sem internet, e uma versão nova só entra quando você aceita.

## Rodar

Você precisa do [Bun](https://bun.sh) 1.4 ou mais novo.

```sh
git clone https://github.com/kbrianps/dodo
cd dodo
DODO_LANG=pt bun server.js
```

Abra http://localhost:3636 e escolha Português na primeira tela. `DODO_LANG=pt` deixa os quadros de exemplo em português e só vale na primeira vez.

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `DODO_PORT` | `3636` | Porta |
| `DODO_HOST` | `127.0.0.1` | Endereço em que o servidor escuta |
| `DODO_PASSWORD` | vazia | Senha de todas as páginas. Obrigatória quando `DODO_HOST` não é este computador |
| `DODO_DATA` | `data/` | Pasta do banco de dados e dos anexos |
| `DODO_LANG` | `en` | Idioma dos quadros de exemplo: `en` ou `pt` |
| `DODO_MODS` | vazia | `off` abre o dodo sem nenhum mod |

Para abrir no celular, rode `DODO_HOST=0.0.0.0 DODO_PASSWORD=sua-senha bun server.js` e abra o endereço deste computador no celular. O navegador pede a senha; qualquer nome de usuário serve. A conexão não é criptografada: use uma rede privada, como o Tailscale.

**Cópia de segurança.** Feche o dodo e copie a pasta `data/`. Para começar do zero, tire essa pasta do lugar.

## Extensão do navegador

A pasta `extension/` põe o dodo na barra do Chrome, Edge, Brave e outros navegadores Chromium. Clique nele, ou aperte `Alt+Shift+D`, e crie a tarefa sem sair da página. Dá para enviar:

- o título, o endereço e o texto selecionado
- um print da parte da página que está na tela
- o próprio PDF ou a própria imagem, quando é isso que está aberto, até 10 MB
- uma imagem copiada, com `Ctrl+V`

Escolha onde salvar: em dodo.kbrianps.com, que guarda tudo neste navegador, ou no dodo que roda no seu computador ou servidor. O endereço do seu próprio dodo fica nas opções da extensão. Clique com o botão direito em um texto, link ou imagem para começar por ele.

Ela ainda não está nas lojas:

1. Baixe este repositório e abra `chrome://extensions`.
2. Ligue o Modo do desenvolvedor, escolha Carregar sem compactação e aponte para a pasta `extension/`.

A extensão lê só a página em que você a usa e fala só com o dodo que você escolher. O `public/bridge.js` é a porta que ela usa, e ele só responde às extensões listadas em `public/callers.js`.

Qualquer página pode abrir o formulário de nova tarefa com um link: `/app/#add?title=Comprar+leite&notes=Duas+garrafas`. Nada é salvo até você confirmar.

## Usar

A página Ajuda, dentro do dodo, explica tudo para quem nunca usou um kanban, com quadros prontos para estudos, vendas, conteúdo, casa e mais.

| Ação | Como |
| --- | --- |
| Criar tarefa | `N` ou Nova tarefa |
| Criar várias | Criar e continuar, ou Shift + Enter no título |
| Filtrar | `F` ou Filtrar |
| Mover | Arraste, use o botão direito ou abra a tarefa e escolha a coluna |
| Concluir | Clique no círculo |
| Abrir o menu | Botão direito no cartão ou no quadro. No celular, segure o cartão |
| Citar alguém | `@` em um comentário ou nota |
| Abrir a ajuda | `?` |
| Fechar ou cancelar | Esc |

## Agentes de IA

1. Abra Configurações, Agentes de IA, e escolha um agente.
2. Marque os quadros que ele pode usar e gere a chave.
3. Cole o comando ou a configuração no agente.
4. Coloque o agente como responsável por uma tarefa e peça para ele ver o dodo.

- Só um agente fica com a tarefa por vez. Depois de 30 minutos sem atividade, ela fica livre.
- O agente precisa aceitar a tarefa antes de mexer nela, e nunca a conclui sozinho.
- O agente só vê os quadros que a chave dele permite. Desconectar cancela a chave na hora.
- O dodo não inicia agentes. Algo precisa rodá-los.

## Mods

Abra **Mods** na barra lateral.

- **Criar.** Dê um nome e escolha uma página, uma marca nos cartões, um comando ou só aparência. O dodo grava um exemplo que já funciona em `mods/<nome>/`. Edite e a tela recarrega quando você salvar.
- **Pedir para uma IA.** Descreva a ideia, copie o pedido e cole em um agente aberto na pasta do dodo.
- **Instalar.** Solte a pasta na página ou copie para `mods/`.

Um mod tem acesso a tudo: instale só os de quem você confia. Se algum impedir o dodo de abrir, rode `DODO_MODS=off bun server.js`.

```js
export const name = 'Sem prazo';
export const about = 'Marca tarefas sem data.';

export default dodo => {
  dodo.card(task => !task.end && { text: 'Sem data' });
};
```

Já vêm com o dodo, desligados: `pomodoro` (página de foco e pausas), `aging` (cartões parados vão amarelando) e `dodoet` (o dodô puxa assunto sozinho, com regras fixas, sem IA).

## Referência técnica

A lista completa da API, das ações por MCP, do que um mod pode fazer, do modelo de dados e dos arquivos está no [README em inglês](README.md#actions-one-list-for-the-screen-the-api-and-mcp).

## Contribuir

Issues e pull requests são bem-vindos. Mantenha pequeno: sem dependências, sem build, sem comentários no código. Rode `bun test tests`, abra no navegador o que mudou e inclua o português de todo texto novo. Uma ideia que nem todo mundo precisa provavelmente é um mod.

## Créditos

O visual é inspirado na alegria do Duolingo. O dodo não tem vínculo com ele. As fantasias do criador de perfil são paródias. Os ícones dos agentes vêm do [@lobehub/icons-static-svg](https://github.com/lobehub/lobe-icons) 1.107.0, com licença MIT. As marcas são dos seus donos.

## Licença

[GPL-3.0](LICENSE)
