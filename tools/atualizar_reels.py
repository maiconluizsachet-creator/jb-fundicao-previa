"""Robô de atualização dos vídeos do site da JB Fundição com as postagens do Instagram.

Usa a API oficial do Instagram (Graph API) da conta profissional do cliente.
Precisa de dois segredos no GitHub (Settings > Secrets > Actions):
  IG_TOKEN    token de acesso de longa duração (ou de usuário do sistema)
  IG_USER_ID  id da conta do Instagram profissional
Sem os segredos o robô sai sem fazer nada.

Para cada Reel novo: baixa capa e vídeo, gera a prévia sem som (8 s, 360p)
e a versão completa (540p) e coloca no topo de data/reels.json.
"""
import json, os, re, subprocess, sys, tempfile, urllib.request, urllib.parse

TOKEN, USER = os.environ.get("IG_TOKEN"), os.environ.get("IG_USER_ID")
if not TOKEN or not USER:
    print("IG_TOKEN/IG_USER_ID ausentes: nada a fazer."); sys.exit(0)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIST = os.path.join(ROOT, "data", "reels.json")
MAX_NEW = 12          # por execução
SKIP = re.compile(r"#(fé|fe|deus|motiva\w*)\b|\bdeus\b", re.I)          # posts só de fé/motivação
WORK = re.compile(r"panela|ca[cç]arola|chaleira|caldeir|tampa|al[cç]a|jogo|alum[ií]nio|fundi|torno|grill|assadeira|cozinha|receita", re.I)
CATS = [("Chaleiras", r"chaleira"),
        ("Caldeirões", r"caldeir"),
        ("Produção", r"torno|fundi[cç][aã]o|produ[cç][aã]o|f[aá]brica"),
        ("Jogos", r"jogo|conjunto"),
        ("Panelas", r"panela|ca[cç]arola")]

def get(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)

def fetch(url, dest):
    urllib.request.urlretrieve(url, dest)

def title_of(cap):
    for line in (cap or "").splitlines():
        t = re.sub(r"[#@]\S+", "", line).strip(" .-⚙️🎯✅❌🔧🆘📱📍")
        t = re.sub(r"[^\w\sÀ-ÿ,./%()-]", "", t).strip()
        if len(t) > 8:
            return (t[:58].rsplit(" ", 1)[0] + "…") if len(t) > 60 else t
    return "Vídeo da fábrica"

def cat_of(cap):
    for name, rx in CATS:
        if re.search(rx, cap or "", re.I):
            return name
    return "JB"

def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

items = json.load(open(LIST, encoding="utf-8"))
known = {r["code"] for r in items}
q = urllib.parse.urlencode({"fields": "caption,media_type,media_product_type,media_url,thumbnail_url,permalink",
                            "limit": 50, "access_token": TOKEN})
data = get(f"https://graph.facebook.com/v21.0/{USER}/media?{q}").get("data", [])

new = []
for m in data:
    if m.get("media_type") != "VIDEO" or not m.get("media_url"):
        continue
    code = re.search(r"/(?:reel|p)/([^/]+)/", m.get("permalink", ""))
    if not code or code.group(1) in known:
        continue
    cap = m.get("caption") or ""
    if SKIP.search(cap) and not WORK.search(cap):
        continue
    code = code.group(1)
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, "raw.mp4")
        fetch(m["media_url"], raw)
        if m.get("thumbnail_url"):
            fetch(m["thumbnail_url"], os.path.join(ROOT, "assets", "reels", code + ".jpg"))
        else:
            run("ffmpeg", "-y", "-ss", "1", "-i", raw, "-frames:v", "1", "-vf", "scale=320:-2", os.path.join(ROOT, "assets", "reels", code + ".jpg"))
        run("ffmpeg", "-y", "-i", os.path.join(ROOT, "assets", "reels", code + ".jpg"), os.path.join(ROOT, "assets", "v", "p", code + ".jpg"))
        run("ffmpeg", "-y", "-ss", "1", "-t", "8", "-i", raw, "-an", "-vf", "scale=360:-2,fps=24", "-c:v", "libx264",
            "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", os.path.join(ROOT, "assets", "v", "p", code + ".mp4"))
        run("ffmpeg", "-y", "-i", raw, "-vf", "scale=540:-2", "-c:v", "libx264", "-crf", "27", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", os.path.join(ROOT, "assets", "v", "f", code + ".mp4"))
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw],
                                   capture_output=True, text=True).stdout or 0)
    new.append({"code": code, "cat": cat_of(cap), "title": title_of(cap), "dur": round(dur), "v": True})
    print("novo:", code)
    if len(new) >= MAX_NEW:
        break

if new:
    json.dump(new + items, open(LIST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(new)} vídeo(s) novo(s).")
