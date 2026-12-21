import sys,re
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from parse import blocks
K={'ASLEISDASEMANA':'As leis da semana','OMEUCOMENTÁRIO':'O meu comentário','PARATERÀMÃO':'Para ter à mão','AGENDA':'Agenda','PODEOUNÃOPODE?':'Pode ou não pode?'}
V={'NÃOPODE':'Não pode.','PODE':'Pode.','DEPENDE':'Depende.'}
def conv(pdf):
    out=[]; bl=[b for b in blocks(pdf) if 2<=b[0]<=6]
    items=[]
    for pi,lines in bl:
        h=sum(l[0] for l in lines)/len(lines); x=lines[0][1]; y=lines[0][2]
        t=' '.join(l[3] for l in lines).strip()
        items.append([pi,h,x,y,t])
    res=[]; i=0; stop=False
    while i<len(items):
        pi,h,x,y,t=items[i]; i+=1
        n=re.sub(r'\s+','',t).upper()
        if n=='CONTACTO': break
        if re.match(r'^MCG Semanal · N',t) or t.startswith('mcgadvogado.pt ·') or re.fullmatch(r'\d',t) and x>500: continue
        if pi==2:
            if 170<x<180 and h>16: res.append('L: '+t)
            continue
        if re.fullmatch(r'0\d',t): continue
        if n in V: res.append('V: '+V[n]); continue
        if n in K: res.append('K: '+K[n]); continue
        if n.startswith('TEMAEMDESTAQUE'): res.append('K: Tema em destaque'); continue
        if n.startswith('ACÓRDÃOEMDESTAQUE'): res.append('K: Acórdão em destaque'); continue
        if n.startswith('FONTES:'): res.append('F: '+t); continue
        if h>=28 and x<65: res.append('## '+t); continue
        if res and res[-1].startswith('## Números e datas'):
            cards=[]; j=i-1
            while j<len(items) and re.sub(r'\s+','',items[j][4]).upper() not in ('AGENDA','CONTACTO') and items[j][0]==pi: cards.append(items[j]); j+=1
            for col in (0,1):
                cs=sorted([c for c in cards if (c[2]>=300)==bool(col)],key=lambda c:c[3]); cur=None; rows=[]
                for c in cs:
                    if c[1]>28: cur=[c[4],'','']; rows.append(cur)
                    elif cur is not None:
                        if c[1]>15.5: cur[1]=(cur[1]+' '+c[4]).strip()
                        else: cur[2]=(cur[2]+' '+c[4]).strip()
                for r_ in rows: res.append('T: '+' | '.join(r_))
            i=j; continue
        # linha de tabela: blocos seguintes com o mesmo y
        row=[t]; j=i
        while j<len(items) and items[j][0]==pi and abs(items[j][3]-y)<5 and items[j][2]>x+30:
            row.append(items[j][4]); j+=1
        if len(row)>1: res.append('T: '+' | '.join(row)); i=j; continue
        if re.fullmatch(r'\d',t) and i<len(items): res.append('N: '+items[i][4]); i+=1; continue
        if t==t.upper() and re.search(r'\d',t) and h<15.5 and len(t)>15: res.append('R: '+t); continue
        if h>=17.5 and h<22 and len(t)<110 and not t.endswith('.'): res.append('### '+t); continue
        if 16.2<h<16.8 and len(t)<60 and not t.endswith('.'): res.append('#### '+t); continue
        res.append('P: '+t)
    return res
if __name__=='__main__':
    r=conv(sys.argv[1]); open(sys.argv[2],'w').write('\n'.join(r)+'\n')
    w=int(sys.argv[3]) if len(sys.argv)>3 else 70
    for k,l in enumerate(r): print(k,l[:w])
