# Publica o site com seguranca quando dois computadores mexem no mesmo repo.
#   Mac:      python3 tools/publica.py
#   Windows:  python tools\publica.py
# Faz: git fetch -> mostra o que chegou do outro computador -> rebase -> push -> avisa no Telegram.
# Nunca usa --force. O token do bot NUNCA vai pro repo (ele e publico):
#   variavel de ambiente COGUMELO_BOT_TOKEN, ou arquivo ~/.cogumelo_bot_token
import os, platform, subprocess, sys, urllib.parse, urllib.request

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHATS = {"Davi": "8646827871", "Papai": "104683320"}
SO = {"Darwin": "Mac", "Windows": "Windows", "Linux": "Linux"}.get(platform.system(), platform.system())


def git(*args, check=True):
    r = subprocess.run(["git", "-C", RAIZ, *args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if check and r.returncode != 0:
        print(r.stdout + r.stderr)
        sys.exit(f"ERRO no git {' '.join(args)}")
    return r


def token():
    t = os.environ.get("COGUMELO_BOT_TOKEN", "").strip()
    if t:
        return t
    try:
        with open(os.path.join(os.path.expanduser("~"), ".cogumelo_bot_token"), encoding="utf-8") as f:
            return f.read().strip()
    except OSError:
        return ""


def avisa(texto):
    tok = token()
    if not tok:
        print("(sem token do bot: publicou, mas nao avisou no Telegram)")
        return
    for nome, chat in CHATS.items():
        dados = urllib.parse.urlencode({"chat_id": chat, "text": texto}).encode()
        try:
            urllib.request.urlopen(f"https://api.telegram.org/bot{tok}/sendMessage", dados, timeout=10)
            print(f"Telegram: avisei {nome}")
        except Exception as e:
            print(f"Telegram: nao consegui avisar {nome} ({e})")


def sincroniza():
    """Traz o que o outro computador publicou. Devolve as linhas 'autor: assunto' que chegaram."""
    git("fetch", "origin")
    chegou = git("log", "HEAD..origin/main", "--format=%an: %s").stdout.strip().splitlines()
    if chegou:
        print("Chegou coisa nova do outro computador:")
        for linha in chegou:
            print("  " + linha)
        r = git("rebase", "origin/main", check=False)
        if r.returncode != 0:
            git("rebase", "--abort", check=False)
            print(r.stdout + r.stderr)
            sys.exit("CONFLITO: os dois mexeram no mesmo pedaco. Nada foi publicado nem perdido. Resolva com calma (git pull --rebase) e rode de novo.")
    return chegou


def main():
    if git("status", "--porcelain", "--untracked-files=no").stdout.strip():
        sys.exit("Tem mudanca sem commit. Faca o commit primeiro e rode de novo.")
    ramo = git("rev-parse", "--abbrev-ref", "HEAD").stdout.strip()
    if ramo != "main":
        sys.exit(f"Voce esta no ramo '{ramo}'. Publicar so do main.")

    chegou = sincroniza()
    for tentativa in range(3):
        meus = git("log", "origin/main..HEAD", "--format=%s").stdout.strip().splitlines()
        if not meus:
            print("Nada novo pra publicar. Ja esta igual ao site.")
            return
        r = git("push", "origin", "HEAD:main", check=False)
        if r.returncode == 0:
            break
        print("O outro computador publicou bem agora. Sincronizando de novo...")
        chegou += sincroniza()
    else:
        sys.exit("Nao consegui publicar depois de 3 tentativas. Nada foi perdido; tente de novo.")

    quem = git("config", "user.name").stdout.strip() or "?"
    linhas = [f"🍄 {quem} publicou pelo {SO}:"] + ["• " + s for s in reversed(meus)]
    linhas.append("No outro computador: rode git pull antes de mexer.")
    print("Publicado! O site atualiza em ~90s.")
    avisa("\n".join(linhas))


if __name__ == "__main__":
    main()
