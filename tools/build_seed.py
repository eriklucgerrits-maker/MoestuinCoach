#!/usr/bin/env python3
"""Bouwt de seed-data (50 gewassen, NL/EN, met kennisbank) en schrijft:
   js/seed.js · appwrite/seed/crops.json · appwrite/seed/crops.csv
Bronnen: Nederlandse Moestuin Seed-Database, Makkelijke Moestuin Teeltgids/Kennisbank, IVN Zaaikalender/Verpotten/Tuinplan.
Waarden zijn richtlijnen voor het Nederlandse zeeklimaat (IJsheiligen half mei)."""
import json, csv, os, copy, sys
sys.path.insert(0, os.path.dirname(__file__))
from seed_extra import X, PROB, FAM, VD

ROOT = os.path.join(os.path.dirname(__file__), "..")
S = {}
R = lambda a, b: list(range(a, b + 1))

def sp(key, group, emoji, tags, si, so, tr, hv, depth, germ, temp, light, prick, tdays, hdays, water, feed,
       prune, support, hardy, spacing, sun, soil, good, bad, tip_nl, tip_en, harv_nl, harv_en, thin=False):
    S[key] = dict(species=key, group=group, emoji=emoji, tags=tags, sow_indoor=si, sow_outdoor=so, transplant=tr,
                  harvest=hv, sow_depth=depth, germ_days=germ, germ_temp=temp, light=light, prick_days=prick,
                  transplant_days=tdays, harvest_days=hdays, water_days=water, feed_days=feed, prune=prune,
                  support=support, hardiness=hardy, spacing=spacing, sun=sun, soil=soil, good=good, bad=bad,
                  thin=thin, tip={"nl": tip_nl, "en": tip_en}, harvest_tip={"nl": harv_nl, "en": harv_en})

sp("tomaat","vruchtgewas","🍅",["tomaat","nachtschade"],[3,4],[],[5,6],[7,8,9,10],0.5,7,"20-25","any",14,56,85,2,14,True,True,"tender","50 x 60","full","rich",
   ["basilicum","afrikaantje","wortel","ui","peterselie"],["aardappel","venkel","kool"],
   "Dief wekelijks de zijscheuten uit en bind de plant op. Geef water aan de voet, niet op het blad (voorkomt Phytophthora).",
   "Remove side shoots weekly and tie the plant up. Water at the base, never on the leaves (prevents blight).",
   "Pluk als de vrucht volledig gekleurd is en iets meegeeft; draai hem met het kelkje los.","Pick when fully coloured and slightly soft; twist off with the calyx.")
sp("komkommer","vruchtgewas","🥒",["komkommer","pompoenachtige"],[4,5],[5,6],[5,6],[7,8,9],1,5,"22-26","any",14,28,65,2,10,True,True,"tender","40 x 80","full","rich",
   ["dille","sla","boon","kool"],["aardappel","ui","bieslook"],
   "Laat de plant langs gaas of touw omhoog klimmen: rechtere vruchten en minder schimmel. Zeer wind- en vorstgevoelig.",
   "Let the plant climb a net or string: straighter fruits and less mildew. Very sensitive to wind and frost.",
   "Oogst regelmatig, jong en stevig; doorlopend plukken houdt de plant productief.","Harvest often while young and firm; continuous picking keeps the plant productive.")
sp("paprika","vruchtgewas","🫑",["paprika","nachtschade"],[2,3],[],[5,6],[7,8,9,10],0.5,12,"24-28","any",21,70,100,3,14,False,True,"tender","45 x 50","full","rich",
   ["basilicum","wortel","ui","tomaat"],["venkel","boon"],
   "Knijp de eerste bloem (koningsbloem) weg in de eerste vertakking: veel hogere opbrengst. Warmteminnend, liefst kas of zonnige muur.",
   "Pinch out the first (crown) flower at the first fork for a much higher yield. Loves warmth: greenhouse or sunny wall.",
   "Oogst groen of laat uitkleuren voor een zoetere smaak; snij met schaar, niet trekken.","Harvest green or let it colour up for a sweeter taste; cut with scissors, do not pull.")
sp("courgette","vruchtgewas","🥒",["courgette","pompoenachtige"],[4],[5],[5,6],[7,8,9,10],2,6,"20-24","any",14,28,55,2,14,False,False,"tender","90 x 90","full","rich",
   ["oost-indische-kers","mais","boon","ui"],["aardappel","komkommer"],
   "Heeft veel ruimte en voeding nodig (compost). Water aan de wortel, nooit over de bloemen.","Needs lots of space and food (compost). Water at the root, never over the flowers.",
   "Oogst jong (15-20 cm): beste smaak en de plant blijft nieuwe vruchten zetten.","Harvest young (15-20 cm): best taste, and the plant keeps setting new fruit.")
