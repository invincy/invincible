"""Build direct-pitch audio from final-speed recordings; retain measured scene cues.

Reuses unchanged v6 speech/variants. No synthesis or second speed conversion.
"""
import hashlib
import json
from pathlib import Path
import subprocess

ROOT=Path(__file__).resolve().parents[1]
AUDIO=ROOT/'lic/jeevan-utsav/audio'
base=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {pacedAudio} from './lic/jeevan-utsav/audio/paced-v6.mjs';import {summaryAudio} from './lic/jeevan-utsav/audio/summary-v4.mjs';console.log(JSON.stringify({pacedAudio,summaryAudio}));"],cwd=ROOT))
records=json.loads((AUDIO/'direct-v7-recordings.json').read_text())['recordings']
pitch,paced,summary={},{},{}

def decode(path):
 return subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-ar','48000','-ac','1','-'])

def join(lang,kind,keys,clips,gaps):
 parts,cues,offset=[],[],0
 for key in keys:
  pcm=decode(AUDIO/clips[key]['filename']);speech=len(pcm)/96000
  silence=bytes(round(gaps.get(key,0)*48000)*2);duration=(len(pcm)+len(silence))/96000
  cues.append({'key':key,'start':offset,'duration':duration,'speechDuration':speech})
  parts.extend([pcm,silence]);offset+=duration
 filename='direct-v7-'+lang+'-'+kind+'-'+'-'.join(keys)+'.mp3';path=AUDIO/filename;pcm=b''.join(parts)
 subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','48000','-ac','1','-i','-','-codec:a','libmp3lame','-b:a','160k','-write_xing','1',str(path)],input=pcm,check=True)
 assert len(decode(path))==len(pcm),filename
 container=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(path)]))
 raw=path.read_bytes();print(f'{filename}: {offset:.3f}s decoded; full sample-count check passed')
 return {'path':'audio/'+filename,'duration':offset,'decodedDuration':offset,'containerDuration':container,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'cues':cues}

for lang in ['hi','gu']:
 bykey={}
 for record in [r for r in records if r['language']==lang]:
  raw=(AUDIO/record['filename']).read_bytes();assert len(raw)==record['bytes'];assert hashlib.sha256(raw).hexdigest()==record['sha256']
  pcm=decode(AUDIO/record['filename']);bykey[record['key']]={**record,'decodedSamples':len(pcm)//2,'decodedDuration':len(pcm)/96000}
 pitch[lang]={key:{**bykey[key],'path':'audio/'+bykey[key]['filename']} for key in ['commitment','benefit','closing']}
 clips={**base['pacedAudio'][lang]['clips'],**{key:bykey[key] for key in ['withdraw','rate']}}
 paced[lang]={'clips':clips,'variants':{}}
 gaps={'build':1,'credit':.65,'interest':.9,'withdraw':1,'hold':.7,'regular':.35,'flexi':.45,'rate':.5}
 for variant,old in base['pacedAudio'][lang]['variants'].items():
  paced[lang]['variants'][variant]=join(lang,'reserve',variant.split('-'),clips,gaps) if 'withdraw' in variant else old
 paced[lang]['options']=join(lang,'options',['regular','flexi','rate'],clips,gaps)
 clips={key:bykey['summary-'+key] for key in ['build','take','remain']};summary[lang]={'clips':clips,'variants':{}}
 for variant in base['summaryAudio'][lang]['variants']:
  summary[lang]['variants'][variant]=join(lang,'journey',variant.split('-'),clips,{'build':.65,'take':1.5,'remain':.65})
(AUDIO/'direct-v7.mjs').write_text('export const pitchAudio = '+json.dumps(pitch,indent=2)+';\nexport const pacedAudio = '+json.dumps(paced,indent=2)+';\nexport const summaryAudio = '+json.dumps(summary,indent=2)+';\n')
