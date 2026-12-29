# Rebuilds src/js/dictionary.js from JMdict (EDRDG, CC BY-SA). You only need this to refresh the dictionary.
# 1. pip download jamdict-data --no-deps, unpack it, and unpack jamdict.db.xz inside it
# 2. python3 tools/build-dictionary.py path/to/jamdict.db
import sqlite3,re,json,collections,sys,os
SITE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
c=sqlite3.connect(sys.argv[1])
TECH={'computing','mathematics','physics','astronomy','chemistry','geology','architecture, building','engineering','aviation','electricity, elec. eng.','statistics','geometry','electronics','logic','crystallography','mechanical engineering','telecommunications'}
BAD={'archaism','obsolete term','obscure term','slang','vulgar expression or word','derogatory','Internet slang','manga slang','sensitive','full name of a particular person'}
def group(q):
    d=collections.defaultdict(list)
    for a,b in c.execute(q): d[a].append(b)
    return d
kj=group('select idseq,text from Kanji order by ID');kn=group('select idseq,text from Kana order by ID');se=group('select idseq,ID from Sense order by ID')
gl=group("select sid,text from SenseGloss where lang='eng' or lang='' or lang is null");pos=group('select sid,text from pos');fi=group('select sid,text from field');mi=group('select sid,text from misc')
pri=group('select k.idseq,p.text from KJP p join Kanji k on k.ID=p.kid');prk=group('select k.idseq,p.text from KNP p join Kana k on k.ID=p.kid')
kid=collections.defaultdict(set)
for t,s,p in c.execute('select k.text,k.idseq,p.text from KJP p join Kanji k on k.ID=p.kid'): kid[(s,t)].add(p)
KAN=re.compile('[\u4e00-\u9fff々]');KATA=re.compile('^[ァ-ヶー]+$')
ROW={'ru':'る','su':'す','ku':'く','u':'う','mu':'む','tsu':'つ','gu':'ぐ','bu':'ぶ','nu':'ぬ'}
rows={}
DROP={'Buddhism','food, cooking','sumo','baseball','mahjong','hanafuda','Shinto','shogi','martial arts','music','Christianity','horse-racing','trademark','botany','zoology','ornithology','entomology','sports'}
KEY=re.compile(r"\b(noise(?=;|$| \()|interrupt|oscillat\w*|motor(?=;|$)|electric motor|signal(?:l?ing)?(?= processing|;|$)|low.pass|software|hardware|firmware|database|compil(?:er|ation)|debug\w*|encrypt\w*|latency|bandwidth|electrode|electrolyte|battery|capacitor|resistor|insulat\w*|corrosion|wiring|solder\w*|pump|valve|piston|compressor|crankshaft|flange|gasket|lubricat\w*|radiat(?:or|ion)|magnetic|electromagnet\w*|optical|spectr\w+|catalyst|polymer|composite material|concrete|reinforc\w*|excavat\w*|power (?:consumption|supply|generation|output)|rotation(?:al)? speed|number of revolutions|temperature|crack(?= propagation|ing;)|fracture|deformation|displacement|cross.section|machine learning|neural network|artificial intelligence|programming|source code|operating system|stress(?= \(e)|strain(?= )|torque|turbulen\w*|laminar|velocity|acceleration|spacecraft|spaceship|satellites?|orbit\w*|rockets?|thrust\w*|propell\w+|propulsion|aircraft|aerodynamic\w*|airfoil|aerofoil|wing(?= )|inertia\w*|moment of|angular|kinetic|viscos\w+|vacuum|voltage|electric current|circuit|semiconductor|sensor|actuator|gyro\w*|control (?:system|theory|engineering)|feedback|equation|matrix|vector|differential|integral|coefficient|numerical|simulation|algorithm|tensile|elastic\w*|rigid\w*|stiffness|buckling|fatigue (?:fracture|failure)|weld\w*|alloy|machining|lathe|bearing(?= |;|$)|gear(?:s|ing)?(?=;|$| \()|turbine|nozzle|combust\w*|oxidi[sz]er|heat (?:transfer|conduct\w*|resist\w*|exchang\w*)|thermal|thermo\w*|frequency|vibration|resonance|damping|attenuation|wavelength|laser|antenna|telemetry|calibrat\w*|measuring instrument|trajectory|gravitation\w*|friction|specimen|blueprint|load(?:ing)? (?:test|capacity)|tolerance|quaternion|robot\w*|reaction force|momentum|collision|(?:fluid|solid|quantum|continuum|fracture|soil|flight|orbital|celestial|applied|structural) (?:mechanics|dynamics)|dynamics|mechanical|(?:electrical|aeronautical|aerospace|systems) engineering|space debris|solar (?:cell|panel|battery)|atmospheric pressure|specific gravity|density)\b",re.I)
for s in kn:
    P=[];F=set();senses=[];last=[]
    for i in se[s]:
        p=pos.get(i) or last;last=p;P+=p;F|=set(fi.get(i,[]))
        if not set(mi.get(i,[]))&BAD: senses.append((bool(set(fi.get(i,[]))&TECH),'; '.join(gl.get(i,[])[:3])))
    if not senses: continue
    P=set(P);typ='n'
    if 'Ichidan verb' in P: typ='1'
    elif 'adjective (keiyoushi)' in P: typ='i'
    else:
        for k,v in ROW.items():
            if f"Godan verb with '{k}' ending" in P or (k=='ku' and 'Godan verb - Iku/Yuku special class' in P): typ='5'
    if P<= {'expressions (phrases, clauses, etc.)','proverb'} or 'particle' in P and typ=='n': continue
    pr=set(pri.get(s,[]))|set(prk.get(s,[]))
    com=bool(pr&{'ichi1','news1','spec1','gai1'})
    if F and F<=DROP and not com: continue
    first=' / '.join(x[1] for x in senses[:2])
    tech=bool(KEY.search(senses[0][1])) or (senses[0][0] if com else bool(F&TECH) or bool(KEY.search(first)))
    whole=not P<={'suffix','prefix','counter','noun, used as a suffix','noun, used as a prefix','auxiliary','pronoun'}
    senses.sort(key=lambda x:-x[0] if tech and not com else 0)
    g=' / '.join(x[1] for x in senses[:2]);g=re.sub(r'\s+',' ',g)
    if len(g)>64: g=g[:62].rsplit(' ',1)[0].rstrip(';,/ ')+'…'
    forms=[t for t in kj.get(s,[]) if KAN.search(t)] or [t for t in kn[s] if KATA.match(t) and len(t)>1]
    for t in forms:
        if len(t)>14 or re.search('[Ａ-Ｚａ-ｚA-Za-z0-9０-９・、。]',t): continue
        own=bool(kid.get((s,t),set())&{'ichi1','news1','spec1','gai1'})
        r='' if KATA.match(t) else kn[s][0]
        score=(own,whole,com,len(pr),tech)
        L=len(t)
        if not com and not tech and (L>4 or typ=='5' and L>4 or not own and len(kj.get(s,[]))>3 and t not in kj[s][:2]): continue
        if tech and not com and L>9: continue
        if t in kj.get(s,[]) and kj[s].index(t)>3 and not own: continue
        if t not in rows or score>rows[t][0]: rows[t]=(score,r,typ,('t' if tech else '')+('c' if com else ''),g)