sp("aubergine","vruchtgewas","🍆",["aubergine","nachtschade"],[2,3],[],[5,6],[7,8,9,10],0.5,10,"24-28","any",21,70,120,2,14,False,True,"tender","50 x 60","full","rich",
   ["boon","basilicum","tijm"],["venkel","aardappel"],
   "Zeer warmteminnend: liefst in de kas of tegen een zonnige muur. Beperk tot 4-5 vruchten per plant voor grotere aubergines.",
   "Needs plenty of warmth: greenhouse or sunny wall. Limit to 4-5 fruits per plant for bigger aubergines.",
   "Oogst als de schil glanzend is en iets meegeeft; snij met een stukje steel.","Harvest when the skin is glossy and gives slightly; cut with a bit of stem.")
sp("meloen","vruchtgewas","🍈",["meloen","pompoenachtige"],[4],[],[5,6],[8,9],2,6,"24-28","any",14,35,105,2,10,True,True,"tender","60 x 100","full","rich",
   ["mais","radijs","oost-indische-kers"],["aardappel","komkommer"],
   "Meloen heeft in Nederland een kas of zeer warme, beschutte plek nodig. Leid de ranken omhoog en beperk tot 3-4 vruchten.",
   "In the Netherlands melons need a greenhouse or a very warm sheltered spot. Train vines upward and limit to 3-4 fruits.",
   "Rijp als de steel rond de vrucht begint te scheuren en de geur zoet is.","Ripe when the stem starts to crack around the fruit and it smells sweet.")
sp("pompoen","vruchtgewas","🎃",["pompoen","pompoenachtige"],[4],[5],[5,6],[9,10],2,7,"20-25","any",14,28,100,3,14,False,False,"tender","100 x 150","full","rich",
   ["mais","boon","oost-indische-kers"],["aardappel"],
   "Zeer voedselrijke grond (composthoop-favoriet). Rankt sterk: geef ruimte of laat hem omhoog groeien.","Very rich soil (compost heap favourite). Sprawls strongly: give space or train it upward.",
   "Oogst pas als het steeltje kurkachtig en verhout is; dan zijn ze maandenlang houdbaar.","Harvest only when the stem is corky and woody; then they keep for months.")
sp("sla","bladgewas","🥬",["sla","composiet"],[2,3],R(3,8),R(3,9),R(5,11),0.5,7,"10-18","light",14,28,50,2,0,False,False,"semi","25 x 25","partial","standard",
   ["radijs","wortel","aardbei","ui","komkommer"],["peterselie","selderij"],
   "Zaai in de zomer met lichte middagschaduw; boven 25 °C kiemt sla slecht. Slakken houden van jonge plantjes: voorzaaien helpt.",
   "In summer sow with light afternoon shade; above 25 °C lettuce germinates poorly. Slugs love seedlings: pre-sowing helps.",
   "Pluk buitenste bladeren of snijd de krop af; oogst direct als de plant bij hitte gaat doorschieten.","Pick outer leaves or cut the head; harvest at once if it starts bolting in the heat.")
sp("radijs","wortelgewas","🌱",["radijs","kruisbloemige"],[],R(3,9),[],R(4,10),1,5,"10-20","any",0,0,28,2,0,False,False,"semi","5 x 10","partial","light",
   ["sla","wortel","spinazie","erwt","tomaat"],["komkommer","kool"],
   "Ideale tussenteelt om lege plekjes tussen langzame groeiers op te vullen. Regelmatig water voorkomt voze, scherpe radijsjes.",
   "Ideal catch crop to fill gaps between slow growers. Regular water prevents woody, hot radishes.",
   "Oogst op tijd (ca. 4 weken): te lang laten staan maakt ze voos.","Harvest on time (about 4 weeks): left too long they go woody.", thin=True)
sp("rucola","bladgewas","🌿",["rucola","kruisbloemige"],[],R(3,9),[],R(4,10),1,7,"8-20","any",0,0,35,2,0,False,False,"semi","8 x 10","partial","standard",
   ["sla","radijs","biet"],[],
   "Snelle, pittige bladgroente. Schiet door bij hitte: zaai in voor- en najaar of geef schaduw.","Fast, peppery leaf crop. Bolts in heat: sow in spring and autumn or give shade.",
   "Knip de blaadjes vlak boven de grond af; de plant loopt meerdere keren opnieuw uit.","Cut leaves just above the soil; the plant regrows several times.", thin=True)
