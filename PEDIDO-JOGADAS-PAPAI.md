# 📊 Pedido do Davi: saber quais jogos são os mais jogados

**Para:** Papai (Julio), porque só ele mexe no servidor.
**Data:** 27/12/2026

## O que já está pronto no site
- `jogadas.js`: conta 1 jogada por dia, por jogo, em cada navegador, depois de 15 s com o jogo na tela.
- `/visitas/`: gráfico das visitas (já funciona) e lista dos jogos mais jogados.
- **Liga sozinho:** quando o servidor responder `ok` pras duas ações abaixo, tudo começa a funcionar. Não precisa mudar o site.
- **Sem dado pessoal:** o site manda só a pasta do jogo (ex.: `sumo`). Não manda nome nem conta.

## O que falta na Lambda `cogumelo-contas`
| Ação | Recebe | Devolve |
|---|---|---|
| `jogada` | `jogo` (pasta) | `{ok:true}` |
| `jogadas` | nada | `{ok:true, total:{pasta:n}, semana:{pasta:n}}` |

**Atenção:** as duas não mandam `nome`. Hoje uma ação sem nome cai em "nome invalido", então elas têm que vir **antes** da validação do nome, junto de `visita`/`visitas`.

## Sugestão de código (Python)
Escrevi sem ver o código da Lambda. Confira o nome da tabela (`tabela`) e da chave (`nome`).

```python
import re, datetime

def acao_jogadas(corpo, tabela, hoje=None):
    """Devolve a resposta, ou None se a ação não é daqui."""
    acao = corpo.get("acao")
    if acao not in ("jogada", "jogadas"):
        return None
    hoje = hoje or datetime.datetime.now(datetime.timezone.utc).date()
    ler = lambda k: {a[2:]: int(n) for a, n in tabela.get_item(Key={"nome": k}).get("Item", {}).items() if a.startswith("j_")}
    if acao == "jogadas":
        semana = {}
        for i in range(7):
            for j, n in ler(f"__jogadas__{hoje - datetime.timedelta(days=i)}").items():
                semana[j] = semana.get(j, 0) + n
        return {"ok": True, "total": ler("__jogadas__"), "semana": semana}
    jogo = str(corpo.get("jogo", ""))
    if not re.fullmatch(r"[a-z0-9-]{2,30}", jogo):
        return {"ok": False, "erro": "jogo invalido"}
    total = ler("__jogadas__")
    if jogo not in total and len(total) >= 300:  # ninguém enche a tabela com nome inventado
        return {"ok": False, "erro": "muitos jogos"}
    for k in ("__jogadas__", f"__jogadas__{hoje}"):
        tabela.update_item(Key={"nome": k}, UpdateExpression="ADD #j :um",
                           ExpressionAttributeNames={"#j": "j_" + jogo}, ExpressionAttributeValues={":um": 1})
    return {"ok": True}
```

Os itens `__jogadas__...` ficam na mesma tabela das contas, como o `__visitas__`. Se alguma tela lista todas as contas, ela precisa ignorar o que começa com `__`.

## Como testar
1. Abra um jogo no site e espere 15 segundos.
2. Abra https://cogumelogames.com.br/visitas/ e veja se o jogo apareceu na lista.
