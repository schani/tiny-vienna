import json
L='/home/schani/Work/tiny-vienna/src/geometry/landmarks/'
I={
'donaukanal':dict(title='Donaukanal',kicker='Franz-Josefs-Kai · 1892–1900',about='An arm of the Danube that has run past the old town since the Middle Ages; it was regulated from 1892 to 1900, when Otto Wagner designed the quays and the line of the Stadtbahn, today the U4, beside them. The bridges here were blown up in April 1945 and rebuilt after the war. The lower quay is lined with bars, the ships to Bratislava leave from Schwedenplatz, and the walls are one of the city’s largest places for legal graffiti.',at=[560,-690],reach=800,replaces=['context-2422'],view=dict(x=600,z=-668,zoom=4,azimuth=20,tilt=52)),
'wienfluss':dict(title='Wienfluss',kicker='Stadtpark to Urania · 1895–1906',about='The river Wien was sunk between high walls from 1895 on, together with the Stadtbahn beside it. In the Stadtpark it leaves its vault through a portal with pavilions, stairs and fountains, built by Friedrich Ohmann and Josef Hackhofer from 1903 to 1906; the two also designed the bridges further down. At the Zollamtssteg of 1900 an arched footbridge crosses both the river and the bridge of the U4.',at=[860,-90],reach=560,replaces=[],view=dict(x=662,z=345,zoom=5,azimuth=20,tilt=52)),
}
for k,i in I.items():
    i['cuts']=json.load(open(f'cuts-{k}.json')); t=json.dumps(i,indent=2,ensure_ascii=False)
    c=t.index('"cuts"'); t=t[:c]+'"cuts": '+json.dumps(i['cuts'],separators=(',',':'))+'\n}\n'
    open(L+k+'.json','w').write(t)
