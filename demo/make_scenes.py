#!/usr/bin/env python3
"""Illustrative mock scenes for BridgeWords demo video (1280x720) + screenshots (1280x800).

Honest label: these are PIL-drawn mocks of the CURRENT UI (labels copied from
index.html / app.js), NOT browser captures. A headless browser was not usable
in the build sandbox (managed Chrome requires its WebGL domain policy;
Playwright Chromium download was denied by background egress restrictions).
Each image carries a small footer saying so. Replace with real captures of
https://bridgewords.amplify.app when a browser is available, same order.
"""
from PIL import Image, ImageDraw, ImageFont
import os

HERE = os.path.dirname(os.path.abspath(__file__))
BLUE=(11,95,165); DARK=(16,34,46); BG=(232,240,247); RED=(179,38,30)
ORANGE_BG=(253,238,228); BROWN=(122,31,10); WHITE=(255,255,255)
GREY=(90,105,120); LINE=(170,195,215); GREEN=(18,110,60); GREEN_BG=(226,244,232)
AMBER_BG=(255,243,205); AMBER=(122,90,10)
NOTO="/usr/share/fonts/truetype/noto/NotoSans%s.ttf"
CJK="/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc"
AR="/usr/share/fonts/truetype/noto/NotoSansArabic-%s.ttf"
def font(sz,bold=False,cjk=False,ar=False):
    if ar: return ImageFont.truetype(AR%("Bold" if bold else "Regular"),sz)
    if cjk: return ImageFont.truetype(CJK%("Bold" if bold else "Regular"),sz)
    return ImageFont.truetype(NOTO%("-Bold" if bold else "-Regular"),sz)
def has_ar(t): return any('\u0600'<=c<='\u06ff' for c in t)
def has_cjk(t): return any('\u4e00'<=c<='\u9fff' for c in t)
def text(d,xy,t,sz=24,bold=False,fill=DARK,anchor=None):
    d.text(xy,t,font=font(sz,bold,has_cjk(t),has_ar(t)),fill=fill,anchor=anchor)
def tw(d,t,sz=24,bold=False): return d.textlength(t,font=font(sz,bold,has_cjk(t),has_ar(t)))
def box(d,xy,fill=WHITE,outline=BLUE,width=3,r=18):
    d.rounded_rectangle(xy,r,fill=fill,outline=outline,width=width)
def chip(d,x,y,t,fill=WHITE,fg=DARK,outline=LINE,sz=23,pad=18,h=54,bold=True):
    w=tw(d,t,sz,bold)+pad*2
    d.rounded_rectangle([x,y,x+w,y+h],14,fill=fill,outline=outline,width=2)
    text(d,(x+pad,y+(h-sz)/2-2),t,sz,bold,fg)
    return x+w+14
def base(subtitle,staff=False,H=720):
    img=Image.new("RGB",(1280,H),BG); d=ImageDraw.Draw(img)
    d.rectangle([0,0,1280,92],fill=BLUE)
    d.rounded_rectangle([28,18,84,74],12,fill=WHITE)
    text(d,(42,28),"B",36,True,BLUE)
    text(d,(100,12),"BridgeWords",34,True,WHITE)
    text(d,(102,54),subtitle,19,False,(190,215,238))
    # offline badge + view toggle
    chip(d,690,24,"Works with no internet",fill=WHITE,fg=GREEN,outline=WHITE,sz=18,h=44,pad=14)
    x=chip(d,955,24,"For me",fill=(WHITE if not staff else BLUE),fg=(BLUE if not staff else WHITE),outline=WHITE,sz=19,h=44,pad=16)
    chip(d,x-4,24,"For staff",fill=(WHITE if staff else BLUE),fg=(BLUE if staff else WHITE),outline=WHITE,sz=19,h=44,pad=16)
    text(d,(1240,H-26),"Illustrative mock of current UI — not a browser capture",14,False,GREY,anchor="ra")
    return img,d
def save(img,name): img.save(os.path.join(HERE,name)); print(name,img.size)

