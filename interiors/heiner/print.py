from placard import placard
for i,name in enumerate(['Sachertorte','Erdbeerbiskuittorte','Dobostorte','Punschkrapfen','Topfentorte','Schwarzwälderkirschtorte','Malakofftorte','Schokoladencremetorte','Linzertorte']):
    placard('tag'+str(i),.123,.048,['L. HEINER',name],'#fff7d8','#652718')
placard('price',.158,.07,['Linzertorte 600 g','im Holzkisterl  € 39,90'],'#fff5d8','#572719')
placard('box',.17,.092,['L. HEINER','K. u. K. Hofzuckerbäcker'],'#f9ddb4','#703025')
placard('gift',.081,.065,['L. HEINER','WIEN'],'#743520','#ffe8aa')
