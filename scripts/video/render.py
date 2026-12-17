import sys,subprocess,os
from playwright.sync_api import sync_playwright
chunks=[int(x) for x in sys.argv[1:]]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.dirname(__file__))+'/anim.html');pg.wait_for_timeout(500)
    for c in chunks:
        out=f'ch{c}.tmp.mp4'
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r','30',out],stdin=subprocess.PIPE)
        for f in range(c*225,(c+1)*225):
            pg.evaluate(f'seek({f/30})');ff.stdin.write(pg.screenshot(type='jpeg',quality=90))
        ff.stdin.close();
        if ff.wait()==0: os.rename(out,f'ch{c}.mp4')
        print('done',c,flush=True)
    b.close()
