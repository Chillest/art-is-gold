# -*- coding: utf8 -*-  puts the poems into the page
import json,os
d=os.path.dirname(os.path.abspath(__file__)); rd=lambda n: open(os.path.join(d,n),encoding='utf8').read()
T=json.loads(rd('texts.json')); open(os.path.join(d,'index.html'),'w',encoding='utf8',newline='\n').write(rd('page.html').replace('/*POEMS*/',json.dumps(T,ensure_ascii=False)))
