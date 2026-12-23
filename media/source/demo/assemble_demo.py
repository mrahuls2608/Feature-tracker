import json, subprocess, os
J = json.load(open('timeline.json'))
t0, tEnd, idx = J['t0'], J['tEnd'], J['index']
TITLE, END = 5.0, 6.0
CHAP = {'landing': 'Homepage', 'zoom': 'Homepage', 'features': 'Product tour', 'signup': 'Sign up', 'org': 'Organization', 'project': 'Project', 'key': 'API key', 'live': 'Live events', 'inspect': 'Event inspector',
        'dashboard': 'Dashboard', 'events': 'Events', 'funnel': 'Funnel', 'dropoff': 'Insight', 'feature': 'Feature', 'adoption': 'Adoption',
        'rollout': 'Feature flag', 'webhook': 'Webhooks', 'team': 'Team', 'audit': 'Audit log', 'close': 'FeatureTrack'}
# 1. frames → concat list with real durations, starting at t0
lines = []
frames = [f for f in idx if f['t'] <= tEnd]
first = frames[0]
for i, f in enumerate(frames):
    start = t0 if i == 0 else f['t']
    nxt = frames[i + 1]['t'] if i + 1 < len(frames) else tEnd
    d = max(0.001, nxt - start)
    lines.append(f"file 'raw/{f['file']}'\nduration {d:.4f}")
lines.append(f"file 'raw/{frames[-1]['file']}'")
open('body.txt', 'w').write('\n'.join(lines) + '\n')
body = tEnd - t0
# 2. captions (ASS), offset by the title card
def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"
marks = J['marks']
ev = []
for i, m in enumerate(marks):
    a = m['t'] - t0 + TITLE + 0.15
    b = (marks[i + 1]['t'] - t0 + TITLE - 0.1) if i + 1 < len(marks) else body + TITLE - 0.2
    chap = CHAP.get(m['id'], '')
    text = r"{\fs30\c&HE5A76D&\b1}" + f"{i + 1:02d} · {chap.upper()}" + r"\N{\r}" + m['caption']
    ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fad(220,180)}}{text}")
ass = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter,40,&H00FFFFFF,&H00FFFFFF,&H00201812,&H28201812,0,0,0,0,100,100,0,0,3,22,0,2,160,160,56,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(ev) + '\n'
open('captions.ass', 'w').write(ass)
total = TITLE + body + END
print(f"body {body:.1f}s total {total:.1f}s marks {len(marks)} frames {len(frames)}")
json.dump({'body': body, 'total': total, 'title': TITLE, 'end': END}, open('lengths.json', 'w'))
