"""Join final-speed v8 closing clips without applying speed a second time."""
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'lic/jeevan-utsav/audio'
records = json.loads((AUDIO / 'lifetime-v8-recordings.json').read_text())['recordings']
previous = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {summaryAudio} from './lic/jeevan-utsav/audio/direct-v7.mjs';console.log(JSON.stringify(summaryAudio));"
], cwd=ROOT))


def decode(path):
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-f', 's16le', '-ar', '48000', '-ac', '1', '-'])


summary, lifetime = {}, {}
for lang in ['hi', 'gu']:
    clips = {}
    for record in [r for r in records if r['language'] == lang]:
        data = (AUDIO / record['filename']).read_bytes()
        assert len(data) == record['bytes']
        assert hashlib.sha256(data).hexdigest() == record['sha256']
        samples = len(decode(AUDIO / record['filename'])) // 2
        clips[record['key']] = {**record, 'decodedSamples': samples,
                                'decodedDuration': samples / 48000,
                                'path': 'audio/' + record['filename']}
    lifetime[lang] = {**clips['lifetime'], 'duration': clips['lifetime']['decodedDuration'],
                      'cues': [{'key': 'lifetime', 'start': 0,
                                'duration': clips['lifetime']['decodedDuration']}]}
    source = {**previous[lang]['clips'], 'remain': clips['balance'],
              'lifetime': clips['lifetime']}
    summary[lang] = {'clips': source, 'variants': {}}
    for variant in previous[lang]['variants']:
        parts, cues, offset = [], [], 0
        for key in [*variant.split('-'), 'lifetime']:
            pcm = decode(AUDIO / source[key]['filename'])
            speech = len(pcm) / 96000
            hold = {'build': .65, 'take': 1.5, 'remain': .35, 'lifetime': .65}[key]
            silence = bytes(round(hold * 48000) * 2)
            duration = (len(pcm) + len(silence)) / 96000
            cues.append({'key': key, 'start': offset, 'duration': duration,
                         'speechDuration': speech})
            parts.extend([pcm, silence])
            offset += duration
        filename = 'lifetime-v8-' + lang + '-journey-' + variant + '.mp3'
        path = AUDIO / filename
        joined = b''.join(parts)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '48000',
                        '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '160k',
                        '-write_xing', '1', str(path)], input=joined, check=True)
        assert len(decode(path)) == len(joined), filename
        data = path.read_bytes()
        summary[lang]['variants'][variant] = {
            'path': 'audio/' + filename, 'duration': offset, 'decodedDuration': offset,
            'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'cues': cues}
        print(filename, round(offset, 3), 'seconds; full sample-count verification passed')

(AUDIO / 'lifetime-v8.mjs').write_text(
    '// Final 1.2x Aoede audio; playback rate stays 1. Cues are measured PCM joins.\n'
    'export const lifetimeAudio = ' + json.dumps(lifetime, indent=2, ensure_ascii=False) + ';\n'
    'export const summaryAudio = ' + json.dumps(summary, indent=2, ensure_ascii=False) + ';\n')
