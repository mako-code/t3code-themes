import os,sys,json,urllib.request,urllib.error
from pathlib import Path
key=os.environ.get('ELEVENLABS_API_KEY') or sys.stdin.readline().strip()
def request(endpoint,params=None,dest=None):
 req=urllib.request.Request('https://api.elevenlabs.io/v1/'+endpoint,headers={'xi-api-key':key,'Content-Type':'application/json'},data=json.dumps(params).encode() if params else None)
 try:
  with urllib.request.urlopen(req,timeout=210) as resp:
   result=resp.read()
   if not dest:
    user=json.loads(result)
    print({k:user[k] for k in ['tier','character_limit','character_count','status'] if k in user})
   elif resp.headers.get_content_type().startswith('audio/'):
    Path(dest).write_bytes(result);print(dest,len(result),resp.headers.get_content_type())
   else:print(resp.status,resp.headers.get_content_type())
 except urllib.error.HTTPError as ex:
  try:e=json.loads(ex.read()).get('detail',{})
  except:e={}
  print(ex.code, e.get('status') if type(e)==dict else 'bad request',str(e.get('message','')).replace(key,'')[:200] if type(e)==dict else '')
 except Exception as e:print(type(e).__name__)
if __name__=='__main__':request('user/subscription')