sp("spinazie","bladgewas","🥬",["spinazie","ganzenvoet"],[],[2,3,4,8,9],[],[4,5,6,9,10,11],1,8,"8-16","any",0,0,45,2,0,False,False,"hardy","10 x 20","partial","rich",
   ["aardbei","kool","radijs","boon"],["biet","snijbiet"],
   "Zaai in voorjaar of nazomer: door de lange zomerdagen schiet spinazie snel in bloei.","Sow in spring or late summer: long summer days make spinach bolt quickly.",
   "Pluk buitenste blaadjes of knip 2 cm boven de grond af voor een tweede oogst.","Pick outer leaves or cut 2 cm above the ground for a second harvest.", thin=True)
sp("veldsla","bladgewas","🌿",["veldsla","valeriaan"],[],[2,3,7,8,9],[],[10,11,12,1,2,3],1,18,"10-20","any",0,0,60,3,0,False,False,"hardy","5 x 10","partial","standard",
   ["wortel","ui","aardbei"],[],
   "Zeer winterhard: zaai half juli tot september voor oogst in herfst en winter. Kiemt langzaam (2-3 weken).","Very hardy: sow mid-July to September for autumn and winter harvest. Slow to germinate (2-3 weeks).",
   "Snijd de rozetjes net boven de wortel af of pluk blad voor blad.","Cut rosettes just above the root or pick leaf by leaf.", thin=True)
sp("andijvie","bladgewas","🥬",["andijvie","composiet"],[3,4],[5,6,7],R(4,8),R(6,11),0.5,7,"15-20","any",14,28,65,2,0,False,False,"semi","30 x 30","partial","rich",
   ["prei","venkel","kool","boon"],["sla"],
   "Zaai voor zomerteelt pas na half mei: koude nachten laten andijvie voortijdig doorschieten.","For summer crops sow only after mid-May: cold nights make endive bolt early.",
   "Oogst de hele krop of pluk losse bladeren; bind de krop enkele dagen vooraf samen voor mildere smaak.","Harvest the whole head or pick single leaves; tie the head together a few days before for a milder taste.")
sp("broccoli","koolgewas","🥦",["broccoli","kool","kruisbloemige"],[3,4],[4,5],[5,6],R(7,10),1,7,"15-20","any",21,35,80,2,14,False,False,"semi","50 x 50","full","lime",
   ["selderij","ui","biet","kamille","sla"],["aardbei","tomaat","boon"],
   "Snijd de hoofdknop op tijd af voordat de gele bloemetjes opengaan; daarna groeien nog eetbare zijscheuten.","Cut the main head before the yellow flowers open; edible side shoots follow.",
   "Snijd de hoofdknop met 10 cm steel; oogst daarna doorlopend de zijscheuten.","Cut the main head with 10 cm of stem; then keep harvesting side shoots.")
sp("bloemkool","koolgewas","🥦",["bloemkool","kool","kruisbloemige"],[3,4],[5],[5,6],R(7,10),1,7,"15-20","any",21,35,100,2,14,False,False,"semi","60 x 60","full","lime",
   ["selderij","ui","biet","sla","kamille"],["aardbei","tomaat"],
   "Gelijkmatig vochtig houden en stevig aandrukken. Buig bladeren over de kop tegen verkleuring door zon.","Keep evenly moist and firm the soil. Fold leaves over the head to prevent sun discolouration.",
   "Oogst als de kop stevig en gesloten is, voordat de roosjes uit elkaar gaan.","Harvest when the head is firm and tight, before the florets separate.")
sp("koolrabi","koolgewas","🥬",["koolrabi","kool","kruisbloemige"],[3,4],[4,5,6,7],R(4,8),R(5,10),1,6,"15-20","any",14,28,60,2,21,False,False,"semi","25 x 30","partial","rich",
   ["biet","ui","sla","wortel"],["aardbei","tomaat","boon"],
   "Gelijkmatig water voorkomt houtige knollen. Gaas tegen koolwitjes en koolvlieg.","Even watering prevents woody bulbs. Use netting against cabbage whites and cabbage root fly.",
   "Oogst als de knol tennisbalgrootte heeft; groter wordt hij houtig.","Harvest at tennis-ball size; bigger turns woody.")
sp("witte-kool","koolgewas","🥬",["witte-kool","kool","kruisbloemige"],[3,4],[4,5],[5,6],R(8,11),1,7,"15-20","any",21,35,130,2,14,False,False,"semi","50 x 50","full","lime",
   ["selderij","ui","biet","dille"],["aardbei","tomaat","boon"],
   "Zwaar, voedzaam en kalkrijk. Gebruik insectengaas tegen koolwitje-rupsen en plant diep en stevig.","Heavy, rich and limey soil. Use insect netting against cabbage-white caterpillars; plant deep and firm.",
   "Oogst als de krop hard aanvoelt; snijd af met een scherp mes.","Harvest when the head feels hard; cut with a sharp knife.")
