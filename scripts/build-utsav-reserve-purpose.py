"""Replace only the reserve explanation; retain measured take/lifetime speech."""
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'lic/jeevan-utsav/audio'
records = json.loads((AUDIO / 'reserve-v10-recordings.json').read_text())['recordings']
previous = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {summaryAudio} from './lic/jeevan-utsav/audio/lifetime-v8.mjs';console.log(JSON.stringify(summaryAudio));"
], cwd=ROOT))


def decode(clip):
    path = AUDIO / clip['filename']
    raw = path.read_bytes()
    assert len(raw) == clip['bytes']
    assert hashlib.sha256(raw).hexdigest() == clip['sha256']
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-f', 's16le', '-ar', '48000', '-ac', '1', '-'])


summary = {}
for lang in ['hi', 'gu']:
    fresh = next(r for r in records if r['language'] == lang)
    decode(fresh)
    source = {**previous[lang]['clips'], 'remain': fresh}
    summary[lang] = {'clips': source, 'variants': {}}
    for variant, old in previous[lang]['variants'].items():
        has_withdrawals = any(c['key'] == 'take' for c in old['cues'])
        parts, cues, offset = [], [], 0
        for key in [c['key'] for c in old['cues']]:
            # No-draw examples must not say that withdrawals already occurred.
            clip = previous[lang]['clips']['remain'] if key == 'remain' and not has_withdrawals else source[key]
            pcm = decode(clip)
            speech = len(pcm) / 96000
            hold = {'take': .8, 'remain': .35, 'lifetime': .65}[key]
            silence = bytes(round(hold * 48000) * 2)
            duration = (len(pcm) + len(silence)) / 96000
            cues.append({'key': key, 'start': offset, 'duration': duration,
                         'speechDuration': speech})
            parts.extend([pcm, silence])
            offset += duration
        joined = b''.join(parts)
        padding = (-(len(joined) // 2)) % 1152
        joined += bytes(padding * 2)
        cues[-1]['duration'] += padding / 48000
        offset += padding / 48000
        filename = 'reserve-v10-' + lang + '-journey-' + variant + '.mp3'
        path = AUDIO / filename
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '48000',
                        '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '160k',
                        '-write_xing', '1', str(path)], input=joined, check=True)
        raw = path.read_bytes()
        identity = {'filename': filename, 'bytes': len(raw),
                    'sha256': hashlib.sha256(raw).hexdigest()}
        assert len(decode(identity)) == len(joined), filename
        summary[lang]['variants'][variant] = {
            **identity, 'path': 'audio/' + filename, 'duration': offset,
            'decodedDuration': offset, 'reservePurposeAfterWithdrawals': has_withdrawals,
            'cues': cues}
        print(filename, round(offset, 3), 'seconds; full sample-count verification passed')

(AUDIO / 'reserve-v10.mjs').write_text(
    '// Final 1.2x speech; playback rate stays 1. Cues are measured PCM joins.\n'
    'export const summaryAudio = ' + json.dumps(summary, indent=2, ensure_ascii=False) + ';\n')
