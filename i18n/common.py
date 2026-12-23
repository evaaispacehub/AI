import re
from urllib.parse import unquote
PAGES=['index.html','interviews/index.html','go-summit/index.html','eva/index.html']+['events/%s/index.html'%x for x in('quant-lab','ai-summit','investment-2026','salons')]
ZH=re.compile('[\u3400-\u9fff]')
TOK=re.compile(r'(<!--.*?-->|<(script|style)\b.*?</\2>|<[^>]*>)',re.S)
ATTR=re.compile(r'([\w:-]+)="([^"]*)"')
SHOW={'alt','title','aria-label','placeholder','content','data-cap','data-title'}
def pieces(s):
    """yield (kind, text) where kind is tag / text"""
    i=0
    for m in TOK.finditer(s):
        if m.start()>i: yield 'text',s[i:m.start()]
        yield 'tag',m.group(0); i=m.end()
    if i<len(s): yield 'text',s[i:]