sp("boerenkool","koolgewas","🥬",["boerenkool","kool","kruisbloemige"],[4,5],[5,6],[6,7],[10,11,12,1,2],1,7,"15-20","any",21,42,110,3,21,False,False,"hardy","50 x 50","partial","lime",
   ["biet","selderij","ui","sla","aardappel"],["aardbei","tomaat"],
   "Gebruik fijn insectengaas tegen koolwitjes en zet de plant stevig aan tegen winterwind. Smaakt zoeter na vorst.","Use fine insect netting against cabbage whites and firm the plant against winter wind. Tastes sweeter after frost.",
   "Pluk steeds de onderste bladeren; de top blijft doorgroeien.","Pick the lowest leaves; the top keeps growing.")
sp("knolvenkel","bolgewas","🌱",["venkel","schermbloemige"],[3,4],[5,6],R(5,7),R(8,10),1,10,"18-22","any",14,35,100,2,21,False,False,"semi","30 x 30","full","rich",
   ["sla","komkommer","erwt"],["tomaat","boon","dille","wortel"],
   "Schiet door bij droogte of koude: gelijkmatig vochtig houden. Venkel is geen goede buur voor de meeste andere groenten.","Bolts with drought or cold: keep evenly moist. Fennel is a poor neighbour for most other vegetables.",
   "Oogst als de knol tennisbalgrootte heeft; het loof is ook eetbaar.","Harvest at tennis-ball size; the fronds are edible too.")
sp("prei","bolgewas","🌱",["prei","look"],[2,3],[3,4],[5,6,7],[9,10,11,12,1,2],1,14,"12-18","any",0,70,130,3,21,False,False,"hardy","15 x 30","partial","rich",
   ["wortel","selderij","aardbei","sla"],["boon","erwt","biet"],
   "Plant in een diep plantgat (15 cm) en vul het met water in plaats van aarde: lange, witte schacht.","Plant in a deep hole (15 cm) and fill with water instead of soil: long white shaft.",
   "Til de prei met een greep voorzichtig uit de grond; winterprei kan blijven staan.","Lift gently with a fork; winter leeks can stay in the ground.")
sp("wortel","wortelgewas","🥕",["wortel","schermbloemige"],[],R(3,7),[],R(6,11),0.5,14,"10-20","any",0,0,75,3,0,False,False,"semi","3 x 20","full","light",
   ["ui","prei","rozemarijn","sla","tomaat"],["dille","pastinaak"],
   "Zaai samen met ui of prei: de geur maskeert de wortel voor de wortelvlieg. Nooit verplanten; verse mest vermijden.","Sow together with onion or leek: the scent masks carrots from carrot fly. Never transplant; avoid fresh manure.",
   "Oogst zodra de kop minstens 1 cm dik is; los de grond met een greep.","Harvest once the shoulder is at least 1 cm thick; loosen the soil with a fork.", thin=True)
sp("biet","wortelgewas","🌱",["biet","ganzenvoet"],[3],[4,5,6],[4,5],R(7,11),1,10,"12-20","any",0,28,70,3,0,False,False,"semi","10 x 25","partial","light",
   ["ui","kool","sla","dille","knoflook"],["spinazie","snijbiet","boon"],
   "Elk bietenzaadje is een kluwentje met meerdere kiemen: dun uit tot de sterkste plant overblijft (niet verplanten).","Each beet seed is a cluster of several seeds: thin to the strongest plant (do not transplant).",
   "Oogst bij tennisbalgrootte; het jonge blad is ook eetbaar.","Harvest at tennis-ball size; young leaves are edible too.", thin=True)
sp("boon","peulvrucht","🌱",["boon","vlinderbloemige"],[4],[5,6,7],[5],[7,8,9],3,8,"18-22","any",0,28,60,3,0,False,False,"tender","10 x 40","full","standard",
   ["bonenkruid","aardbei","komkommer","kool"],["ui","knoflook","prei","venkel"],
   "Zaai pas als de bodem boven 15 °C is, anders rotten de bonen in natte, koude grond. Bindt zelf stikstof.","Sow only when soil is above 15 °C, otherwise beans rot in cold wet soil. Fixes its own nitrogen.",
   "Pluk regelmatig als de bonen knapperig en volgroeid zijn: stimuleert nieuwe bloei.","Pick regularly while crisp and full: stimulates new flowers.")
