"""Export story and/or shorts using isolated frame caches that expire after encoding."""
import os,sys,subprocess,tempfile
from pathlib import Path
R=Path(__file__).resolve().parents[1]
os.chdir(R)
D=R/'交付'/'精修版'
D.mkdir(exist_ok=True,parents=True)
(R/'output').mkdir(exist_ok=True)
for mode in (['short'] if 'short' in sys.argv else ['film'] if 'film' in sys.argv else ['film','short']):
    with tempfile.TemporaryDirectory(prefix='type-atlas-',dir=R/'output') as frames:
        env={**os.environ,'ATLAS_FRAMES':frames,'PYTHONIOENCODING':'utf-8'}
        # These are only generated frames in a new temporary directory.
        with subprocess.Popen([sys.executable,'tools/render.py',mode],env=env) as renderer:
            try:
                if renderer.poll() is not None:raise RuntimeError('renderer exited early')
                with subprocess.Popen([sys.executable,'tools/silent.py',mode],env=env) as encoder:
                    rc=renderer.wait()
                    if rc:encoder.terminate();raise RuntimeError('frame build failed')
                    if encoder.wait():raise RuntimeError('encode failed')
            finally:
                if renderer.poll() is None:renderer.terminate()
    if mode=='film':
        import narration
        if not (R/'public'/'voice'/'guide.m4a').exists():narration.encode(narration.assemble())
        import av,numpy as np
        with av.open(str(R/'public'/'voice'/'guide.m4a')) as a:
            track=np.concatenate([x.to_ndarray()[0] for x in a.decode(audio=0)])[:narration.length]
        narration.encode(np.round(track*32767).astype('<i2'),D/'字里世界-无声主片.mp4',D/'字里世界-中文配音主片.mp4')
