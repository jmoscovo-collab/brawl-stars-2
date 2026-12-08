# 💬 Pedido do Davi: chat entre amigos no site

**Para:** Papai (Julio), porque só ele mexe no servidor e autoriza coisas com conversas e dados pessoais.
**Data:** 08/12/2026 (v720)

## O que o Davi pediu (do jeito dele)
> No perfil, no menu do amigo (onde tem Bloquear, Ver perfil e Remover amizade), aparece um botão de balão de falar. Clicando, abre um chat pra conversar.
> Se quem recebe está olhando o chat, a mensagem só aparece lá. Se está online no site, aparece a notificação em cima. Se está offline, a mensagem aparece quando ele entrar de novo.

## O que já está pronto no site (v720)
- `chat.js` (na raiz): janelinha de conversa, botões rápidos de emoji, notificação em cima, bolinha de não lidas e botão 🚩 de denunciar.
- **Proteções no aparelho:** filtro de palavrão, bloqueio de telefone, e-mail, link e endereço, e limite de 200 letras.
- `conta/index.html`: o item **💬 Conversar** entra no menu de cada amigo. Ele só aparece quando o chat está ligado.
- `index.html` (home) também carrega o `chat.js`, pra notificação aparecer lá.
- **Ele liga sozinho:** uma vez por sessão, o `chat.js` chama `msg_novas`.
  - Se o servidor responder ok, o chat aparece.
  - Se der erro (ação desconhecida), fica tudo escondido.
  - Então **é só o servidor ganhar as ações abaixo** e o chat liga, sem precisar mudar o site.
- **Modo demonstração:** abrir com `?chatdemo` (por exemplo `/conta/?chatdemo`) mostra a tela com um amigo de mentira que responde sozinho. Não usa o servidor.

## O que falta no servidor (Lambda `cogumelo-contas`)
Todas as ações recebem `nome` e `senhaHash`, igual às outras.

| Ação | Recebe | Devolve | Regras |
|---|---|---|---|
| `msg_enviar` | `para`, `texto` | `{ok:true}` | Só se os dois forem **amigos dos dois lados** e ninguém tiver bloqueado ninguém. `texto` com 1 a 200 caracteres. Filtro de palavrão, telefone, e-mail, link e endereço **também no servidor**. Limite de mais ou menos 10 mensagens por minuto. |
| `msg_listar` | `com` | `{msgs:[{id,de,para,texto,ts}]}` | As últimas 50 da conversa, da mais velha pra mais nova. |
| `msg_novas` | — | `{naoLidas:{nome:n}, recentes:[{id,de,texto,ts}]}` | `recentes` = as últimas mensagens recebidas e ainda não lidas (até 10). É chamada de 20 em 20 segundos. |
| `msg_lidas` | `com` | `{ok:true}` | Marca como lidas as mensagens de `com` pra mim. |
| `msg_denunciar` | `com`, `id` | `{ok:true}` | Guarda pra você ver depois (e talvez avisar no Telegram). |

**Sugestão de tabela no DynamoDB (sa-east-1):** `cogumelo-msgs`
- PK `conversa` = os dois nomes em ordem alfabética, juntos com `|`
- SK `ts#id`
- TTL de 30 dias, pra não guardar conversa pra sempre

Pra contar as não lidas, dá pra guardar um contador por usuário na conta, ou criar um GSI por `para`.

**Tempo real (opcional):** o relay `cogumelo-ws` poderia mandar um evento `msg` pra quem está online. Sem isso, o site já funciona assim:
- polling de 4 em 4 segundos com o chat aberto
- polling de 20 em 20 segundos fora dele

## Coisas que precisam da sua decisão
1. **Autorizar** o chat entre crianças no site.
2. **Política de privacidade e Play Store:** passa a existir "mensagens entre usuários". Precisa atualizar `/privacidade/` e a seção de dados do app na Play Store.
3. **Excluir conta** (`/excluir-conta/` e a ação `excluir`): tem que apagar as mensagens da pessoa também.
4. **Moderação:** quem olha as denúncias? Dá pra ter um botão pra desligar o chat de uma conta?
5. **Pais:** dá pra ter uma opção de "chat desligado" pra contas de criança pequena?
6. **Renomear conta** (`renomear`): as conversas usam o nome como chave. Ou elas mudam junto com o nome, ou passam a usar um id fixo.

## Pra mostrar a notificação em todas as páginas (depois)
Hoje o `chat.js` só está na home e no perfil. Pra aparecer dentro de todos os jogos, o melhor é o `stats.js` carregar o `chat.js` sozinho. Mas aí precisa bumpar o `?v=` do `stats.js` em todos os `index.html`.