sp("erwt","peulvrucht","🌱",["erwt","vlinderbloemige"],[2,3],[3,4],[3,4],[5,6,7],3,10,"8-18","any",0,28,65,3,0,False,True,"hardy","5 x 50","partial","lime",
   ["wortel","radijs","sla","kool","komkommer"],["ui","knoflook","prei","tomaat"],
   "Plaats direct bij het zaaien klimsteun (gaas of rijshout) en bescherm jonge kiemen tegen vogels.","Put up climbing support (netting or twigs) when sowing and protect seedlings from birds.",
   "Oogst peultjes jong en plat, voordat de erwtjes dik worden.","Harvest snow peas young and flat, before the peas swell.")
sp("ui","bolgewas","🧅",["ui","look"],[],[3,4],[],[7,8],3,14,"10-18","any",0,0,100,5,0,False,False,"hardy","10 x 25","full","light",
   ["wortel","aardbei","biet","sla","tomaat"],["boon","erwt","prei"],
   "Duw plantuitjes maar tot de helft in de grond zodat ze zichzelf niet omhoog drukken. Stop met water als het loof knikt.","Press onion sets only halfway into the soil so they do not push themselves out. Stop watering once the tops flop.",
   "Oogst als het loof geel is en omgeknikt; laat de uien enkele dagen drogen.","Harvest when the tops yellow and fall over; let bulbs dry for a few days.")
sp("knoflook","bolgewas","🧄",["knoflook","look"],[],[10,11,2],[],[6,7],4,21,"5-15","any",0,0,210,7,0,False,False,"hardy","15 x 25","full","light",
   ["aardbei","wortel","biet","tomaat","fruitbomen"],["boon","erwt","kool"],
   "Plant de tenen met de punt omhoog 3-5 cm diep in oktober: de grootste bollen in juli. Heeft winterkou nodig.","Plant cloves pointy side up 3-5 cm deep in October for the biggest bulbs in July. Needs winter cold.",
   "Oogst als de onderste bladeren geel zijn; laat drogen op een luchtige plek.","Harvest when the lower leaves yellow; dry in an airy place.")
sp("aardbei","fruit","🍓",["aardbei"],[2],[],[3,4,8],R(6,10),0,14,"18-22","light",28,56,150,3,14,False,False,"hardy","30 x 35","full","rich",
   ["knoflook","ui","sla","spinazie","bernagie"],["kool"],
   "Leg stro of houtwol onder de planten zodra ze bloeien: tegen schimmel en slakkenvraat. Winterharde vaste plant.","Lay straw or wood wool under the plants once they flower: against mould and slugs. Hardy perennial.",
   "Pluk volledig rode vruchten in de ochtend, met steeltje.","Pick fully red fruit in the morning, with stalk.")
sp("basilicum","kruid","🌿",["basilicum","lipbloemige"],[3,4],[5],[5,6],[6,7,8,9],0.2,7,"20-25","light",14,42,50,2,21,False,False,"tender","20 x 20","full","standard",
   ["tomaat","paprika","courgette"],["wijnruit","salie"],
   "Top altijd net boven een bladpaar (nooit losse blaadjes plukken) zodat de plant bossig vertakt. Lichtkiemer, zeer koudegevoelig.","Always pinch just above a leaf pair (never pick single leaves) so the plant branches. Light germinator, very cold-sensitive.",
   "Pluk de toppen regelmatig en haal bloemknoppen weg.","Harvest the tops regularly and remove flower buds.")
sp("bieslook","kruid","🌿",["bieslook","look"],[],R(3,7),[],R(4,10),1,17,"10-20","any",0,0,70,3,0,False,False,"hardy","20 x 20","partial","standard",
   ["wortel","tomaat","aardbei","peterselie"],["boon","erwt"],
   "Meerjarig. Knip op 3-5 cm boven de grond zodat het steeds aangroeit; laat ook eens bloeien voor de bijen.","Perennial. Cut 3-5 cm above the ground so it regrows; let it flower for the bees now and then.",
   "Knip de buitenste halmen af; de plant groeit door.","Cut the outer stems; the plant keeps growing.")
sp("dille","kruid","🌿",["dille","schermbloemige"],[],[4,5,6,7],[],R(6,9),1,12,"15-20","any",0,0,56,3,0,False,False,"semi","20 x 25","full","standard",
   ["komkommer","sla","kool","biet","ui"],["wortel","venkel"],
   "Direct zaaien (penwortel, niet te verplanten). Langedagplant: zaaien in juni geeft snel bloei, weinig blad.","Sow direct (taproot, does not transplant). Long-day plant: June sowings bolt quickly with little foliage.",
   "Knip de toppen vóór de bloei; zaadkoppen kun je later oogsten.","Cut tips before flowering; harvest seed heads later.", thin=True)
