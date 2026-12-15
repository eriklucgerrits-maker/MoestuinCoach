# Maakt de testfoto's (niet meegeleverd om het pakket klein te houden): groot (met GPS + cameragegevens), ruis (moeilijk te comprimeren), gedraaid (EXIF-stand 6), klein, transparante PNG, geen-afbeelding.
import os, random, struct
from PIL import Image, ImageDraw, ImageFilter
OUT=os.path.join(os.path.dirname(__file__),'fixtures'); os.makedirs(OUT,exist_ok=True)
random.seed(7)
# groot: 12 MP, verloop + "bladeren" (vloeiend, zoals een echte foto) + EXIF met GPS
im=Image.new('RGB',(4000,3000)); px=im.load(); d=ImageDraw.Draw(im)
for y in range(0,3000,4):
    for x in range(0,4000,4):
        v=int(90+60*(x/4000)+40*(y/3000)); d.rectangle([x,y,x+3,y+3],fill=(v//2,min(255,v+40),v//3))
for _ in range(220):
    x,y=random.randint(0,3800),random.randint(0,2800); r=random.randint(60,220); c=(random.randint(20,90),random.randint(110,200),random.randint(20,90)); d.ellipse([x,y,x+r,y+int(r*0.6)],fill=c)
im=im.filter(ImageFilter.GaussianBlur(2.2))
# fijne sensorruis/textuur zoals bij een echte telefoonfoto (anders is het bestand onrealistisch klein)
im=Image.blend(im,Image.merge('RGB',[Image.effect_noise((4000,3000),40)]*3),0.10)
ex=Image.Exif(); ex[271]='TestCam'; ex[272]='Model X'; ex[274]=1
ex[34853]={1:'N',2:(52.0,42.0,0.0),3:'E',4:(5.0,17.0,0.0)}     # GPS-tag
im.save(os.path.join(OUT,'big.jpg'),quality=94,exif=ex)
# ruis: 6 MP echte ruis (zeer moeilijk te comprimeren)
n=Image.frombytes('RGB',(3000,2000),os.urandom(3000*2000*3)); n.save(os.path.join(OUT,'noise.jpg'),quality=92)
# gedraaid: opgeslagen als 1600x800, EXIF-stand 6 (90° draaien) → hoort als staand beeld (800x1600) getoond te worden
r=Image.new('RGB',(1600,800),(30,120,60)); dr=ImageDraw.Draw(r); dr.rectangle([0,0,400,800],fill=(220,50,50)); ex2=Image.Exif(); ex2[274]=6; r.save(os.path.join(OUT,'rot.jpg'),quality=90,exif=ex2)
# klein: onder de drempel (≤ 60 KB, ≤ 1024 px) → ongewijzigd laten
s=Image.new('RGB',(300,200),(120,160,90)); ImageDraw.Draw(s).ellipse([60,40,240,160],fill=(200,60,60)); s.save(os.path.join(OUT,'small.jpg'),quality=80)
# transparant: rode cirkel op transparante achtergrond (moet wit worden, niet zwart)
a=Image.new('RGBA',(600,600),(0,0,0,0)); ImageDraw.Draw(a).ellipse([150,150,450,450],fill=(220,40,40,255)); a.save(os.path.join(OUT,'alpha.png'))
open(os.path.join(OUT,'notimg.jpg'),'w').write('geen afbeelding')
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT,f)))
