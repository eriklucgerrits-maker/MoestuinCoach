/* intros.js - versie 2.9.4: introducties voor de gewassen in de database die er nog geen hadden (NL en EN).
   Elke tekst is geschreven op basis van de RHS-pagina uit het veld src; cijfers staan er alleen in als ze op die pagina staan. Geschreven door mij, niet door een vakexpert beoordeeld.
   Wordt alleen ingevuld als het veld intro (nl of en) leeg is; een bestaande tekst blijft altijd staan; er wordt niets naar de database geschreven. */
(function () {
  if (!window.MV) return;
  const DATA = {
 "tomaat-rond": {
  "nl": "Ronde tomaten zijn de gelijkmatige, middelgrote saladetomaten. Tomaten zijn vorstgevoelige planten die buiten een warme, zonnige en beschutte plek nodig hebben en gelijkmatig vocht. In de kas groeien ze vaak het best, met een vroegere en grotere oogst.",
  "en": "Round tomatoes are the uniform, medium-sized salad tomatoes. Tomatoes are tender plants that need a warm, sunny, sheltered site outdoors and a steady supply of moisture. They often grow best in a greenhouse, usually giving an earlier and larger crop.",
  "src": [
   "https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own"
  ]
 },
 "tomaat-cherry": {
  "nl": "Kleinvruchtige tomaten zijn doorgaans het makkelijkst te kweken, dragen het snelst vrucht en geven de meeste vruchten. Tomaten zijn vorstgevoelige planten die buiten een warme, zonnige en beschutte plek nodig hebben en gelijkmatig vocht. In de kas groeien ze vaak het best, met een vroegere en grotere oogst.",
  "en": "Small-fruited tomatoes tend to be the easiest to grow, fastest to fruit and most prolific. Tomatoes are tender plants that need a warm, sunny, sheltered site outdoors and a steady supply of moisture. They often grow best in a greenhouse, usually giving an earlier and larger crop.",
  "src": [
   "https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own"
  ]
 },
 "tomaat-cherry-kort": {
  "nl": "Een compacte, bossige cherrytomaat is het makkelijkst te kweken en past goed in een pot of een kleine ruimte; de stengels hebben bij veel vruchten soms steun nodig. Tomaten zijn vorstgevoelige planten die buiten een warme, zonnige en beschutte plek nodig hebben en gelijkmatig vocht. In de kas groeien ze vaak het best, met een vroegere en grotere oogst.",
  "en": "A compact, bushy cherry tomato is the easiest to grow and suits a pot or a small space; the stems may need support when heavily laden with fruit. Tomatoes are tender plants that need a warm, sunny, sheltered site outdoors and a steady supply of moisture. They often grow best in a greenhouse, usually giving an earlier and larger crop.",
  "src": [
   "https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own",
   "https://www.rhs.org.uk/advice/grow-your-own/containers/may-edible-container-idea"
  ]
 },
 "tomaat-plum": {
  "nl": "Pruimtomaten hebben langwerpige vruchten. Tomaten zijn vorstgevoelige planten die buiten een warme, zonnige en beschutte plek nodig hebben en gelijkmatig vocht. In de kas groeien ze vaak het best, met een vroegere en grotere oogst.",
  "en": "Plum tomatoes have elongated fruits. Tomatoes are tender plants that need a warm, sunny, sheltered site outdoors and a steady supply of moisture. They often grow best in a greenhouse, usually giving an earlier and larger crop.",
  "src": [
   "https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own"
  ]
 },
 "tomaat-vlees": {
  "nl": "Vleestomaten geven grote, soms onregelmatige vruchten vol smaak. Tomaten zijn vorstgevoelige planten die buiten een warme, zonnige en beschutte plek nodig hebben en gelijkmatig vocht. In de kas groeien ze vaak het best, met een vroegere en grotere oogst.",
  "en": "Beefsteak tomatoes give huge, sometimes mis-shapen fruits full of flavour. Tomatoes are tender plants that need a warm, sunny, sheltered site outdoors and a steady supply of moisture. They often grow best in a greenhouse, usually giving an earlier and larger crop.",
  "src": [
   "https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own"
  ]
 },
 "courgette-geel": {
  "nl": "Een courgette met gele vruchten. Courgettes zijn vorstgevoelig en geven in de zomer volop vruchten. Ze houden van een warme, zonnige, beschutte plek met rijke grond en regelmatig water, en smaken het best als je ze klein plukt. Regelmatig plukken houdt de plant aan het dragen.",
  "en": "A courgette with yellow fruits. Courgettes are tender and fruit abundantly over the summer. They like a warm, sunny, sheltered position with rich soil and regular watering, and taste best when picked small. Regular harvesting encourages the plant to keep cropping.",
  "src": [
   "https://www.rhs.org.uk/vegetables/courgettes/grow-your-own"
  ]
 },
 "courgette-groen": {
  "nl": "Een courgette met groene vruchten. Courgettes zijn vorstgevoelig en geven in de zomer volop vruchten. Ze houden van een warme, zonnige, beschutte plek met rijke grond en regelmatig water, en smaken het best als je ze klein plukt. Regelmatig plukken houdt de plant aan het dragen.",
  "en": "A courgette with green fruits. Courgettes are tender and fruit abundantly over the summer. They like a warm, sunny, sheltered position with rich soil and regular watering, and taste best when picked small. Regular harvesting encourages the plant to keep cropping.",
  "src": [
   "https://www.rhs.org.uk/vegetables/courgettes/grow-your-own"
  ]
 },
 "komkommer": {
  "nl": "Komkommers zijn vorstgevoelige klim- of kruipplanten voor de kas of een warme, zonnige plek buiten. Met genoeg warmte en vocht geven ze vanaf midden in de zomer veel knapperige vruchten, en aan een steun nemen ze weinig grondruimte in.",
  "en": "Cucumbers are tender climbing or scrambling plants for a greenhouse or a warm sunny site outdoors. With enough warmth and moisture they give lots of crunchy fruits from mid-summer onwards, and trained up a support they take up little ground space.",
  "src": [
   "https://www.rhs.org.uk/vegetables/cucumbers/grow-your-own"
  ]
 },
 "komkommer-klein": {
  "nl": "Kleine of minikomkommers geven veel vruchten en zijn sneller oogstklaar dan lange komkommers. Het zijn vorstgevoelige klim- of kruipplanten die warmte en veel vocht nodig hebben.",
  "en": "Small or mini cucumbers produce lots of fruits, which are ready to harvest more quickly than longer ones. They are tender climbing or scrambling plants that need warmth and plenty of moisture.",
  "src": [
   "https://www.rhs.org.uk/vegetables/cucumbers/grow-your-own"
  ]
 },
 "aubergine": {
  "nl": "Aubergines zijn vorstgevoelige planten die veel warmte nodig hebben om vrucht te geven, en lukken daarom het best in een kas. Ze zijn nauw verwant aan tomaat en paprika.",
  "en": "Aubergines are tender plants that need lots of warmth to crop successfully, so they are best grown in a greenhouse. They are closely related to tomatoes and peppers.",
  "src": [
   "https://www.rhs.org.uk/vegetables/aubergines/grow-your-own"
  ]
 },
 "paprika-rode-blok": {
  "nl": "Een blokpaprika heeft een grote, ronde vrucht. Grotere vruchten hebben meer tijd nodig om te groeien en te rijpen. Paprika’s zijn vorstgevoelig en hebben veel zon en constante warmte nodig. Ze worden meestal onder glas geteeld en moeten in de warmte worden voorgezaaid.",
  "en": "A blocky bell pepper has a large, rounded fruit. Larger fruits take longer to grow and ripen. Sweet peppers are tender and need lots of sun and consistent warmth. They are usually grown under cover and need to be sown in warmth indoors.",
  "src": [
   "https://www.rhs.org.uk/vegetables/peppers/grow-your-own"
  ]
 },
 "paprika-oranje-punt": {
  "nl": "Puntpaprika’s zijn doorgaans zoeter en hebben een dunnere schil dan ronde blokpaprika’s. Paprika’s zijn vorstgevoelig en hebben veel zon en constante warmte nodig. Ze worden meestal onder glas geteeld en moeten in de warmte worden voorgezaaid.",
  "en": "Long, pointed peppers are generally sweeter and have a thinner skin than rounded bell peppers. Sweet peppers are tender and need lots of sun and consistent warmth. They are usually grown under cover and need to be sown in warmth indoors.",
  "src": [
   "https://www.rhs.org.uk/vegetables/peppers/grow-your-own"
  ]
 },
 "paprika-snack-oranje": {
  "nl": "Snackpaprika’s hebben kleine vruchten. Dat is handig: grote vruchten hebben meer tijd nodig om te rijpen, dus kleinere vruchten passen beter bij een korter seizoen buiten. Paprika’s zijn vorstgevoelig en hebben veel zon en constante warmte nodig. Ze worden meestal onder glas geteeld en moeten in de warmte worden voorgezaaid.",
  "en": "Snack peppers have small fruits. That helps: larger fruits take longer to ripen, so smaller fruits suit a shorter outdoor season better. Sweet peppers are tender and need lots of sun and consistent warmth. They are usually grown under cover and need to be sown in warmth indoors.",
  "src": [
   "https://www.rhs.org.uk/vegetables/peppers/grow-your-own"
  ]
 },
 "paprika-hete-peper": {
  "nl": "Hete pepers (Capsicum) zijn vorstgevoelige planten die warmte, luchtvochtigheid en veel zon nodig hebben. Ze zijn nauw verwant aan paprika en groeien goed in een pot, waar ze weinig ruimte innemen. Hoe scherp ze zijn hangt af van het ras, maar ook van de groeiomstandigheden en van hoe rijp de vrucht is.",
  "en": "Chilli peppers (Capsicum) are tender plants that need heat, humidity and lots of sunshine. They are closely related to sweet peppers and grow well in containers, taking up little space. How hot they are depends on the variety, but also on the growing conditions and how ripe the fruit is.",
  "src": [
   "https://www.rhs.org.uk/vegetables/chilli-pepper/grow-your-own"
  ]
 },
 "meloen-galia": {
  "nl": "Meloenen zijn vorstgevoelige, kruipende eenjarigen die warmte, luchtvochtigheid en gelijkmatig vocht nodig hebben. Ze lukken het best in een kas of tunnelkas. Met goede omstandigheden kan één plant vijf of zes rijpe meloenen geven.",
  "en": "Melons are tender, trailing annuals that need heat, humidity and consistent moisture. They are best grown in a greenhouse or polytunnel. With suitable conditions a single plant can produce five or six ripe melons.",
  "src": [
   "https://www.rhs.org.uk/fruit/melons/grow-your-own"
  ]
 },
 "meloen-cantaloupe": {
  "nl": "Een cantaloupe heeft een ruwe schil en geurig oranje vruchtvlees. Dit is de beste keuze voor buiten, maar in een kas lukt hij nog beter. Meloenen zijn vorstgevoelige, kruipende eenjarigen die warmte, luchtvochtigheid en gelijkmatig vocht nodig hebben. Ze lukken het best in een kas of tunnelkas.",
  "en": "A cantaloupe has rough skin and aromatic orange flesh. It is the best choice for growing outdoors, but does even better in a greenhouse. Melons are tender, trailing annuals that need heat, humidity and consistent moisture. They are best grown in a greenhouse or polytunnel.",
  "src": [
   "https://www.rhs.org.uk/fruit/melons/grow-your-own"
  ]
 },
 "pompoen-oranje": {
  "nl": "De klassieke oranje pompoen is een winterpompoen: de vruchten worden volgroeid geoogst en kunnen worden bewaard, maar moeten daarvoor volledig rijpen in een lange, warme groeiperiode. Pompoenen zijn vorstgevoelig en hebben een warme, zonnige plek, veel water en beschutting tegen koude wind nodig. De meeste vormen grote, uitlopende planten die veel ruimte vragen.",
  "en": "The classic orange pumpkin is a winter squash: the fruits are grown to maturity and can be stored, but must ripen fully in a long, hot growing season. Pumpkins are tender and need a warm sunny site, plenty of water and shelter from cold winds. Most form large sprawling plants that need plenty of space.",
  "src": [
   "https://www.rhs.org.uk/vegetables/pumpkins/grow-your-own"
  ]
 },
 "pompoen-fles": {
  "nl": "Een flesvormige pompoen. Winterpompoenen worden volgroeid geoogst, moeten volledig rijpen om goed te bewaren en hebben een lange, warme groeiperiode nodig. Pompoenen zijn vorstgevoelig en hebben een warme, zonnige plek, veel water en beschutting tegen koude wind nodig. De meeste vormen grote, uitlopende planten die veel ruimte vragen.",
  "en": "A bottle-shaped pumpkin. Winter squashes are grown to maturity, must ripen fully to store well and need a long, hot growing season. Pumpkins are tender and need a warm sunny site, plenty of water and shelter from cold winds. Most form large sprawling plants that need plenty of space.",
  "src": [
   "https://www.rhs.org.uk/vegetables/pumpkins/grow-your-own",
   "https://www.rhs.org.uk/vegetables/squash/grow-your-own"
  ]
 },
 "bloemkool": {
  "nl": "Bloemkool vormt een grote kop (de roos): een dicht cluster onrijpe bloemknoppen dat je oogst zolang het nog in knop is. Hij heeft de naam lastig te zijn. De sleutel is dat de groei geen knak krijgt, want hij houdt van koel, vochtig weer en vormt bij hitte of droogte kleine of misvormde kopjes.",
  "en": "Cauliflowers form a single head (curd): a tightly packed cluster of immature flower buds, harvested while still in bud. They have a reputation for being tricky. The key is to prevent any check in growth, because they like cool, damp weather and tend to bolt or form small or deformed heads in hot or dry conditions.",
  "src": [
   "https://www.rhs.org.uk/vegetables/cauliflower/grow-your-own"
  ]
 },
 "broccoli": {
  "nl": "Broccoli is een kool die een grote, groene kop vormt van dicht op elkaar zittende bloemknoppen. Na het afsnijden van de hoofdkop groeien er kleinere kopjes aan de zijscheuten, zodat de oogst tot acht weken kan doorlopen. Net als andere koolsoorten heeft hij last van rupsen en duiven; fijn gaas helpt.",
  "en": "Broccoli is a brassica that forms a large green head of tightly packed flower buds. After cutting the main head, further smaller heads form on the side-shoots, extending the harvest for up to eight weeks. Like other brassicas it is bothered by caterpillars and pigeons; fine mesh helps.",
  "src": [
   "https://www.rhs.org.uk/vegetables/calabrese/grow-your-own"
  ]
 },
 "koolrabi": {
  "nl": "Koolrabi vormt een opgezwollen stengelbasis (vaak knol genoemd) met een zoete smaak, een beetje als broccoli of een milde raap. Je oogst hem het best jong, als hij mals, knapperig en sappig is. Hij groeit snel en is daarom een goede opvuller: als babygroente na ongeveer zes weken, op volle grootte na ongeveer twaalf weken.",
  "en": "Kohlrabi forms a swollen stem base (often called a bulb) with a sweet flavour, like broccoli or a mild turnip. It is best harvested young, when tender, crisp and juicy. It is fast growing and so ideal for filling gaps: as baby veg in as little as six weeks and at full size after about twelve weeks.",
  "src": [
   "https://www.rhs.org.uk/vegetables/kohl-rabi/grow-your-own"
  ]
 },
 "witte-kool": {
  "nl": "Kool is winterhard, voedzaam en smakelijk, en is na ongeveer vier tot zes maanden oogstklaar. Er zijn voorjaars-, zomer-, herfst- en winterkool, zodat je met kleine zaaisels het hele jaar verse kool kunt hebben. Rupsen en duiven zijn het grootste probleem; gaas helpt, en wissel elk jaar van plek.",
  "en": "Cabbages are hardy, nutritious and tasty, ready to harvest in about four to six months. There are spring, summer, autumn and winter types, so sowing small batches gives fresh cabbages all year round. Caterpillars and pigeons are the main problem; netting helps, and grow them in a different spot each year.",
  "src": [
   "https://www.rhs.org.uk/vegetables/cabbages/grow-your-own"
  ]
 },
 "boerenkool": {
  "nl": "Boerenkool is een van de winterhardste bladgroenten en hoort bij de koolfamilie. De planten kunnen tot ongeveer 90 cm hoog worden. Je kunt de bladeren van de herfst tot het voorjaar plukken, en regelmatig plukken zorgt voor nieuwe bladeren. Vorst maakt de smaak zoeter. Net tegen vogels is verstandig.",
  "en": "Kale is one of the hardiest leafy vegetables and belongs to the cabbage family. Plants can reach about 90 cm tall. You can pick the leaves from autumn to spring, and regular picking encourages new ones. Frost makes the flavour sweeter. Netting against birds is advisable.",
  "src": [
   "https://www.rhs.org.uk/vegetables/kale/grow-your-own",
   "https://www.rhs.org.uk/advice/grow-your-own/features/fascinating-facts-kale"
  ]
 },
 "knolvenkel": {
  "nl": "Knolvenkel vormt een witte knol (technisch geen echte bol) die bestaat uit de opgezwollen onderkanten van de bladstelen, met een milde, zoete anijssmaak. Hij schiet makkelijk door, dus houd de grond steeds vochtig. Zaaien kan het best in de vroege tot midden zomer. De knol is na drie of vier maanden rijp, maar je kunt hem op elke grootte oogsten.",
  "en": "Florence fennel forms a white bulb (botanically not a true bulb) made of the overlapping, swollen bases of the leaf stalks, with a sweet, mild aniseed flavour. It bolts easily, so never let the soil dry out. Early to mid-summer is the best time to sow. The bulb takes three or four months to mature, but you can harvest at any size.",
  "src": [
   "https://www.rhs.org.uk/vegetables/florence-fennel/grow-your-own"
  ]
 },
 "sla-boter": {
  "nl": "Botersla is een kropsla. Kropsla heeft doorgaans tot drie maanden nodig om oogstklaar te worden; je snijdt de hele krop zodra hij klaar is, vóór hij doorschiet. Zaai regelmatig kleine hoeveelheden, dan heb je geen overschot ineens. Slakken zijn een bekend probleem.",
  "en": "Butterhead is a hearting lettuce. Hearting lettuces generally take up to three months to reach harvesting size; you cut the whole head as soon as it is ready, before it flowers (bolts). Sow small batches regularly to avoid a glut. Slugs and snails are a common problem.",
  "src": [
   "https://www.rhs.org.uk/vegetables/lettuce/grow-your-own"
  ]
 },
 "sla-ijsberg": {
  "nl": "IJsbergsla is een kropsla. Kropsla heeft doorgaans tot drie maanden nodig om oogstklaar te worden; je snijdt de hele krop zodra hij klaar is, vóór hij doorschiet. Zaai regelmatig kleine hoeveelheden, dan heb je geen overschot ineens. Slakken zijn een bekend probleem.",
  "en": "Iceberg is a hearting lettuce. Hearting lettuces generally take up to three months to reach harvesting size; you cut the whole head as soon as it is ready, before it flowers (bolts). Sow small batches regularly to avoid a glut. Slugs and snails are a common problem.",
  "src": [
   "https://www.rhs.org.uk/vegetables/lettuce/grow-your-own"
  ]
 },
 "sla-mini-romaine": {
  "nl": "Mini romaine is een compacte kropsla van het romaine-type. Kropsla heeft doorgaans tot drie maanden nodig om oogstklaar te worden; je snijdt de hele krop zodra hij klaar is, vóór hij doorschiet. Zaai regelmatig kleine hoeveelheden, dan heb je geen overschot ineens. Slakken zijn een bekend probleem.",
  "en": "Mini romaine is a compact hearting lettuce of the romaine type. Hearting lettuces generally take up to three months to reach harvesting size; you cut the whole head as soon as it is ready, before it flowers (bolts). Sow small batches regularly to avoid a glut. Slugs and snails are a common problem.",
  "src": [
   "https://www.rhs.org.uk/vegetables/lettuce/grow-your-own"
  ]
 },
 "sla-pluk": {
  "nl": "Pluksla is losbladige sla. Losbladige sla is nog simpeler en sneller te kweken dan kropsla: je oogst de buitenste bladeren en de plant maakt nieuwe, wekenlang. Hete, droge weer laat sla doorschieten en maakt de bladeren bitter, dus houd hem vochtig en zaai regelmatig opnieuw.",
  "en": "Cut-and-come-again lettuce is loose-leaf lettuce. Loose-leaf lettuce is even simpler and speedier to grow than hearting types: you pick the outer leaves and the plant makes new ones over several weeks. Hot, dry weather can trigger flowering and turn the leaves bitter, so keep it watered and re-sow regularly.",
  "src": [
   "https://www.rhs.org.uk/vegetables/lettuce/grow-your-own"
  ]
 },
 "sla-lollo-bionda": {
  "nl": "Lollo bionda is een losbladige sla met gekrulde bladeren. Losbladige sla is nog simpeler en sneller te kweken dan kropsla: je oogst de buitenste bladeren en de plant maakt nieuwe, wekenlang. Hete, droge weer laat sla doorschieten en maakt de bladeren bitter, dus houd hem vochtig en zaai regelmatig opnieuw.",
  "en": "Lollo bionda is a loose-leaf lettuce with frilly leaves. Loose-leaf lettuce is even simpler and speedier to grow than hearting types: you pick the outer leaves and the plant makes new ones over several weeks. Hot, dry weather can trigger flowering and turn the leaves bitter, so keep it watered and re-sow regularly.",
  "src": [
   "https://www.rhs.org.uk/vegetables/lettuce/grow-your-own"
  ]
 },
 "sla-lollo-rossa": {
  "nl": "Lollo rossa is de rode variant van lollosla, een losbladige sla met gekrulde bladeren. Losbladige sla is nog simpeler en sneller te kweken dan kropsla: je oogst de buitenste bladeren en de plant maakt nieuwe, wekenlang. Hete, droge weer laat sla doorschieten en maakt de bladeren bitter, dus houd hem vochtig en zaai regelmatig opnieuw.",
  "en": "Lollo rossa is the red form of lollo lettuce, a loose-leaf lettuce with frilly leaves. Loose-leaf lettuce is even simpler and speedier to grow than hearting types: you pick the outer leaves and the plant makes new ones over several weeks. Hot, dry weather can trigger flowering and turn the leaves bitter, so keep it watered and re-sow regularly.",
  "src": [
   "https://www.rhs.org.uk/vegetables/lettuce/grow-your-own"
  ]
 },
 "sla-baby-leaf": {
  "nl": "Babyleaf bestaat uit jonge slabladeren die je afknipt zodra je ze nodig hebt. Je kunt ze in de zomer al na ongeveer vier weken oogsten, in koeler weer na ongeveer acht. Ze passen goed in pot of bak en groeien meerdere keren terug.",
  "en": "Baby leaf is young salad leaves that you snip as you need them. You can eat them in as little as four weeks in summer, or around eight weeks in cooler weather. They grow well in a pot or box and regrow several times.",
  "src": [
   "https://www.rhs.org.uk/vegetables/salad-leaves/grow-your-own",
   "https://www.rhs.org.uk/vegetables/cut-come-again-salads"
  ]
 },
 "rucola": {
  "nl": "Rucola heeft pittige, peperige bladeren, is makkelijk uit zaad te kweken en kan al na ongeveer een maand worden geoogst. Jong blad is milder en malser; pluk regelmatig. In hete weer bloeit rucola snel, waarna de oogst stopt, dus zaai regelmatig opnieuw.",
  "en": "Rocket has spicy, peppery leaves, is easy to grow from seed and can be harvested in as little as a month. Young leaves are milder and more tender; pick regularly. In hot weather salad rocket flowers readily, which ends the harvest, so sow regularly.",
  "src": [
   "https://www.rhs.org.uk/vegetables/rocket/grow-your-own"
  ]
 },
 "veldsla": {
  "nl": "Veldsla vormt een rozet van zachte, lepelvormige blaadjes en is vooral een wintersla: zaai eind zomer of in de herfst. Hij is erg winterhard en groeit langzaam; bij kou blijven de bladeren sappig en smaakvol. Bij strenge kou kan een kap helpen. Slakken eten de jonge plantjes graag.",
  "en": "Lamb’s lettuce forms a rosette of soft, spoon-shaped leaves and is mainly a winter salad: sow in late summer or autumn. It is very hardy and slow growing; in cold weather its leaves stay succulent and flavoursome. A cloche can help in very harsh weather. Slugs and snails like the young plants.",
  "src": [
   "https://www.rhs.org.uk/plants/67250/valerianella-locusta/details"
  ]
 },
 "andijvie": {
  "nl": "Andijvie is een compacte, slaachtige plant met bittere bladeren, die daarom van oudsher worden gebleekt om ze milder en malser te maken. Je kunt hem als pluksla oogsten, al na ongeveer een maand, of laten uitgroeien tot volle kroppen, die ongeveer drie maanden nodig hebben.",
  "en": "Endive is a compact, lettuce-like plant with bitter leaves, traditionally blanched to make them milder and more tender. You can harvest it as a cut-and-come-again crop in as little as a month, or let it grow into mature heads, which take around three months.",
  "src": [
   "https://www.rhs.org.uk/vegetables/endive/grow-your-own"
  ]
 },
 "spinazie": {
  "nl": "Spinazie groeit snel en geeft veel malse bladeren, jong rauw te eten of licht gekookt. Hij groeit het best bij milde temperaturen (ongeveer 15 tot 20 °C) en schiet door bij kou, of bij hitte en droogte. Zaai bij warm weer in lichte schaduw en houd de vruchtbare grond vochtig.",
  "en": "Spinach grows quickly and produces plenty of tender leaves, eaten raw when young or lightly cooked. It does best in mild temperatures (ideally 15–20°C), and bolts in cold, or hot and dry conditions. In warmer weather sow in light shade and keep fertile soil moist.",
  "src": [
   "https://www.rhs.org.uk/vegetables/spinach/grow-your-own"
  ]
 },
 "radijs": {
  "nl": "Radijs is een snel en makkelijk gewas dat al na ongeveer vier weken oogstklaar kan zijn. Het hoort bij de koolfamilie en is een koel-seizoensgewas dat het best groeit in het voorjaar en de late zomer. Zaai om de paar weken een klein rijtje voor een doorlopende oogst.",
  "en": "Radishes are quick and easy to grow and can be ready to eat in as little as four weeks. They belong to the brassica family and are a cool-season crop, growing best in spring and late summer. Sow small batches every few weeks for a continuous harvest.",
  "src": [
   "https://www.rhs.org.uk/vegetables/radishes/grow-your-own"
  ]
 },
 "wortel": {
  "nl": "Wortelen zijn zoet, makkelijk uit zaad te kweken en vragen weinig ruimte. Ze houden van zon en lichte, goed doorlatende grond en hebben weinig water nodig. Babywortels kun je al na vier tot zes weken oogsten, grotere meestal na drie maanden of langer. In stenige grond of zware klei worden lange wortels vaak misvormd; korte rassen doen het dan beter.",
  "en": "Carrots are sweet, straightforward to grow from seed and take up little space. They like sun and light, well-drained soil and rarely need watering. Baby carrots can be harvested in only four to six weeks, larger carrots usually take three months or more. Stony or heavy clay soil can make long-rooted carrots misshapen; short-rooted types should fare better.",
  "src": [
   "https://www.rhs.org.uk/vegetables/carrots/grow-your-own"
  ]
 },
 "rode-biet": {
  "nl": "Rode biet is populair en makkelijk, ook voor beginners, en vraagt weinig ruimte. Voor de beste smaak en structuur oogst je hem als de knol 4 tot 7 cm dik is; laat hem niet veel groter worden, anders wordt hij houtig. Meestal is hij na 50 tot 60 dagen klaar. De bladeren zijn ook eetbaar.",
  "en": "Beetroot is a popular and easy-to-grow crop, ideal for beginners, and takes up very little room. For the best flavour and texture, harvest when the roots are 4–7 cm across; do not let them get much bigger or they may turn woody. Usually they are ready in between 50 and 60 days. The leaves are edible too.",
  "src": [
   "https://www.rhs.org.uk/vegetables/beetroot/grow-your-own"
  ]
 },
 "plantui": {
  "nl": "Uien worden meestal gekweekt uit plantuitjes: kleine, onrijpe bolletjes die in het voorjaar of soms in de herfst buiten worden geplant. Dat is de makkelijkste en snelste manier, met weinig onderhoud. Plantuitjes schieten wel sneller door; hitte-behandelde plantuitjes verkleinen die kans. Geel, wit of rood: rassen verschillen in smaak van pittig tot mild en zoet. Oogsten kan in de zomer of vroege herfst, en uien zijn te bewaren.",
  "en": "Onions are usually grown from sets: small immature bulbs planted outdoors in spring, or sometimes in autumn. This is the easiest and fastest way, with little maintenance. Sets are more prone to bolting; heat-treated sets reduce the risk. Yellow, white or red: varieties range from spicy and tangy to mild and sweet. Harvest in summer or early autumn, and onions can be stored.",
  "src": [
   "https://www.rhs.org.uk/vegetables/onions/grow-your-own"
  ]
 },
 "prei-herfst": {
  "nl": "Prei heeft een milde smaak en is vooral een wintergewas dat na ongeveer zes maanden rijp is. Vroege rassen kun je vanaf het einde van de zomer tot de herfst rooien. Je hoeft prei niet in één keer te oogsten.",
  "en": "Leeks are prized for their mild flavour and are primarily a winter crop, reaching maturity after about six months. Early varieties can be lifted from late summer to autumn. Leeks do not have to be harvested all at once.",
  "src": [
   "https://www.rhs.org.uk/vegetables/leeks/grow-your-own"
  ]
 },
 "prei-winter": {
  "nl": "Prei heeft een milde smaak en is vooral een wintergewas dat na ongeveer zes maanden rijp is. Winterharde rassen kun je in de koudste weer onbeschermd laten staan en oogsten wanneer je ze nodig hebt; late rassen kunnen tot in het volgende voorjaar worden geoogst.",
  "en": "Leeks are prized for their mild flavour and are primarily a winter crop, reaching maturity after about six months. Hardy winter varieties can be left standing in the coldest weather without protection, ready whenever you want them; late varieties can be harvested into the following spring.",
  "src": [
   "https://www.rhs.org.uk/vegetables/leeks/grow-your-own"
  ]
 },
 "sperzieboon": {
  "nl": "Sperziebonen zijn makkelijk te kweken. Stamsperziebonen blijven laag (tot 45 cm), nemen weinig ruimte in en beginnen al na acht tot tien weken te dragen. Ze zijn vorstgevoelig en houden van een warme, zonnige plek. Houd ze goed vochtig, vooral tijdens de bloei, en pluk regelmatig zodat er meer peulen komen.",
  "en": "French beans are an easy-to-grow crop. Dwarf French beans stay low (up to 45 cm), take up little space and start to crop in just eight to ten weeks. They are tender and like a warm, sunny spot. Keep them well watered, especially once they start flowering, and pick regularly to encourage more pods to form.",
  "src": [
   "https://www.rhs.org.uk/vegetables/french-beans/grow-your-own"
  ]
 },
 "peultjes": {
  "nl": "Peultjes en suikerpeulen worden met peul en al gegeten, voordat de erwtjes rijp zijn. Peultjes hebben platte, draadloze peulen; suikererwten hebben vlezige, ronde peulen. Ze zijn het makkelijkst te kweken en geven doorgaans de grootste oogst van alle erwten. Zaai om de paar weken een kleine hoeveelheid en pluk regelmatig om meer peulen te krijgen.",
  "en": "Mangetout and sugar snap peas are eaten pod and all, picked before the peas mature. Mangetouts have flat, stringless pods, while sugarsnap peas have fleshy, rounded pods. They are the easiest peas to grow and tend to produce larger crops. Sow small batches every few weeks and pick regularly to encourage more pods.",
  "src": [
   "https://www.rhs.org.uk/vegetables/peas/grow-your-own"
  ]
 },
 "basilicum": {
  "nl": "Basilicum is een populaire, vorstgevoelige kruidenplant die warmte en zon nodig heeft. Hij groeit goed in een kas of op een warme vensterbank, en buiten in de zomer op een zonnige, beschutte plek. Basilicum begint vaak halverwege tot eind zomer te bloeien; dat verandert de smaak van de bladeren, al zijn de bloemen rijk aan nectar voor bijen.",
  "en": "Basil is a popular tender herb that needs warmth and sunshine. It grows well in a greenhouse or on a warm windowsill, and outside in summer in a sunny, sheltered spot. Plants often start flowering in mid- to late summer, which does affect the flavour of the leaves, but the nectar-rich flowers are enjoyed by bees.",
  "src": [
   "https://www.rhs.org.uk/herbs/basil/grow-your-own"
  ]
 },
 "bieslook": {
  "nl": "Bieslook is een vaste plant uit de uienfamilie met smalle, holle bladeren en een milde uiensmaak. Hij groeit goed in zon of halfschaduw, in pot of in de grond. Je kunt de bladeren van het voorjaar tot de herfst oogsten, jarenlang; knip ze regelmatig. Ze smaken het best rauw. De bloemen zijn eetbaar.",
  "en": "Chives are a perennial herb from the onion family with narrow, hollow leaves and a mild onion flavour. They grow well in sun or partial shade, in containers or in the ground. You can harvest the leaves from spring to autumn, for many years; snip them regularly. They are best used raw. The flowers are edible.",
  "src": [
   "https://www.rhs.org.uk/herbs/chives/grow-your-own"
  ]
 },
 "dille": {
  "nl": "Dille is een eenjarig kruid met veerachtige, fijn verdeelde bladeren en een frisse smaak met een vleugje anijs. Zaai het direct buiten vanaf het midden van het voorjaar; het verdraagt verplanten slecht. Je kunt al na ongeveer zes weken bladeren oogsten tot de plant gaat bloeien. Zaai van lente tot midzomer kleine hoeveelheden voor aanvoer tot in de herfst.",
  "en": "Dill is an annual herb with feathery leaves and a fresh flavour with a subtle hint of aniseed. Sow it outdoors from mid-spring; it dislikes having its roots disturbed. You can start harvesting leaves in as little as six weeks, until the plant starts to flower. Sow small batches from spring to mid-summer for leaves into autumn.",
  "src": [
   "https://www.rhs.org.uk/herbs/dill/grow-your-own"
  ]
 },
 "tijm": {
  "nl": "Tijm is een zonminnend, groenblijvend kruid dat het best groeit in volle zon en goed doorlatende grond, in de tuin of in een pot. Je kunt het hele jaar takjes plukken, al smaakt de nieuwe groei in voorjaar en zomer het best. De bloemetjes zitten vol nectar voor bijen en andere bestuivers.",
  "en": "Thyme is a sun-loving evergreen herb that does best in full sun and free-draining conditions, in the ground or in containers. You can pick sprigs all year round, although the new growth in spring and summer has the best flavour. The flowers are rich in nectar for bees and other pollinators.",
  "src": [
   "https://www.rhs.org.uk/herbs/thyme/grow-your-own"
  ]
 },
 "peterselie": {
  "nl": "Peterselie is makkelijk uit zaad te kweken, maar kiemt traag, soms pas na vier weken of langer. Het is een tweejarige plant die meestal als eenjarige wordt gekweekt. Neem steeds een of twee stengels per plant, dan blijft de oogst terugkomen. Gladde peterselie heeft meer smaak; gekrulde is milder en decoratiever. Hij groeit in zon of halfschaduw.",
  "en": "Parsley is easy to grow from seed but slow to germinate, sometimes taking four weeks or more. It is a biennial usually treated as an annual. Take just one or two stems from each plant at a time and the harvest keeps coming back. Flat-leaved parsley has more flavour; curly-leaved is milder and more decorative. It grows in sun or partial shade.",
  "src": [
   "https://www.rhs.org.uk/herbs/parsley/grow-your-own",
   "https://www.rhs.org.uk/advice/grow-your-own/features/pain-free-parsley"
  ]
 },
 "aardbei": {
  "nl": "Aardbeien zijn zoet, sappig en makkelijk te kweken, in de tuin, in een pot of zelfs in een hangmand. Er zijn zomerdragende rassen met de grootste vruchten en een korte, rijke oogst, doorlopende rassen met kleinere vruchten over een langere tijd, en bosaardbeien met kleine, aromatische vruchtjes. De planten dragen meestal drie of vier jaar goed en maken uitlopers waarmee je ze makkelijk vermeerdert.",
  "en": "Strawberries are sweet, juicy and easy to grow, in the ground, in containers or even hanging baskets. There are summer-fruiting types with the largest fruit and a short, heavy crop, perpetual types with smaller fruit over a longer period, and alpine types with tiny, aromatic berries. Plants generally fruit well for around three or four years and produce runners that make them easy to propagate.",
  "src": [
   "https://www.rhs.org.uk/fruit/strawberries/grow-your-own"
  ]
 }
};
  const U = MV.util || {}; const LANGS = ['nl', 'en', 'de', 'fr', 'es'];
  const has = (s) => typeof s === 'string' && s.trim().length > 0;
  const isText = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && LANGS.some((l) => l in v);
  const emptyObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0;
  const I = MV.intros = { version: '2.9.4', data: DATA, filled: 0 };
  I.fill = function (list) {
    const S = MV.store; const crops = list || (S && S.crops) || []; let n = 0;
    crops.forEach((c) => {
      const d = c && DATA[c.id]; if (!d || c.enabled === false || c.user) return;
      if (c.intro != null && c.intro !== '' && !isText(c.intro) && !emptyObj(c.intro)) return;   // iets anders dan een tekstobject (bijv. gewone tekst): laten staan
      const cur = isText(c.intro) ? c.intro : {};
      ['nl', 'en'].forEach((l) => { if (!has(cur[l]) && has(d[l])) { cur[l] = d[l]; n++; const K = MV.kennis; if (K && K.filled) (K.filled[c.id] = K.filled[c.id] || []).push({ f: 'intro', l }); } });
      c.intro = cur;
    });
    I.filled += n; return n;
  };
  // koppelen: in de aanvul-ronde van kennis.js (als die er is), en los na het laden van de gewassen en bij elke weergave
  const K = MV.kennis; if (K && typeof K.run === 'function' && !K.run.__intros) { const o = K.run; K.run = function () { const r = o.apply(this, arguments); return (r || 0) + I.fill(); }; K.run.__intros = true; }
  const S0 = MV.store; if (S0 && typeof S0.loadPublic === 'function' && !S0.loadPublic.__intro) { const lp = S0.loadPublic; S0.loadPublic = async function () { const r = await lp.apply(this, arguments); try { I.fill(); } catch (e) { console.warn('intros', e); } return r; }; S0.loadPublic.__intro = true; }
  if (MV.onRender) MV.onRender(function () { try { I.fill(); } catch (e) { console.warn('intros', e); } });
  try { I.fill(); } catch (e) { /* ignore */ }
})();
