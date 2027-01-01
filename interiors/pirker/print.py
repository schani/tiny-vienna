from placard import placard
placard('board', .46, .50, ['PIRKER','Mariazeller','Lebkuchen','•','Honigwein','Liköre'])
placard('label', .108, .07, ['PIRKER','Mariazeller Lebkuchen'], '#79261c')
placard('met', .049, .072, ['PIRKER','MET','Honigwein'], '#f8db9a', '#482619')
for i,title in enumerate(['Waldhonig','Blütenhonig','Zirbenlikör','Honiglikör','Lebkuchen','Honigwein','Propolis']):
    placard(f'gift{i}',.074,.06,['PIRKER',title],['#f1d29c','#24332e','#983c26'][i%3],['#5e3424','#f4d692','#ffebce'][i%3])
for i,title in enumerate(['ANIS','ZIMT','NELKEN','FENCHEL']):
    placard(f'spice{i}',.232,.057,[title])
placard('chalk',.46,.5,['MARIAZELLER','Lebkuchen','mit Honig','•','PIRKER'],'#292521','#fcf0da')