sp("tijm","kruid","🌿",["tijm","lipbloemige"],[3,4],[5],[5,6],R(5,10),0,18,"15-20","light",21,56,90,7,0,False,False,"hardy","25 x 25","full","light",
   ["kool","aubergine","tomaat","aardbei"],[],
   "Meerjarig en droogteminnend: liever te droog dan te nat. Lichtkiemer, zaadjes niet afdekken.","Perennial and drought-loving: better too dry than too wet. Light germinator, do not cover the seeds.",
   "Knip takjes voor de bloei; snoei nooit in het oude, houtige deel.","Cut sprigs before flowering; never cut into old wood.")
sp("peterselie","kruid","🌿",["peterselie","schermbloemige"],[3],R(3,7),[],R(5,11),1,21,"10-20","any",0,42,70,3,0,False,False,"hardy","15 x 20","partial","rich",
   ["tomaat","ui","prei","radijs"],["sla","selderij"],
   "Traag kiemend: week de zaden 24 uur in lauw water. Tweejarig kruid.","Slow to germinate: soak seeds in lukewarm water for 24 hours. Biennial herb.",
   "Knip steeds de buitenste steeltjes af zodat het hart nieuwe blaadjes maakt.","Always cut the outer stems so the heart produces new leaves.")

V = [
 ("andijvie","andijvie","Andijvie","Endive",{}),("aubergine","aubergine","Aubergine","Aubergine",{}),("bloemkool","bloemkool","Bloemkool","Cauliflower",{}),
 ("broccoli","broccoli","Broccoli","Broccoli",{}),("courgette-geel","courgette","Courgette – Geel","Courgette – Yellow",{}),("courgette-groen","courgette","Courgette – Groen","Courgette – Green",{}),
 ("knolvenkel","knolvenkel","Knolvenkel","Florence fennel",{}),("komkommer","komkommer","Komkommer","Cucumber",{}),("komkommer-klein","komkommer","Komkommer – Klein","Cucumber – Mini",{"harvest_days":50}),
 ("koolrabi","koolrabi","Koolrabi","Kohlrabi",{}),("meloen-galia","meloen","Meloen – Galia","Melon – Galia",{"harvest_days":105}),("meloen-cantaloupe","meloen","Meloen – Italian Cantaloupe","Melon – Italian Cantaloupe",{"harvest_days":100}),
 ("paprika-rode-blok","paprika","Paprika – Rode blok","Pepper – Red blocky",{"harvest_days":105}),
 ("paprika-hete-peper","paprika","Paprika – Hete peper","Pepper – Hot pepper",{"harvest_days":110,"germ_days":14,"germ_temp":"26-30","emoji":"🌶️",
    "tip":{"nl":"Hete pepers hebben extra warmte nodig om te kiemen (26-30 °C). Draag handschoenen bij het oogsten en snijden.","en":"Hot peppers need extra warmth to germinate (26-30 °C). Wear gloves when harvesting and cutting."}}),
 ("paprika-oranje-punt","paprika","Paprika – Oranje punt","Pepper – Orange pointed",{"harvest_days":100}),("paprika-snack-oranje","paprika","Paprika – Snack paprika oranje","Pepper – Orange snack",{"harvest_days":90}),
 ("pompoen-fles","pompoen","Pompoen – Fles","Pumpkin – Bottle (butternut type)",{"harvest_days":120}),("pompoen-oranje","pompoen","Pompoen – Oranje","Pumpkin – Orange",{"harvest_days":100}),
 ("prei-herfst","prei","Prei – Herfst","Leek – Autumn",{"harvest_days":110,"harvest":[9,10,11],"hardiness":"semi"}),
 ("prei-winter","prei","Prei – Winter","Leek – Winter",{"harvest_days":150,"harvest":[11,12,1,2,3],"sow_indoor":[3],"sow_outdoor":[4],"transplant":[6,7],"hardiness":"hardy"}),
 ("radijs","radijs","Radijs","Radish",{}),("rucola","rucola","Rucola","Rocket (arugula)",{}),
 ("sla-baby-leaf","sla","Sla – Baby leaf","Lettuce – Baby leaf",{"sow_indoor":[],"transplant":[],"transplant_days":0,"prick_days":0,"harvest_days":30,"spacing":"5 x 10","thin":False,"water_days":2,
    "tip":{"nl":"Zaai dicht en oogst jong: knip de blaadjes steeds 3 cm boven de grond, dan groeit hij opnieuw aan. Elke 2-3 weken doorzaaien.","en":"Sow densely and harvest young: cut leaves 3 cm above the soil and it regrows. Re-sow every 2-3 weeks."}}),
 ("sla-boter","sla","Sla – Boter","Lettuce – Butterhead",{"harvest_days":55}),
 ("sla-ijsberg","sla","Sla – IJsberg","Lettuce – Iceberg",{"harvest_days":70,"sow_outdoor":R(4,7),"harvest":R(6,10),
    "tip":{"nl":"IJsbergsla houdt van koele omstandigheden en gelijkmatig vocht; bij hitte vormt hij geen krop. Zaai voor zomer of late zomer.","en":"Iceberg likes cool, evenly moist conditions; it will not head in heat. Sow in spring or late summer."}}),
 ("sla-pluk","sla","Sla – Pluk","Lettuce – Loose-leaf",{"harvest_days":45,
    "harvest_tip":{"nl":"Pluk steeds de buitenste bladeren vanaf ca. 10 cm; het hart blijft doorgroeien.","en":"Keep picking the outer leaves from about 10 cm; the heart keeps growing."}}),
 ("spinazie","spinazie","Spinazie","Spinach",{}),("tomaat-cherry","tomaat","Tomaat – Cherry","Tomato – Cherry",{"harvest_days":75}),
 ("tomaat-cherry-kort","tomaat","Tomaat – Cherry korte plant","Tomato – Cherry (compact plant)",{"harvest_days":70,"prune":False,"support":False,"spacing":"40 x 40","pot":10,
    "tip":{"nl":"Compacte struiktomaat: niet dieven en geen rek nodig, ideaal voor pot of balkon. Ondersteun zware takken eventueel met een stokje.","en":"Compact bush tomato: no side-shooting and no trellis needed, ideal for pots or balconies. Support heavy branches with a stick if needed."}}),
 ("tomaat-plum","tomaat","Tomaat – Plum","Tomato – Plum",{"harvest_days":85}),("tomaat-rond","tomaat","Tomaat – Rond","Tomato – Round",{"harvest_days":85}),
 ("tomaat-vlees","tomaat","Tomaat – Vlees","Tomato – Beefsteak",{"harvest_days":95,"spacing":"50 x 70"}),
 ("veldsla","veldsla","Veldsla","Lamb's lettuce",{}),("bieslook","bieslook","Bieslook","Chives",{}),("basilicum","basilicum","Basilicum","Basil",{}),
 ("dille","dille","Dille","Dill",{}),("tijm","tijm","Tijm","Thyme",{}),("peterselie","peterselie","Peterselie","Parsley",{}),
 ("rode-biet","biet","Rode biet","Beetroot",{}),("witte-kool","witte-kool","Witte kool","White cabbage",{}),
 ("sla-lollo-bionda","sla","Sla – Lollo Bionda","Lettuce – Lollo Bionda",{"harvest_days":50}),("sla-lollo-rossa","sla","Sla – Lollo Rossa","Lettuce – Lollo Rossa",{"harvest_days":50}),
 ("sla-mini-romaine","sla","Sla – Mini Romaine","Lettuce – Mini Romaine",{"harvest_days":50}),
 ("boerenkool","boerenkool","Boerenkool","Kale",{}),("wortel","wortel","Wortel","Carrot",{}),("sperzieboon","boon","Sperzieboon (stam)","Green bean (bush)",{}),
 ("peultjes","erwt","Peultjes / Sugar snaps","Snow peas / sugar snaps",{}),("plantui","ui","Plantui (geel/rood)","Onion (sets)",{}),("knoflook","knoflook","Knoflook","Garlic",{}),("aardbei","aardbei","Aardbei","Strawberry",{}),
]

