"""Decode both streams and check every frame timestamp, loudness and fast start."""
import subprocess,sys,json,numpy as np
from pathlib import Path
src=Path(sys.argv[1])
port='--portrait' in sys.argv
width,height,duration=(1080,1920,30) if port else (1920,1080,75)
count=duration*60
def probe(*args):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json',*args,str(src)]))
d=probe('-show_streams','-show_format')
v,a=d['streams']
assert (v['width'],v['height'],v['pix_fmt'],v['codec_name'],v['r_frame_rate'],v['avg_frame_rate'])==(width,height,'yuv420p','h264','60/1','60/1')
assert (a['codec_name'],a['sample_rate'],a['channels'])==('aac','48000',2)
for s in (v,a):assert abs(float(s['duration'])-duration)<.0001 and abs(float(s['start_time']))<.0001
assert int(v['nb_frames'])==count
assert b'moov' in src.open('rb').read(64)
print(f'{width} × {height}, 60 fps, H.264, 4:2:0, fast start, 48 kHz stereo AAC, {duration}.000 s on both streams')
t=probe('-select_streams','v','-show_packets','-show_entries','packet=pts')['packets']
u,w=map(int,v['time_base'].split('/'))
ts=sorted(int(p['pts']) for p in t)
assert len(ts)==count and all(pts*u*60==i*w for i,pts in enumerate(ts))
print(f'All {count:,} presentation timestamps agree with frame number / 60')
p=subprocess.run(['ffmpeg','-hide_banner','-nostats','-xerror','-threads','3','-i',str(src),'-vf','scale=128:72:flags=area,format=gray','-map','0:v','-f','rawvideo','-','-af','loudnorm=I=-15:TP=-1.5:LRA=14:print_format=json','-map','0:a','-f','null','-'],capture_output=True,check=True)
frames=np.frombuffer(p.stdout,dtype=np.uint8).reshape((-1,72,128))
assert len(frames)==count and frames.mean(axis=(1,2)).min()>10
print('Full decode OK. No all-black frame. Minimum and maximum mean luma',frames.mean(axis=(1,2)).min(),frames.mean(axis=(1,2)).max())
stats=json.loads(p.stderr.decode().split('[Parsed_loudnorm')[-1].split(']',1)[1].split('}',1)[0]+'}')
print('Integrated LUFS',stats['input_i'],'True peak dBTP',stats['input_tp'],'Range LU',stats['input_lra'])
assert float(stats['input_tp'])<-.5
