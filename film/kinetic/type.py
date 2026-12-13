from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
for src,name,w in [('inter-latin-opsz-normal','Display',780),('inter-latin-opsz-normal','Body',570),('geist-mono-latin-wght-normal','Mono',590),('newsreader-latin-opsz-italic','Italic',550)]:
 f=TTFont('../../studio/assets/'+src+'.woff2')
 axes={a.axisTag:a.maxValue for a in f['fvar'].axes};axes['wght']=w
 print(axes)
 f=instantiateVariableFont(f,axes)
 f.flavor=None
 f.save('work/'+name+'.ttf')