for t,r,g in [l.split('|') for l in '''定格電圧|ていかくでんあつ|rated voltage
消費電力|しょうひでんりょく|power consumption
周囲温度|しゅういおんど|ambient temperature
放熱板|ほうねつばん|heat sink
割り込み処理|わりこみしょり|interrupt handling
回転数|かいてんすう|rotational speed; rpm
スラスタ||thruster
スラスター||thruster
リアクションホイール||reaction wheel
モーメンタムホイール||momentum wheel
スライディングモード制御|スライディングモードせいぎょ|sliding mode control
有限要素法|ゆうげんようそほう|finite element method
姿勢決定|しせいけってい|attitude determination
反作用ホイール|はんさようホイール|reaction wheel
角運動量|かくうんどうりょう|angular momentum
慣性モーメント|かんせいモーメント|moment of inertia
軌道離脱|きどうりだつ|deorbiting
軌道上|きどうじょう|on-orbit
宇宙ごみ|うちゅうごみ|space debris
外乱トルク|がいらんトルク|disturbance torque
剛体|ごうたい|rigid body
目標値|もくひょうち|target value; setpoint
制御則|せいぎょそく|control law
制御器|せいぎょき|controller
推定値|すいていち|estimated value
試験片|しけんへん|test specimen
供試体|きょうしたい|test article; specimen
境界条件|きょうかいじょうけん|boundary condition
境界層|きょうかいそう|boundary layer
数値解析|すうちかいせき|numerical analysis
数値計算|すうちけいさん|numerical computation
搭載|とうさい|loading (on board); fitting; equipping'''.split('\n')]:
    rows.setdefault(t,(0,r,'n','t',g)); v=rows[t]; rows[t]=(v[0],v[1] or r,v[2],v[3] if 't' in v[3] else 't'+v[3],v[4])
for t,g in (('遅延','delay; latency'),('較正','calibration'),('発振','oscillation'),('雑音','noise'),('系','system')):
    if t in rows: v=rows[t]; rows[t]=(v[0],v[1],v[2],'t'+v[3].replace('t',''),g)
rows['外乱']=(0,'がいらん','n','t','disturbance (control); noise, interference')
for u in json.load(open(SITE+'/src/_data/units.json')):
    for q in u['words']:
        w=q['w']
        if u['level']=='N3' and w in rows:
            v=rows[w];rows[w]=(v[0],v[1],v[2],v[3] if 't' in v[3] else 't'+v[3],v[4])
out='\n'.join('\t'.join((t,v[1],v[2],v[3],v[4])) for t,v in sorted(rows.items()))
assert '`' not in out.replace('`',"'") ;out=out.replace('`',"'")
open(SITE+'/src/js/dictionary.js','w').write('// Japanese-English dictionary data: JMdict, © Electronic Dictionary Research and Development Group, CC BY-SA 4.0.\n// https://www.edrdg.org/edrdg/licence.html  Columns: word, reading, type, flags (t technical, c common), meaning.\nself.KANJINAUT_DICTIONARY='+json.dumps(out,ensure_ascii=False)+';\n')
print(len(rows))
