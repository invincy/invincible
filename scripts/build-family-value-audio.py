"""Join the existing final-speed Aoede segments; never synthesize or retime speech."""
from pathlib import Path
import hashlib
import json
import subprocess

root = Path(__file__).resolve().parents[1]
folder = root / 'lic/jeevan-utsav/audio'
rate = 48000
records = json.loads((folder / 'family-value-v2-recordings.json').read_text())['recordings']
clips = {}

def pcm(file):
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(file), '-ar', str(rate), '-ac', '1', '-f', 's16le', '-'])

for clip in records:
    file = folder / Path(clip['path']).name
    data = file.read_bytes()
    assert hashlib.sha256(data).hexdigest() == clip['sha256']
    assert len(data) == clip['bytes']
    clips[(clip['language'], clip['key'])] = pcm(file)

output = {}
for language in ['hi', 'gu']:
    output[language] = {}
    for mode in ['regular', 'flexi']:
        base = clips[(language, 'income')]
        # A measured silent reading gap; the semantic handoff is the PCM join.
        gap = bytes(round(rate * .35) * 2)
        tail = bytes(round(rate * .5) * 2)
        data = base + gap + clips[(language, mode)] + tail
        file = folder / f'value-v2-{language}-{mode}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '160k', str(file)], input=data, check=True)
        decoded = pcm(file)
        # MP3 gapless metadata can round the tail by a few samples.
        assert 0 <= len(decoded) - len(data) <= 20
        encoded = file.read_bytes()
        output[language][mode] = dict(path='audio/' + file.name, bytes=len(encoded), sha256=hashlib.sha256(encoded).hexdigest(), duration=len(decoded) / 2 / rate, paddingSamples=(len(decoded)-len(data))//2, baseDuration=(len(base) + len(gap)) / 2 / rate, finalSpeed=1.2, playbackRate=1, speedApplied=True)

(folder / 'family-value-v2.mjs').write_text('// Measured PCM semantic joins. Aoede 1.2x applied once; playback rate 1.\nexport const protectionAudio = ' + json.dumps(output, indent=2) + ';\n')
print('Verified six source MP3s and four joined Hindi/Gujarati recordings.')
