"""One accumulation explanation, then withdrawal and remaining balance.

All speech is already final-speed. Holds and joins add no tempo conversion.
"""
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'lic/jeevan-utsav/audio'
records = json.loads((AUDIO / 'flow-v9-recordings.json').read_text())['recordings']
previous = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {pacedAudio} from './lic/jeevan-utsav/audio/direct-v7.mjs';console.log(JSON.stringify(pacedAudio));"
], cwd=ROOT))


def decode(clip):
    path = AUDIO / clip['filename']
    raw = path.read_bytes()
    assert len(raw) == clip['bytes']
    assert hashlib.sha256(raw).hexdigest() == clip['sha256']
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-f', 's16le', '-ar', '48000', '-ac', '1', '-'])


tracks = {}
for lang in ['hi', 'gu']:
    fresh = next(r for r in records if r['language'] == lang)
    decode(fresh)
    source = {**previous[lang]['clips'], 'accumulate': fresh}
    tracks[lang] = {'clips': source, 'variants': {}}
    for variant in previous[lang]['variants']:
        # With no previously retained benefit there is no interest to narrate.
        accumulate = fresh if 'interest' in variant else source['credit']
        clips = [('accumulate', accumulate)]
        if 'withdraw' in variant:
            clips.append(('withdraw', source['withdraw']))
        clips.append(('hold', source['hold']))
        parts, cues, offset = [], [], 0
        for key, clip in clips:
            pcm = decode(clip)
            speech = len(pcm) / 96000
            hold = {'accumulate': 1.1, 'withdraw': 1, 'hold': .8}[key]
            silence = bytes(round(hold * 48000) * 2)
            duration = (len(pcm) + len(silence)) / 96000
            cues.append({'key': key, 'start': offset, 'duration': duration,
                         'speechDuration': speech})
            parts.extend([pcm, silence])
            offset += duration
        joined = b''.join(parts)
        padding = (-(len(joined) // 2)) % 1152
        joined += bytes(padding * 2)
        offset += padding / 48000
        cues[-1]['duration'] += padding / 48000
        filename = 'flow-v9-' + lang + '-reserve-' + variant + '.mp3'
        path = AUDIO / filename
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '48000',
                        '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '160k',
                        '-write_xing', '1', str(path)], input=joined, check=True)
        raw = path.read_bytes()
        identity = {'filename': filename, 'bytes': len(raw),
                    'sha256': hashlib.sha256(raw).hexdigest()}
        assert len(decode(identity)) == len(joined), filename
        tracks[lang]['variants'][variant] = {
            **identity, 'path': 'audio/' + filename, 'duration': offset,
            'decodedDuration': offset, 'cues': cues}
        print(filename, round(offset, 3), 'seconds; full sample-count verification passed')

(AUDIO / 'flow-v9.mjs').write_text(
    '// Final 1.2x speech; playback rate stays 1. Cues are measured PCM joins.\n'
    'export const pacedAudio = ' + json.dumps(tracks, indent=2, ensure_ascii=False) + ';\n')