LABELS = {
 "aardappel":("Aardappel","Potato"),"afrikaantje":("Afrikaantjes","Marigold"),"mais":("Mais","Sweet corn"),"oost-indische-kers":("Oost-Indische kers","Nasturtium"),"rozemarijn":("Rozemarijn","Rosemary"),
 "pastinaak":("Pastinaak","Parsnip"),"bonenkruid":("Bonenkruid","Savory"),"kamille":("Kamille","Chamomile"),"bernagie":("Bernagie","Borage"),"selderij":("Selderij","Celery"),"fruitbomen":("Fruitbomen","Fruit trees"),
 "wijnruit":("Wijnruit","Rue"),"salie":("Salie","Sage"),"snijbiet":("Snijbiet","Chard"),"kool":("Koolsoorten","Brassicas"),"ui":("Ui","Onion"),"boon":("Bonen","Beans"),"erwt":("Erwten","Peas"),"biet":("Biet","Beet"),
 "venkel":("Venkel","Fennel"),"look":("Look-familie","Alliums"),"tomaat":("Tomaat","Tomato"),"wortel":("Wortel","Carrot"),"sla":("Sla","Lettuce"),"radijs":("Radijs","Radish"),"komkommer":("Komkommer","Cucumber"),
 "spinazie":("Spinazie","Spinach"),"prei":("Prei","Leek"),"knoflook":("Knoflook","Garlic"),"aardbei":("Aardbei","Strawberry"),"dille":("Dille","Dill"),"basilicum":("Basilicum","Basil"),"peterselie":("Peterselie","Parsley"),
 "paprika":("Paprika","Pepper"),"courgette":("Courgette","Courgette"),"bieslook":("Bieslook","Chives"),"tijm":("Tijm","Thyme"),"aubergine":("Aubergine","Aubergine"),
}