def scene1(H=720):
    img,d=base("Nothing leaves this phone.",H=H)
    d.rounded_rectangle([40,112,1240,176],16,fill=RED)
    text(d,(70,128),"Emergency? Tap here first",36,True,WHITE)
    box(d,[40,192,1240,330])
    text(d,(70,208),"You can do this.",34,True,DARK)
    text(d,(420,216),"Free. No sign-up. Nothing is sent.",26,True,GREEN)
    x=70
    for i,s in enumerate(["1  Tap your language","2  Tap a picture","3  Show the phone"]):
        x=chip(d,x,262,s,sz=25,h=56,outline=BLUE)
    chip(d,980,262,"Big words + big buttons",fill=BLUE,fg=WHITE,outline=BLUE,sz=21,h=56,pad=14)
    text(d,(40,348),"Languages — tap yours",28,True,DARK)
    langs=[("English","Hello"),("中文（简体）","你好"),("Español","Hola"),
           ("العربية","مرحبًا"),("Français","Bonjour"),("Tiếng Việt","Xin chào")]
    for i,(name,greet) in enumerate(langs):
        x=40+(i%3)*410; y=392+(i//3)*96
        sel=(name=="Tiếng Việt")
        box(d,[x,y,x+380,y+86],fill=(GREEN_BG if sel else WHITE),outline=(GREEN if sel else LINE),width=(4 if sel else 2),r=16)
        text(d,(x+24,y+10),name,30,True,DARK)
        text(d,(x+24,y+46),greet,22,False,GREY)
    text(d,(40,584),"How do you feel?  (8 common first, rest folded)",24,True,DARK)
    x=40
    for t in ["chest pain","a fever","a headache","stomach pain","difficulty breathing","bleeding","an injury","dizzy"]:
        x=chip(d,x,620,t,sz=20,h=46,pad=13)
    if H>720:
        text(d,(40,700),"More feelings  +",22,True,BLUE)
    return img

def scene2(H=720):
    img,d=base("Tap how you feel — show the card",H=H)
    text(d,(40,112),"My card",34,True,DARK)
    box(d,[40,160,1240,470],width=4)
    text(d,(75,182),"For staff  (English)",21,True,BLUE)
    text(d,(75,214),"I have chest pain.",56,True,DARK)
    text(d,(75,292),"Pain 7/10. Started a few hours ago.",30,False,DARK)
    text(d,(75,338),"I need a doctor and a person to translate.",30,False,DARK)
    d.line([75,392,1205,392],fill=LINE,width=2)
    text(d,(75,404),"Tôi bị đau ngực. Đau 7/10.",26,False,GREY)
    text(d,(760,404),"(your language below — check it)",22,False,GREY)
    x=40
    x=chip(d,x,496,"Show to staff (big words)",fill=BLUE,fg=WHITE,outline=BLUE,sz=25,h=62)
    x=chip(d,x,496,"Speak aloud for staff",sz=25,h=62)
    x=chip(d,x,496,"Give phone to staff",fill=GREEN,fg=WHITE,outline=GREEN,sz=25,h=62)
    box(d,[40,582,1240,668],fill=GREEN_BG,outline=GREEN,width=2)
    text(d,(70,598),"Handed over, the phone locks to this card + big answer buttons.",26,True,DARK)
    text(d,(70,632),"Staff cannot wander into settings. Only a long press exits.",24,False,GREY)
    if H>720:
        text(d,(40,700),"Undo        Speak        Show card",22,True,BLUE)
    return img

def scene3(H=720):
    img,d=base("For staff — quick look, then tap a question",staff=True,H=H)
    box(d,[40,112,620,392],width=3)
    text(d,(70,128),"For staff — quick look",30,True,DARK)
    rows=[("Main problem","chest pain"),("Pain","7/10"),("Started","a few hours ago"),
          ("Allergies","none known — patient said none"),
          ("Medicines","insulin")]
    y=178
    for k,v in rows:
        text(d,(70,y),k+":",22,True,BLUE)
        text(d,(70+tw(d,k+": ",22,True),y),v,22,False,DARK); y+=42
    box(d,[650,112,1240,392],fill=AMBER_BG,outline=AMBER,width=2)
    text(d,(680,128),"31 questions, grouped",30,True,DARK)
    y=176
    for g in ["First questions","Health history","Safety checks","Papers and next steps"]:
        text(d,(680,y),"•  "+g,25,False,DARK); y+=44
    text(d,(680,y+6),"Most used + search, in either language.",22,False,GREY)
    box(d,[40,412,1240,520],width=3)
    text(d,(70,428),"Bạn có uống thuốc làm loãng máu không?",34,True,DARK)
    text(d,(70,476),"Do you take blood-thinning medicine?",24,False,GREY)
    text(d,(40,536),"Patient taps the answer",26,True,DARK)
    x=40
    for t in ["Yes","No","I don't know","I don't understand","Please write it down"]:
        if x+tw(d,t,24,True)+36>1240: break
        x=chip(d,x,574,t,sz=24,h=58)
    text(d,(40,648),"Asked and answered — copy for the notes",23,True,GREEN)
    if H>720:
        text(d,(40,700),"Next patient — clear all      Shared device mode",22,True,BLUE)
    return img

def scene4(H=720):
    img,d=base("Allergy warning staff cannot miss",H=H)
    text(d,(40,112),"My card — for my child",34,True,DARK)
    box(d,[40,160,1240,520],width=4)
    text(d,(75,182),"For staff  (English)",21,True,BLUE)
    text(d,(75,214),"My child has a fever.",54,True,DARK)
    d.rounded_rectangle([70,300,1210,470],16,fill=ORANGE_BG,outline=(180,60,20),width=3)
    text(d,(100,322),"Allergies: penicillin, peanuts",36,True,BROWN)
    text(d,(100,382),"Medicines: insulin, blood-thinning medicine",32,True,BROWN)
    text(d,(100,430),"(red warning box — card and fullscreen)",22,False,GREY)
    x=40
    for t in ["penicillin","peanuts","latex gloves","insulin","blood-thinning medicine"]:
        if x+tw(d,t,23,True)+36>1240: break
        x=chip(d,x,548,t,fill=ORANGE_BG,fg=BROWN,outline=(180,60,20),sz=23,h=56)
    text(d,(40,628),"One tap, not typing under stress. Cards for me / my child / my parent.",25,False,GREY)
    if H>720:
        text(d,(40,700),"Pain quality + illnesses I have — also one tap",22,True,BLUE)
    return img

def scene5(H=720):
    img,d=base("Help for common needs — the whole visit",H=H)
    text(d,(40,112),"Tap one sentence to show staff",32,True,DARK)
    groups=[("Pharmacy","I need a refill of this medicine."),
            ("Going home","How do I take this at home?"),
            ("Front desk","I have no insurance."),
            ("Hearing, seeing & saying yes or no","I need a person to translate before I say yes.")]
    y=162
    for g,p in groups:
        box(d,[40,y,1240,y+92],outline=LINE,width=2)
        text(d,(70,y+12),g,24,True,BLUE)
        text(d,(70,y+44),p,27,False,DARK)
        y+=106
    text(d,(40,y+4),"78 fixed, reviewed phrases in 13 groups. No machine translation, no triage advice.",25,True,DARK)
    if H>720:
        text(d,(40,700),"Type-and-show + urgent-assessment request instead",22,True,BLUE)
    return img

def scene6(H=720):
    img,d=base("Private, offline, six languages",H=H)
    # poster
    box(d,[40,118,470,560],outline=BLUE,width=3)
    d.rounded_rectangle([205,140,275,210],12,fill=BLUE)
    text(d,(228,152),"B",44,True,WHITE)
    text(d,(255,222),"BridgeWords",36,True,DARK,anchor="ma")
    text(d,(255,272),"Free · No sign-up · Works with no internet",19,True,BLUE,anchor="ma")
    box(d,[70,310,440,372],outline=BLUE,width=3,r=12)
    text(d,(255,326),"bridgewords.amplify.app",24,True,DARK,anchor="ma")
    text(d,(70,392),"English — tap your language,",20,False,DARK)
    text(d,(70,420),"tap pictures, show your phone.",20,False,DARK)
    text(d,(70,452),"中文 · Español · Français · Tiếng Việt",19,False,GREY)
    text(d,(70,478),"العربية",20,False,GREY)
    text(d,(70,524),"Waiting-room poster (A4, printable)",20,True,BLUE)
    # single file + paper card
    box(d,[500,118,1240,320],outline=LINE,width=2)
    text(d,(530,138),"One single file — bridgewords.html",30,True,DARK)
    text(d,(530,186),"Travels by USB / AirDrop. Double-click, works offline.",25,False,DARK)
    text(d,(530,228),"Phone, tablet, or clinic computer. No server.",25,False,DARK)
    text(d,(530,272),"Six languages, including right-to-left Arabic.",25,False,DARK)
    box(d,[500,340,1240,560],fill=ORANGE_BG,outline=(180,60,20),width=2)
    text(d,(530,360),"Small paper card (printable, 86 mm)",28,True,DARK)
    text(d,(530,408),"Call an ambulance, please!   I cannot breathe!",27,True,BROWN)
    text(d,(530,452),"I need a person to translate.",26,False,DARK)
    text(d,(530,500),"Allergies: penicillin",26,True,BROWN)
    d.rounded_rectangle([40,582,1240,672],18,fill=BLUE)
    text(d,(70,600),"bridgewords.amplify.app",40,True,WHITE)
    text(d,(760,612),"AWS Amplify free tier — $0/month",25,True,(190,215,238))
    return img

if __name__=="__main__":
    for i,fn in enumerate([scene1,scene2,scene3,scene4,scene5,scene6],1):
        save(fn(720),f"scene-{i}.png")
    save(scene1(800),"screenshot-1-builder.png")
    save(scene2(800),"screenshot-2-card.png")
    save(scene3(800),"screenshot-3-staff-fullscreen.png")
