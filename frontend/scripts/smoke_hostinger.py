import os,json,threading,subprocess,time,urllib.request,urllib.error
from http.server import BaseHTTPRequestHandler,HTTPServer
from pathlib import Path
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
slugs=['web-development','e-commerce','software-development','website-maintenance','ui-ux-design','graphic-design','video-editing','wordpress-development','seo-optimization']
services=[dict(slug=s,title=s.replace('-',' ').title(),short='Fixture service summary.',intro='Fixture service introduction for smoke testing.',icon='code',tone='violet',service_group='development',for_who=['Businesses'],deliverables=['Agreed deliverables'],included=['Agreed scope'],not_included=['Extras'],tools=['React'],seo_title=None,seo_description=None,show_on_home=True,updated_at='2026-11-01T09:00:00Z') for s in slugs]
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  from urllib.parse import urlparse,parse_qs
  u=urlparse(self.path);q=parse_qs(u.query);table=u.path.rsplit('/',1)[-1]
  if table=='services':rows=services
  elif table=='projects':rows=[dict(id='fixture-project',slug='fixture-project',title='Fixture project',subtitle='Test only',category='Web Apps',tags=['React'],image_url=None,image_alt=None,icon='globe',tone='violet',live_url=None,github_url=None,status='concept',work_type='concept',summary='Test project summary.',challenge='Test challenge',solution='Test solution',features=['Test feature'],role='Test role',outcome='Test outcome',gallery=[],updated_at='2026-11-01T09:00:00Z')]
  elif table=='blog_posts':rows=[dict(id='fixture-post',slug='fixture-post',title='Fixture article',excerpt='Test article excerpt.',category='Technology',tags=['React'],cover_url=None,cover_alt=None,author_name='Systivora Systems',published_at='2026-11-01T09:00:00Z',updated_at='2026-11-01T09:00:00Z',reading_minutes=1,content='Test article body.\n\nSecond paragraph.')]
  elif table=='site_settings':rows=[]
  else:rows=[]
  if 'slug' in q:rows=[x for x in rows if x['slug']==q['slug'][0].removeprefix('eq.')]
  obj='application/vnd.pgrst.object+json' in self.headers.get('Accept','')
  body=json.dumps((rows[0] if rows else None) if obj else rows).encode()
  self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
http=HTTPServer(('127.0.0.1',8092),Handler);threading.Thread(target=http.serve_forever,daemon=True).start()
env=os.environ.copy();env.update(PORT='8091',HOST='127.0.0.1',SUPABASE_URL='http://127.0.0.1:8092',SUPABASE_PUBLISHABLE_KEY='sb_publishable_fixture_only',SUPABASE_SERVICE_ROLE_KEY='fixture_only_not_a_secret')
log=open('/tmp/systivora-node-runtime.log','w');proc=subprocess.Popen(['node','.output/server/index.mjs'],cwd=root,env=env,stdout=log,stderr=log)
def fetch(path):
 try:
  resp=urllib.request.urlopen('http://127.0.0.1:8091'+path,timeout=25);return resp.status,resp.read(),dict(resp.headers)
 except urllib.error.HTTPError as e:return e.code,e.read(),dict(e.headers)
try:
 for i in range(40):
  try:fetch('/robots.txt');break
  except Exception:time.sleep(.25)
 results=[]
 for path in ['/','/about','/services','/portfolio','/products','/technologies','/blog','/contact']+['/services/'+s for s in slugs]+['/portfolio/fixture-project','/blog/fixture-post']:
  status,body,headers=fetch(path);soup=BeautifulSoup(body,'html.parser');canonical=soup.find('link',rel='canonical');title=soup.title.get_text() if soup.title else ''
  entry=dict(path=path,status=status,title=title,canonicals=len(soup.find_all('link',rel='canonical')),canonical=canonical.get('href') if canonical else None,h1=len(soup.find_all('h1')))
  results.append(entry);print(json.dumps(entry))
 for path in ['/services/not-a-real-service','/portfolio/not-a-real-project','/blog/not-a-real-post','/not-a-real-page','/sitemap.xml','/robots.txt']:
  status,body,headers=fetch(path);entry=dict(path=path,status=status,bytes=len(body));results.append(entry);print(json.dumps(entry))
  if path=='/sitemap.xml':
   import xml.etree.ElementTree as ET
   ET.fromstring(body);print('sitemap valid XML')
 Path('/tmp/systivora-smoke-results.json').write_text(json.dumps(results,indent=2))
finally:
 proc.terminate();proc.wait(timeout=15);http.shutdown();log.close()