def build():
    out = []
    for i, (cid, spk, nl, en, ov) in enumerate(V):
        base = copy.deepcopy(S[spk]); x = X[spk]
        base.update(family=x["fam"], difficulty=x["diff"], ph=x["ph"], feeder=x["feeder"], pot_l=x["pot"], yield_={"nl": x["yld"][0], "en": x["yld"][1]},
                    succession=x["succ"], problems=x["probs"], intro={"nl": x["intro"][0], "en": x["intro"][1]}, storage={"nl": x["stor"][0], "en": x["stor"][1]},
                    use={"nl": x["use"][0], "en": x["use"][1]}, fun={"nl": x["fun"][0], "en": x["fun"][1]})
        base["yield"] = base.pop("yield_")
        for k, v in ov.items(): base[k] = v
        if "pot" in base: base["pot_l"] = base.pop("pot")
        base["desc"] = {"nl": VD[cid][0], "en": VD[cid][1]}
        base.update(id=cid, name={"nl": nl, "en": en}, sort=i, enabled=True, notes={}, thin=bool(base.get("thin", False)))
        out.append(base)
    return out

def write_all():
    crops = build(); assert len(crops) == 50, len(crops)
    miss = [c["id"] for c in crops if c["id"] not in VD]; assert not miss, miss
    for c in crops:
        for p in c["problems"]: assert p in PROB, (c["id"], p)
        assert c["family"] in FAM, c["family"]
    seed = {"crops": crops, "labels": {k: {"nl": v[0], "en": v[1]} for k, v in LABELS.items()},
            "families": {k: {"nl": v[0], "en": v[1], "rot": v[2]} for k, v in FAM.items()}, "problems": PROB}
    with open(os.path.join(ROOT, "appwrite/seed/crops.json"), "w", encoding="utf-8") as f: json.dump(seed, f, ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, "js/seed.js"), "w", encoding="utf-8") as f:
        f.write("/* GEGENEREERD door tools/build_seed.py - niet met de hand bewerken */\nwindow.MV = window.MV || {};\nMV.SEED = " + json.dumps(seed, ensure_ascii=False, separators=(",", ":")) + ";\n")
    cols = ["id","species","tags","group","emoji","family","difficulty","name_nl","name_en","desc_nl","desc_en","intro_nl","intro_en","sow_indoor","sow_outdoor","transplant","harvest","sow_depth","germ_days","germ_temp","light",
            "prick_days","transplant_days","harvest_days","water_days","feed_days","prune","support","thin","hardiness","spacing","sun","soil","ph","feeder","pot_l","yield_nl","yield_en","succession",
            "good","bad","problems","tip_nl","tip_en","harvest_tip_nl","harvest_tip_en","storage_nl","storage_en","use_nl","use_en","fun_nl","fun_en","enabled"]
    j = lambda a: ";".join(str(x) for x in a)
    with open(os.path.join(ROOT, "appwrite/seed/crops.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";"); w.writerow(cols)
        for c in crops:
            w.writerow([c["id"], c["species"], j(c["tags"]), c["group"], c["emoji"], c["family"], c["difficulty"], c["name"]["nl"], c["name"]["en"], c["desc"]["nl"], c["desc"]["en"], c["intro"]["nl"], c["intro"]["en"],
                        j(c["sow_indoor"]), j(c["sow_outdoor"]), j(c["transplant"]), j(c["harvest"]), c["sow_depth"], c["germ_days"], c["germ_temp"], c["light"], c["prick_days"], c["transplant_days"], c["harvest_days"],
                        c["water_days"], c["feed_days"], int(c["prune"]), int(c["support"]), int(c["thin"]), c["hardiness"], c["spacing"], c["sun"], c["soil"], c["ph"], c["feeder"], c["pot_l"], c["yield"]["nl"], c["yield"]["en"],
                        c["succession"], j(c["good"]), j(c["bad"]), j(c["problems"]), c["tip"]["nl"], c["tip"]["en"], c["harvest_tip"]["nl"], c["harvest_tip"]["en"], c["storage"]["nl"], c["storage"]["en"],
                        c["use"]["nl"], c["use"]["en"], c["fun"]["nl"], c["fun"]["en"], 1])
    print("OK:", len(crops), "gewassen;", len(json.dumps(crops[0], ensure_ascii=False)), "bytes per gewas (max 20000)")

if __name__ == "__main__":
    write_all()
