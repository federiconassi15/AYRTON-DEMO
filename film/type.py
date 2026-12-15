"""Typeset the printable decals and construct small geometric badges."""
from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
from math import cos,sin,pi
w,h=1024,128
atlas=Image.new('RGBA',(w,32*h))
fbase=Path('/usr/share/fonts/truetype/liberation2')
if not fbase.exists():fbase=Path('/usr/share/fonts/truetype/liberation')
def drawtype(s,font='Sans-Bold',col='#0b0c11',space=0,stroke=0,outline=None):
 f=ImageFont.truetype(str(fbase/('Liberation'+font+'.ttf')),170)
 im=Image.new('RGBA',(5000,350));d=ImageDraw.Draw(im);x=45
 for c in s:
  d.text((x,15),c,col,font=f,stroke_width=stroke,stroke_fill=outline or col)
  x+=d.textlength(c,f)+space
 return im.crop(im.getbbox())
def place(i,im):
 width={1:176,2:176,17:176,18:192,21:376,23:288}.get(i,w)
 atlas.paste(im.resize((width-12,h-12),Image.Resampling.LANCZOS),((w-width)//2+6,h*i+6))
def line(i,*a,**kw):place(i,drawtype(*a,**kw))
red='#fc2615'
line(0,'HONDA','Serif-Bold',space=3,stroke=2)
line(1,'12','Sans-Bold','white',-10,4,'#16151a')
line(2,'12','Sans-Bold',red,-11,2)
line(3,'McLaren','Sans-BoldItalic',space=-7,stroke=1)
line(4,'EAGLE','Sans-BoldItalic','#e6e5df',4,4)
for i,col in [(5,'#e6e5df'),(19,'#101118')]:
 im=Image.new('RGBA',(1160,192))
 im.paste(drawtype('GOOD','Sans-BoldItalic',col,0,4).resize((493,147)),(0,20))
 im.paste(drawtype('YEAR','Sans-BoldItalic',col,0,4).resize((493,147)),(660,20))
 d=ImageDraw.Draw(im)
 d.polygon([(530,52),(566,41),(623,26),(668,21),(653,34),(634,39),(649,39),(637,48),(617,56),(627,55),(608,70),(578,78),(606,109),(558,169),(515,179),(506,168),(537,146),(553,114)],col)
 for j in range(4):d.line((540,60+j*10,627-j*8,31+j*11),'#747378',4)
 place(i,im)
line(6,'HONDA','Serif-Bold','white',4)
line(7,'MP4/4','Sans-BoldItalic','white',5)
line(8,'RA168E','Sans-Bold','white',20)
line(9,'SENNA','Sans-Bold','white',9)
line(10,'McLaren','Sans-BoldItalic','white',-5)
line(11,'HONDA','Serif-Bold','#c51c13',6)
line(12,'TURBO','Sans-BoldItalic','white',6)
line(13,'FED.','Sans-Bold','white',-4)
line(14,'1988','Sans-Bold','white',6)
line(15,'12','Sans-BoldItalic','#121212',-13)
line(16,'Shell',space=-8,stroke=3)
# Scalloped fan with fine red ribs.
im=Image.new('RGBA',(400,372));d=ImageDraw.Draw(im)
d.polygon([(8,226),(6,167),(19,110),(56,60),(123,21),(200,4),(277,21),(344,60),(381,110),(394,167),(392,226),(325,305),(319,356),(233,356),(200,367),(167,356),(81,356),(75,305)],'#d41c17')
for j in range(7):
 a=pi*.948+j*pi*1.104/7;b=a+pi*1.104/7
 p=[(200+170*cos(a+.017+t*(b-a-.034)/12),195+165*sin(a+.017+t*(b-a-.034)/12)) for t in range(13)]
 x=200+(j-3)*23
 d.polygon([(x-11,317)]+p+[(x+11,317)],'#ffda26')
d.rectangle((105,304,295,334),'#ffda26')
place(17,im)
im=Image.new('RGBA',(324,270));d=ImageDraw.Draw(im)
d.rounded_rectangle((4,4,319,265),radius=60,outline='#101115',width=12)
d.polygon([(54,30),(82,30),(108,101),(125,113),(199,113),(216,101),(242,30),(270,30),(255,237),(216,237),(207,168),(194,152),(130,152),(117,168),(108,237),(69,237)],'#111217')
place(18,im)
line(20,'POWERED by','Serif-BoldItalic')
line(21,'BOSS','Serif-Bold',space=-6,stroke=2)
line(22,'AYRTON SENNA',space=1)
line(23,'TAG','Sans-BoldItalic','white',0,2)
line(24,'Courtaulds','Sans-Bold',space=-4)
line(25,'NACIONAL','Sans-BoldItalic','white',1,2)
line(26,'Sabelt','Sans-BoldItalic','#ffdd59',0,3)
line(27,'SHOWA','Sans-BoldItalic',space=1)
line(28,'OZ   RACING','Sans-BoldItalic','#dfddd6')
line(29,'P   158     0.0    00','Mono-Bold','#1d2819')
line(30,'M c L A R E N','Sans-Bold','white')
line(31,'HONDA','Serif-Bold',space=4)
atlas.quantize(colors=256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(Path(__file__).resolve().parents[1]/'site'/'livery.png',optimize=True)
