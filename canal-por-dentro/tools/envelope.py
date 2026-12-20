import subprocess, json, array, math, sys
fps = 30; sr = 16000
raw = subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar",str(sr),"-f","s16le","-"],capture_output=True).stdout
a = array.array('h', raw); n = sr//fps
env = []
for i in range(0, len(a), n):
    c = a[i:i+n]
    env.append(math.sqrt(sum(x*x for x in c)/max(1,len(c))) if c else 0)
peak = sorted(env)[int(len(env)*0.97)]
env = [round(min(1, v/peak), 3) for v in env]
json.dump(env, open(sys.argv[2],"w"))
print(len(env), "frames")
