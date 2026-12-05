"""Join final-speed Creator recordings with measured cue boundaries and quiet holds.

No synthesis, respeeding or speech recognition. Run from the repository root.
"""
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'lic/jeevan-utsav/audio'
records = json.loads((AUDIO / 'paced-v6-recordings.json').read_text())['recordings']
manifest = {}
gaps = {'build': 1.0, 'credit': .65, 'interest': .9, 'withdraw': 1.0, 'hold': .7,
        'regular': .35, 'flexi': .45, 'rate': .5}
variants = ['build-credit-interest-withdraw-hold', 'build-credit-interest-hold',
            'credit-withdraw-hold', 'credit-hold']

def decode(path):
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-f', 's16le', '-ar', '48000', '-ac', '1', '-'])

for lang in ['hi', 'gu']:
    clips, pcm = {}, {}
    for record in [r for r in records if r['language'] == lang]:
        path = AUDIO / record['filename']
        raw = path.read_bytes()
        assert len(raw) == record['bytes']
        assert hashlib.sha256(raw).hexdigest() == record['sha256']
        samples = decode(path)
        assert len(samples) % 2 == 0
        key = record['key']
        pcm[key] = samples
        clips[key] = {**record, 'decodedSamples': len(samples)//2,
                      'decodedDuration': len(samples)/96000}
    manifest[lang] = {'clips': clips, 'variants': {}}
    for variant in [*variants, 'regular-flexi-rate']:
        cues, parts, offset = [], [], 0
        for key in variant.split('-'):
            silence = bytes(round(gaps[key]*48000)*2)
            duration = (len(pcm[key])+len(silence))/96000
            cues.append({'key': key, 'start': offset, 'duration': duration,
                         'speechDuration': len(pcm[key])/96000})
            parts.extend([pcm[key], silence])
            offset += duration
        filename = f'paced-v6-{lang}-{variant}.mp3'
        path = AUDIO / filename
        joined = b''.join(parts)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '48000',
                        '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '160k',
                        '-write_xing', '1', str(path)], input=joined, check=True)
        assert len(decode(path)) == len(joined), filename
        duration = float(subprocess.check_output(['ffprobe', '-v', 'error',
            '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(path)]))
        raw = path.read_bytes()
        item = {'path': 'audio/'+filename, 'duration': duration, 'decodedDuration': offset,
                'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(), 'cues': cues}
        if variant == 'regular-flexi-rate':
            manifest[lang]['options'] = item
        else:
            manifest[lang]['variants'][variant] = item
        print(f'{lang} {variant}: {duration:.2f}s, decoded sample count verified')
(AUDIO / 'paced-v6.mjs').write_text('export const pacedAudio = '+json.dumps(manifest, indent=2)+';\n')
