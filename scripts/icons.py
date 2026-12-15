import math, os, struct, zlib
BG,FELT,G1,G2=(12,13,13),(15,74,53),(236,208,136),(184,144,62)
def box(x,y,cx,cy,w,h,r):
    a,b=abs(x-cx)-w/2+r,abs(y-cy)-h/2+r
    return math.hypot(max(a,0),max(b,0))+min(max(a,b),0)-r
def seg(x,y,ax,ay,bx,by,r):
    dx,dy=bx-ax,by-ay; t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
    return math.hypot(x-ax-t*dx,y-ay-t*dy)-r
def png(name,n,scale=1.0,rx=112):
    raw=bytearray(); k=n/512
    for j in range(n):
        raw.append(0)
        for i in range(n):
            X,Y=(i+.5)/k,(j+.5)/k; x,y=(X-256)/scale+256,(Y-256)/scale+256
            t=Y/512; gold=[a+(b-a)*t for a,b in zip(G1,G2)]
            col=list(BG)
            for d,c in ((box(x,y,256,256,288,368,36),gold),(box(x,y,256,256,268,348,27),FELT),
                (min(abs(math.hypot(x-256,y-212)-62)-20,seg(x,y,316,224,266,352,20)),gold),
                ((abs(x-164)+abs(y-126)*.75-22)*.8,gold),((abs(x-348)+abs(y-386)*.75-22)*.8,gold)):
                a=max(0,min(1,.5-d*k*scale)); col=[p+(q-p)*a for p,q in zip(col,c)]
            alpha=max(0,min(1,.5-box(X,Y,256,256,512,512,rx)*k)) if rx else 1
            raw+=bytes([round(v) for v in col]+[round(alpha*255)])
    chunk=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open('public/'+name,'wb').write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(bytes(raw),9))+chunk(b'IEND',b''))
open('public/favicon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="512"><stop stop-color="#ecd088"/><stop offset="1" stop-color="#b8903e"/></linearGradient><rect width="512" height="512" rx="112" fill="#0c0d0d"/><rect x="112" y="72" width="288" height="368" rx="36" fill="url(#g)"/><rect x="122" y="82" width="268" height="348" rx="27" fill="#0f4a35"/><g fill="none" stroke="url(#g)" stroke-width="40" stroke-linecap="round"><circle cx="256" cy="212" r="62"/><path d="M316 224L266 352"/></g><path fill="url(#g)" d="M164 97l22 29-22 29-22-29zM348 357l22 29-22 29-22-29z"/></svg>')
for a in (('icon-192.png',192),('icon-512.png',512),('maskable-512.png',512,.8,0),('apple-touch-icon.png',180,1,0),('favicon-32.png',32),('favicon-16.png',16)):
    png(*a); print(a[0],os.path.getsize('public/'+a[0]),'bytes')
