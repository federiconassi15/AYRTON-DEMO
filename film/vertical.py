from titles import getfont,ImageDraw,INK,RED,GREY
def titles(im,f):
 t=f['time'];m=f['signals'];s=im.width/1080
 from titles import ease
 a=(1-ease((t-1.15)/.52)) if t<4 else (1-ease((t-10.51)/.5)+ease((t-14.9)/.45)) if 8.5<=t<16.5 else ease((t-28.94)/.42) if t>=29 else 1
 if not a:return im
 layer=im.copy() if a<1 else im
 draw=ImageDraw.Draw(layer)
 def text(y,title,size,col=INK,bold=True):
  draw.text((540*s,y*s),title,font=getfont(round(size*s),bold),fill=col,anchor='mm')
 if t<4:
  text(187,'F E D .    /    A I   E X P E R I M E N T S    0 0 2',25,RED)
  text(318,'McLaren MP4/4',94)
  text(1602,'1988    /    Honda RA168E',41,GREY,False)
 elif 8.5<=t<16.5:
  text(214,'01     /     EXTRACTION',30,RED)
  if t>14.86:text(1526,'Honda RA168E',81);text(1620,'1.5 litres    /    Twin turbo    /    V6',36,GREY,False)
 elif 16.5<=t<19:
  text(218,'02     /     ASSEMBLY',30,RED)
  text(1600,'Six cylinders.',73)
 elif 19<=t<24:
  text(173,'03     /     DRIVETRAIN',30,RED)
  text(307,f"{m['rpm']:,.0f}",123)
  text(408,'RPM',31,GREY)
  text(1476,str(round(m['speed']))+' km/h     /     G'+str(m['gear']),65)
  text(1595,'Simulated data    /    Motion at 1:200',31,GREY,False)
 elif t>=29:
  text(862,'FED.',189)
  text(1044,'ENGINEERING THE LEGEND',43)
  text(1130,'AI EXPERIMENTS    /    002',31,RED)
 if a<1:
  from PIL import Image
  return Image.blend(im,layer,a)
 return im
