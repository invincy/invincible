"""Mix original, quiet synthesized effects with the already final-speed Aoede VO.

Run from the repository root with Python, Node and FFmpeg on PATH.
No voice generation, speech edits, speed change or external sound library.
"""
import array
import json
import math
from pathlib import Path
import subprocess
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'lic/jeevan-utsav/audio'
config = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {FLEXI_TIMING} from './lic/jeevan-utsav/flexi-timing.mjs';"
    "import {YEAR_RISE_FRACTION} from './lic/jeevan-utsav/flexi-growth.mjs';"
    "console.log(JSON.stringify({timing:FLEXI_TIMING,rise:YEAR_RISE_FRACTION}));"
], cwd=ROOT))
RATE = 24000

def add_tone(samples, start, duration, low, high, gain, bell=False):
    phase = 0.0
    for n in range(round(duration * RATE)):
        at = round(start * RATE) + n
        if at >= len(samples):
            break
        p = n / max(1, duration * RATE - 1)
        phase += 2 * math.pi * (low + (high-low) * p) / RATE
        # Attack/release prevents clicks; the harmonic is deliberately subdued.
        envelope = math.sin(math.pi * p) ** 2
        if bell:
            envelope = min(1, n / (RATE*.008)) * math.exp(-p*6) * (1-p)
        samples[at] += gain * envelope * (math.sin(phase) + .18*math.sin(phase*2))

for lang, timing in config['timing'].items():
    samples = [0.0] * round(timing['duration'] * RATE)
    events = []
    for i, cue in enumerate(timing['goals']):
        start, end = cue['growStart'], cue['growEnd']
        add_tone(samples, start, end-start, 165, 360, .014)
        # Default narrated journey: three initial credits, then two four-year gaps.
        years = 3 if i == 0 else 4
        for year in range(years):
            at = start + (end-start) * (year + config['rise']) / years
            add_tone(samples, at, .19, 620+year*70, 620+year*70, .038, True)
            events.append({'chapter': i, 'kind':'annual-credit', 'seconds':at})
        add_tone(samples, cue['drawStart'], cue['drawEnd']-cue['drawStart'], 440, 170, .022)
        add_tone(samples, cue['drawEnd'], .22, 740, 740, .025, True)
        events.append({'chapter':i, 'kind':'withdrawal', 'seconds':cue['drawStart']})
    with tempfile.TemporaryDirectory(prefix='life-reserve-sfx-') as temp:
        fx = Path(temp) / 'effects.wav'
        pcm = array.array('h', (round(max(-1,min(1,x))*32767) for x in samples))
        with wave.open(str(fx),'wb') as out:
            out.setparams((1,2,RATE,0,'NONE','not compressed'))
            out.writeframes(pcm.tobytes())
        target = AUDIO / f'v8-{lang}-experience-flexi.mp3'
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',
            '-i',str(AUDIO / f'v7-{lang}-experience-flexi.mp3'),'-i',str(fx),
            '-filter_complex','[0:a][1:a]amix=inputs=2:duration=first:normalize=0[out]',
            '-map','[out]','-ar',str(RATE),'-c:a','libmp3lame','-b:a','128k',str(target)],check=True)
        print(target.name, json.dumps(events))
