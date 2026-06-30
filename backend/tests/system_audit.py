"""
SAS 系统全面缺陷检测 — 输出结构化报告
"""
import json, sys, io, time, urllib.request, urllib.error
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.path.insert(0, '.')

from auth.models import user_store
from auth.jwt import create_token

admin_tok = create_token(user_store.authenticate('admin', 'admin123').user_id, 'admin')
user_tok = create_token(user_store.authenticate('user', 'user123').user_id, 'user')

def api(method, path, token=None, body=None):
    url = f'http://localhost:8000{path}'
    data = json.dumps(body).encode() if body else None
    headers = {}
    if token: headers['Authorization'] = f'Bearer {token}'
    if data: headers['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        resp = urllib.request.urlopen(req, timeout=15)
        return resp.getcode(), json.loads(resp.read())
    except urllib.error.HTTPError as e:
        try: body = json.loads(e.read())
        except: body = {}
        return e.code, body
    except Exception as e:
        return 0, {'error': str(e)[:150]}

def web(path):
    try: return urllib.request.urlopen(f'http://localhost:3000{path}', timeout=5).getcode()
    except: return 0

results = {'pass': 0, 'fail': 0, 'items': []}

def t(cat, label, ok, detail=''):
    results['pass' if ok else 'fail'] += 1
    results['items'].append((ok, cat, label, detail))

print('=' * 65)
print('  SAS 系统全面缺陷检测')
print('=' * 65)
print()

# ═══ 1. BACKEND CORE ═══
print('── 1. 后端核心 API ──')
code, data = api('GET', '/api/v1/health')
t('Core', 'Health check', code == 200 and data.get('status') == 'ok')

for sym in ['NVDA', 'AAPL', 'TSLA', 'MSFT', 'GOOGL', 'AMD']:
    code, data = api('GET', f'/api/v1/stock/{sym}/quick')
    s = data.get('data', {}).get('stock', {}) if data.get('success') else {}
    ok = code == 200 and not s.get('error') and (s.get('current_price') or 0) > 0
    t('Stock', f'{sym:>5s} quick', ok, f'${s.get("current_price", "?")} {s.get("change_pct", "?")}%' if ok else str(data)[:60])

code, data = api('GET', '/api/v1/stock/AAPL?period=6mo')
t('Stock', 'AAPL full (news+sentiment)', code == 200 and 'news' in data.get('data', {}) and 'sentiment' in data.get('data', {}))

# ═══ 2. AUTH ═══
print()
print('── 2. 认证系统 ──')
code, data = api('POST', '/api/v1/auth/login', body={'username': 'admin', 'password': 'admin123'})
t('Auth', 'Login (admin)', code == 200 and 'access_token' in data)

code, data = api('POST', '/api/v1/auth/register', body={'username': 'audit_test_user', 'password': 'test123', 'email': 'a@b.com'})
t('Auth', 'Register', code == 200 and 'access_token' in data)

code, data = api('GET', '/api/v1/auth/me', token=admin_tok)
t('Auth', 'Token validation', code == 200 and data.get('username') == 'admin')

# ═══ 3. ADMIN ═══
print()
print('── 3. 管理后台 API ──')
code, data = api('GET', '/api/v1/admin/dashboard', token=admin_tok)
dd = data.get('data', {})
t('Admin', 'Dashboard stats', code == 200 and dd.get('rag', {}).get('total_chunks', 0) > 0,
  f'users={dd.get("users",{}).get("total")} rag={dd.get("rag",{}).get("total_chunks")} models={dd.get("models",{}).get("available")}')

code, data = api('GET', '/api/v1/admin/users', token=admin_tok)
t('Admin', 'User list', code == 200 and data.get('count', 0) >= 2, f'count={data.get("count")}')

code, data = api('GET', '/api/v1/admin/rag/stats', token=admin_tok)
t('Admin', 'RAG stats', code == 200 and data.get('data', {}).get('total_chunks', 0) > 0,
  f'chunks={data.get("data",{}).get("total_chunks")}')

# ═══ 4. PERMISSIONS ═══
print()
print('── 4. 权限与安全 ──')
code, _ = api('GET', '/api/v1/admin/dashboard', token=user_tok)
t('Security', 'User blocked from admin', code == 403, f'HTTP {code}')

code, _ = api('GET', '/api/v1/admin/dashboard')
t('Security', 'NoAuth blocked (401)', code == 401, f'HTTP {code}')

code, _ = api('GET', '/api/v1/stock/NVDA/quick')
t('Security', 'Stock API is public', code == 200)

code, data = api('GET', '/api/v1/quota', token=admin_tok)
t('Security', 'Admin quota = unlimited', code == 200 and data.get('data', {}).get('remaining') == -1)

code, data = api('GET', '/api/v1/quota', token=user_tok)
rem = data.get('data', {}).get('remaining', -99)
t('Security', 'User quota limited (<=20)', code == 200 and 0 <= rem <= 20, f'remaining={rem}/20')

# ═══ 5. AI CHAT ═══
print()
print('── 5. AI 协同推理 ──')
tests = [
    ('NVDA', 'NVDA 当前投资价值分析'),
    ('TSLA', 'TSLA 风险评估'),
    ('', '当前市场整体行情怎么看'),
]
for sym, msg in tests:
    body = {'message': msg, 'symbol': sym, 'use_rag': True}
    code, data = api('POST', '/api/v1/chat', token=admin_tok, body=body)
    dd = data.get('data', {})
    ok = code == 200
    has_action = dd.get('action') in ('BUY', 'SELL', 'HOLD')
    has_reasoning = len(dd.get('reasoning', [])) >= 2
    has_steps = len(dd.get('reasoning_steps', [])) >= 3
    has_cn = any('一' <= c <= '鿿' for r in dd.get('reasoning', []) for c in r)
    qr = dd.get('quota_remaining', '?')
    t('AI', f'{sym or "SPY"}: {msg[:20]}',
      ok and has_action and has_reasoning and has_steps and has_cn,
      f'{dd.get("action")} conf={dd.get("confidence")} cn={has_cn} approved={dd.get("risk_control",{}).get("approved")} quota={qr}')

# Invalid symbol
code, data = api('POST', '/api/v1/chat', token=admin_tok, body={'message': 'test', 'symbol': 'ZZZZZ_INVALID', 'use_rag': False})
dd = data.get('data', {})
t('AI', 'Invalid symbol -> HOLD', dd.get('action') == 'HOLD', f'action={dd.get("action")}')

# ═══ 6. FRONTEND ═══
print()
print('── 6. 前端页面 ──')
pages = [
    '/', '/login', '/register',
    '/app/dashboard', '/app/chat', '/app/knowledge',
    '/app/stock/NVDA', '/app/portfolio', '/app/backtest',
    '/app/risk', '/app/news', '/app/watchlist',
    '/admin', '/admin/rag', '/admin/users',
]
for p in pages:
    code = web(p)
    t('Frontend', p, code == 200, f'HTTP {code}')

# ═══ 7. DATA CONSISTENCY ═══
print()
print('── 7. 数据一致性 ──')
from tools.stock_data import fetch_stock_data
be_nvda = fetch_stock_data('NVDA', '5d')['current_price']
_, api_d = api('GET', '/api/v1/stock/NVDA/quick')
api_nvda = api_d.get('data', {}).get('stock', {}).get('current_price') if api_d.get('success') else None
t('Consistency', f'NVDA: backend={be_nvda} api={api_nvda}', be_nvda == api_nvda)

from rag.pipeline import RAGPipeline
be_chunks = RAGPipeline().stats['total_chunks']
_, rag_d = api('GET', '/api/v1/admin/rag/stats', token=admin_tok)
api_chunks = rag_d.get('data', {}).get('total_chunks', 0) if rag_d.get('success') else 0
t('Consistency', f'RAG: backend={be_chunks} api={api_chunks}', be_chunks == api_chunks)

_, dash_d = api('GET', '/api/v1/admin/dashboard', token=admin_tok)
dash_chunks = dash_d.get('data', {}).get('rag', {}).get('total_chunks', 0) if dash_d.get('success') else 0
t('Consistency', f'Dashboard: rag={dash_chunks} == api={api_chunks}', dash_chunks == api_chunks)

# ═══ REPORT ═══
print()
print('=' * 65)
p, f = results['pass'], results['fail']
total = p + f
rate = p / total * 100 if total else 0
print(f'  检测完成: {p} 通过 / {f} 缺陷 / {total} 项 ({rate:.0f}%)')
print('=' * 65)

for ok, cat, label, detail in results['items']:
    emoji = 'PASS' if ok else 'FAIL'
    d = f'  [{detail}]' if detail else ''
    print(f'  [{emoji}] [{cat:>12s}] {label}{d}')

print()
if f == 0:
    print('  系统状态: 无缺陷，所有功能正常')
else:
    print(f'  系统状态: {f} 项缺陷需要修复')
print()
