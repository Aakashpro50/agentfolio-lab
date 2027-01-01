"""Refresh public headline links. No API key or third-party module required."""
import json, subprocess, html, re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
feeds={
"OpenAI":("https://openai.com/news/rss.xml","openai.com"),
"Google AI":("https://blog.google/technology/ai/rss/","blog.google"),
"Google DeepMind":("https://deepmind.google/blog/rss.xml","deepmind.google"),
"Hugging Face":("https://huggingface.co/blog/feed.xml","huggingface.co"),
"MIT News":("https://news.mit.edu/rss/topic/artificial-intelligence2","news.mit.edu"),
"TechCrunch":("https://techcrunch.com/category/artificial-intelligence/feed/","techcrunch.com")}
now=datetime.now(timezone.utc)
def fetch(item):
 name,(url,host)=item
 try:
  raw=subprocess.check_output(['curl','-fsSL','--proto','=https','--max-time','24','--max-filesize','8000000',url])
  if b'<!ENTITY' in raw: raise ValueError('XML entity')
  items=[]
  for node in ET.fromstring(raw).iter('item'):
   try:
    title=' '.join(re.sub('<[^>]+>','',html.unescape(node.findtext('title'))).split())
    link=node.findtext('link').strip()
    dt=parsedate_to_datetime(node.findtext('pubDate')).astimezone(timezone.utc)
    if dt>now or not title or urlparse(link).hostname not in {host,'www.'+host} or not link.startswith('https://'): continue
    items.append([dt.date().isoformat(),name,title[:200],link])
   except (ValueError,TypeError,AttributeError):continue
  print(name,len(items))
  return sorted(items,reverse=True)[:10]
 except Exception as e:
  print(name,type(e).__name__)
  return []
path=Path('news.json')
previous=json.loads(path.read_text())['stories'] if path.exists() else []
with ThreadPoolExecutor(6) as pool:
 batches=list(pool.map(fetch,feeds.items()))
if not any(batches):raise SystemExit('No feeds available. Keeping previous version.')
stories=[]
for name,batch in zip(feeds,batches):
 stories.extend(batch or [s for s in previous if s[1]==name])
stories=list({s[3]:s for s in stories}.values())
path.write_text(json.dumps(dict(checked=now.date().isoformat(),sources=[n for n,b in zip(feeds,batches) if b],stories=sorted(stories,reverse=True)),ensure_ascii=False,indent=2)+'\n')
