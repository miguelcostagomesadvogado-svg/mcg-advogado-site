import sys,re,subprocess,html
def blocks(pdf):
    x=subprocess.run(['pdftotext','-bbox-layout',pdf,'-'],capture_output=True,text=True).stdout
    out=[]
    for pi,pg in enumerate(x.split('<page ')[1:],1):
        for b in re.findall(r'<block [^>]*>(.*?)</block>',pg,flags=re.S):
            lines=[]
            for l in re.findall(r'<line [^>]*>(.*?)</line>',b,flags=re.S):
                ws=re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',l)
                if not ws: continue
                h=sorted(float(w[3])-float(w[1]) for w in ws)[len(ws)//2]
                toks=[html.unescape(w[4]) for w in ws]
                if sum(len(t)==1 for t in toks)>len(toks)*0.6 and len(toks)>3:
                    s='';prev=None
                    for w in ws:
                        gap=float(w[0])-prev if prev is not None else 0
                        s+=(' ' if gap>h*0.45 else '')+html.unescape(w[4]); prev=float(w[2])
                    txt=s
                else: txt=' '.join(toks)
                lines.append((h,float(ws[0][0]),float(ws[0][1]),txt))
            if lines: out.append((pi,lines))
    return out
if __name__=='__main__':
    for pi,lines in blocks(sys.argv[1]):
        h=sum(l[0] for l in lines)/len(lines)
        t=' '.join(l[3] for l in lines)
        print(pi,round(h,1),int(lines[0][1]),'|',t[:int(sys.argv[2]) if len(sys.argv)>2 else 100])
