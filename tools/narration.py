"""Reassemble the supplied 36 speech takes, retaining their original timing and pitch."""
from pathlib import Path
import av, wave, re, sys, json, hashlib
from fractions import Fraction
import numpy as np

base = Path(__file__).resolve().parents[1]
out = base/'交付'/'配音成片'
sr=48000
length=240*sr
def times(s):
    h,m,t,ms=map(int,re.split('[:,]',s))
    return ((h*60+m)*60+t)*sr+ms*48
def read(f):
    with wave.open(str(f)) as z:
        assert (z.getframerate(),z.getsampwidth(),z.getnchannels())==(sr,2,1)
        return np.frombuffer(z.readframes(z.getnframes()),'<i2')
def peaks(p):
    # Every 40 ms, require a sustained 1 kHz pure sinusoid, not just a sibilant.
    v=p[:len(p)//1920*1920].reshape(-1,1920).astype(float)
    f=np.abs(np.fft.rfft(v,axis=1))**2
    return np.where((f[:,40]>.94*np.sum(f,axis=1)) & (np.max(abs(v),axis=1)>.03))[0]
def assemble():
    srt=(out.parent/'字里世界.srt').read_text(encoding='utf-8-sig')
    cues=[(times(a),times(b)) for a,b in re.findall(r'([\d:,]+) --> ([\d:,]+)',srt)]
    assert len(cues)==36
    canvas=np.zeros(length,'<i2')
    checks=[]
    for i,(start,end) in enumerate(cues):
        data=read(out/'字里世界_sentences'/f'{i+1:03}.wav')
        # Validate the entire common leader sample-for-sample before removing it.
        h=data[:72000]
        if not i:
            common=h.copy()
            blocks=h.reshape(15,4800)/32768.
            tone=np.where(np.max(abs(blocks),axis=1)>.01)[0]
            assert tone.tolist()==[0,2,3,4,8,10] and len(peaks(h/32768.))>=10
            assert not np.any(h[52800:])
        assert np.array_equal(common,h),f'take {i+1} has a different leader'
        y=data[len(h):].copy()
        # Preserve consonants and release. Fade only the last 2 ms to prevent clicks.
        y[-96:]=np.round(y[-96:]*np.linspace(1.,0.,96)).astype('<i2')
        stop=start+len(y)
        gap=(cues[i+1][0] if i<35 else length)-stop
        assert gap>=sr//10 and not np.any(canvas[start:stop])
        canvas[start:stop]=y
        checks.append({'段':i+1,'字幕起点':start/sr,'录音终点':round(stop/sr,4),'字幕终点':end/sr,'下句前留白':round(gap/sr,4)})
    print('min gap',min(x['下句前留白'] for x in checks),'peak',max(abs(canvas))/32768,'tone windows',peaks(canvas/32768.))
    assert not len(peaks(canvas/32768.))
    with wave.open(str(out/'字里世界-净旁白-48k.wav'),'wb') as w:
        w.setparams((1,2,sr,0,'NONE','raw'));w.writeframes(canvas.tobytes())
    (out/'原速对齐记录.json').write_text(json.dumps(checks,ensure_ascii=False,indent=1),encoding='utf8')
    return canvas
def packets(stream,pcm):
    for a in range(0,len(pcm),1024):
        arr=pcm[a:a+1024].astype('float32')[None,:]/32768
        frame=av.AudioFrame.from_ndarray(arr,format='fltp',layout='mono')
        frame.pts=a;frame.sample_rate=sr;frame.time_base=Fraction(1,sr)
        yield from stream.encode(frame)
    yield from stream.encode(None)
def encode(pcm,video=None,dest=None):
    aud=base/'public'/'voice'/'guide.m4a'
    aud.parent.mkdir(exist_ok=True,parents=True)
    if video is None:
        with av.open(str(aud),'w',options={'movflags':'+faststart'}) as o:
            s=o.add_stream('aac',rate=sr);s.layout='mono';s.bit_rate=192000
            for p in packets(s,pcm):o.mux(p)
        return
    with av.open(str(video)) as v,av.open(str(aud)) as m,av.open(str(dest),'w',options={'movflags':'+faststart'}) as o:
        sv=v.streams.video[0];sa=m.streams.audio[0]
        assert sv.frames==7200 and sv.duration*sv.time_base==240
        vs=o.add_stream_from_template(sv);a=o.add_stream_from_template(sa)
        ap=(p for p in m.demux(sa) if p.dts is not None)
        q=next(ap,None)
        for p in v.demux(sv):
            if p.dts is None: continue
            while q is not None and q.dts*q.time_base<=p.dts*p.time_base:
                q.stream=a;o.mux(q);q=next(ap,None)
            p.stream=vs;o.mux(p)
        while q is not None:
            q.stream=a;o.mux(q);q=next(ap,None)
    with av.open(str(dest)) as chk:
        vs=chk.streams.video[0];a=chk.streams.audio[0]
        rec=np.concatenate([f.to_ndarray()[0] for f in chk.decode(audio=0)])[:length]
        assert vs.frames==7200 and vs.duration*vs.time_base==240 and a.duration*a.time_base==240 and a.rate==sr
        assert len(rec)==length and not len(peaks(rec)) and np.max(abs(rec))<1
        fit=np.dot(rec,pcm.astype('float32'))/(np.linalg.norm(rec)*np.linalg.norm(pcm.astype('float32')))
        assert fit>.995
        print(dest.name,'video',vs.frames,'audio',a.codec.name,a.rate,a.bit_rate,'peak',np.max(abs(rec)),'correlation',fit,flush=True)
if __name__=='__main__':
    samples=assemble()
    encode(samples)
    if len(sys.argv)>1: encode(samples,Path(sys.argv[1]),Path(sys.argv[2]))
    else: encode(samples,out.parent/'字里世界-无声主片.mp4',out/'字里世界-配音主片.mp4')
