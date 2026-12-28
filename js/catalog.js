// Catálogo de carros que se veem em Portugal.
// Formato de cada modelo: "Nome [outros nomes separados por /] XN"
//   X = silhueta: h utilitário/compacto, s berlina/carrinha, u SUV/jipe/pickup, c coupé/desportivo, v monovolume/furgão
//   N = raridade nas ruas portuguesas: 1 comum, 2 incomum, 3 raro, 4 épico, 5 lendário
// A raridade mede a dificuldade de encontrar o carro, não o preço.
const RAW = `
Abarth: 500 [595/695/500e/600e] c2; 124 Spider c4; Punto [grande punto/punto evo] h3
Alfa Romeo: MiTo h2; Giulietta h2; 147 h1; 156 s2; 159 s2; 166 s3; 145 [146] h3; GT c3; Brera c3; Spider c3; GTV c3; 4C c4; Giulia s2; Stelvio u2; Tonale u2; Junior [milano] u2; 75 s4; 33 h4; Alfasud h4
Alpine: A110 c4; A290 h3; A390 u4; A310 c5
Aston Martin: Vantage c4; DB9 c4; DB11 c4; DB12 c4; DBS [dbs superleggera] c4; DBX u4; Rapide s4; Vanquish c5; Valkyrie c5; Valhalla c5
Audi: A1 h1; A2 h3; A3 [s3/rs3] h1; A4 [s4/rs4] s1; A5 [s5/rs5] c1; A6 [s6/rs6] s1; A7 [s7/rs7] s2; A8 [s8] s3; Q2 [sq2] u1; Q3 [rs q3/rsq3] u1; Q4 e-tron u2; Q5 [sq5] u1; Q6 e-tron [sq6 e tron] u2; Q7 [sq7] u2; Q8 [sq8/rs q8/rsq8] u2; Q8 e-tron [e tron/sq8 e tron] u2; e-tron GT [rs e tron gt] s3; TT [tts/tt rs] c2; R8 c4; 80 [90/coupe/cabriolet] s3; 100 [200] s3; Quattro [ur quattro/sport quattro] c5
Bentley: Continental GT [continental] c4; Flying Spur s4; Bentayga u4; Mulsanne s5; Arnage s5
BMW: Série 1 h1; Série 2 c1; Série 2 Active Tourer [serie 2 gran tourer/2 series active tourer/active tourer/gran tourer] v1; Série 3 [m3] s1; Série 4 [m4] c1; Série 5 [m5] s1; Série 6 [m6] c3; Série 7 s2; Série 8 [m8] c3; X1 u1; X2 u1; X3 u1; X4 u2; X5 u1; X6 u2; X7 u3; XM u4; Z3 c2; Z4 c2; Z1 c5; Z8 c5; i3 h2; i4 s2; i5 s2; i7 s3; i8 c4; iX u3; iX1 u2; iX2 u3; iX3 u2; 2002 [1602/1502/02 series/serie 02] s4; E9 [3 0 cs/3 0 csl/2800 cs] c5; Isetta h5
Bugatti: Veyron c5; Chiron c5; Divo c5; Tourbillon c5; EB110 [eb 110] c5
BYD: Dolphin h1; Dolphin Surf [seagull] h1; Atto 2 u1; Atto 3 u1; Seal s1; Seal U u1; Sealion 7 u2; Han s3; Tang u3
Chevrolet: Matiz h2; Spark h2; Aveo h2; Kalos h2; Lacetti h2; Cruze s2; Captiva u2; Trax u3; Orlando v3; Camaro c4; Corvette [corvette stingray] c4
Chrysler: Voyager [grand voyager] v2; PT Cruiser h3; 300C [300] s3; Crossfire c4; Neon s4
Citroën: C1 h1; C2 h1; C3 h1; C3 Aircross u1; C3 Picasso v2; C3 Pluriel [pluriel] c3; C4 [e c4/c4 x] h1; C4 Cactus u1; C4 Picasso [c4 spacetourer/grand c4 picasso/grand c4 spacetourer/xsara picasso] v1; C4 Aircross u3; C5 s1; C5 Aircross u1; C5 X s2; C6 s4; C8 v3; Ami h2; Berlingo v1; Jumpy [spacetourer] v1; Jumper v1; Nemo v2; Saxo h1; Xsara h1; AX h2; ZX h3; BX h3; XM s4; Xantia s2; CX s4; GS [gsa] h4; SM c5; DS [ds 19/ds 21/ds 23/id/id 19/id 20] s4; Traction Avant [11/15/11cv] s5; 2CV [2cv6/2cv4/2 cv] h3; Dyane h3; Méhari [e mehari] u4; Visa h4; LNA h5; C15 v2; C25 v3; HY [h van/type h] v4
Cupra: Ateca u2; Formentor u1; Leon [leon st] h1; Born h2; Tavascan u2; Terramar u2
Dacia: Sandero [sandero stepway/stepway] h1; Logan [logan mcv] s1; Duster u1; Jogger v1; Spring h1; Lodgy v2; Dokker v1; Bigster u1
Daewoo: Matiz h2; Lanos h3; Nubira s3; Kalos h3
Daihatsu: Terios u3; Sirion h3; Cuore h3; Copen c4; Feroza u4
DS: DS 3 [3] h1; DS 3 Crossback [3 crossback/ds 3 e tense] u2; DS 4 [4] h2; DS 5 [5] h2; DS 7 [7/7 crossback/ds 7 crossback] u2; DS 9 [9] s4; N°8 [ds 8/no 8/n 8] u3
Ferrari: Roma [roma spider] c4; Amalfi c5; Portofino c4; California [california t] c4; 296 [296 gtb/296 gts] c4; 488 [488 gtb/488 pista/488 spider] c4; 458 [458 italia/458 spider] c4; F430 c4; 360 [360 modena] c4; F355 [355] c5; 348 c5; Testarossa [512 tr] c5; 328 [308] c5; F8 [f8 tributo/f8 spider] c4; SF90 [sf90 stradale] c4; 812 [812 superfast/812 gts] c4; 12Cilindri c5; F12 [f12berlinetta] c5; 599 c5; 550 [575] c5; 612 [612 scaglietti] c5; FF c4; GTC4Lusso c4; Purosangue u4; F40 c5; F50 c5; Enzo c5; LaFerrari c5; F80 c5
Fiat: 500 [500e/500c/nuova 500/cinquecento 500] h1; 500L v2; 500X u1; 600 [600e] u1; Panda [grande panda] h1; Punto [grande punto/punto evo] h1; Tipo h1; Bravo h2; Stilo h2; Uno h2; Cinquecento h2; Seicento h2; Brava [marea] h3; Multipla v3; Doblo v1; Fiorino [qubo] v1; Ducato v1; Scudo [ulysse] v2; Idea v3; Croma s3; Barchetta c4; Coupé [coupe] c4; 124 [124 spider] c4; X1/9 [x1 9/x19] c4; 126 h4; 127 h3; 128 s4; 131 s4; 850 c4; Topolino [500 topolino] h3; Ritmo h4
Ford: Fiesta h1; Focus h1; Ka [ka plus] h1; Puma u1; Kuga u1; EcoSport u2; Mondeo s1; Fusion h2; C-Max [grand c max] v1; B-Max v2; S-Max v2; Galaxy v2; Escort h2; Sierra s3; Capri c3; Cortina [taunus] s4; Anglia s5; Orion s3; Scorpio [granada] s4; Probe c4; Cougar c4; StreetKa c4; Mustang c3; Mustang Mach-E [mach e] u2; Explorer u2; Edge u3; Ranger u1; Transit [transit custom] v1; Transit Connect [tourneo connect] v1; Transit Courier [tourneo courier] v1; Model T h5; GT [gt40] c5
Honda: Civic h1; Jazz h1; CR-V u1; HR-V u1; Accord s2; e h3; e:Ny1 [e ny1] u3; ZR-V u3; Insight s3; FR-V v3; Prelude c4; CRX [cr x/civic crx/del sol] c3; CR-Z c3; Integra c4; Legend s4; S2000 c4; NSX c5; Concerto s4
Hyundai: i10 h1; i20 h1; i30 h1; i40 s2; Kona u1; Bayon u1; Tucson u1; Santa Fe u1; ix35 u1; ix20 v2; Getz h1; Atos h2; Accent h2; Elantra s3; Coupé [coupe/tiburon] c2; Matrix v2; Veloster c3; Terracan u3; Galloper u3; Ioniq s2; Ioniq 5 u2; Ioniq 6 s3; Ioniq 9 u3; Inster h2; H-1 [h1/starex/staria] v2; Nexo u5; H100 v2
Jaguar: XF s2; XE s2; XJ [xjr/xj6/xj8] s3; X-Type s2; S-Type s3; F-Type c3; XK [xk8/xkr] c3; XJS [xj s] c4; F-Pace u2; E-Pace u2; I-Pace u2; E-Type c5; Mark 2 [mk2/mk 2] s5; XJ220 c5
Jeep: Renegade u1; Compass u1; Avenger u1; Cherokee u2; Grand Cherokee u2; Wrangler u2; CJ [cj 5/cj 7] u4; Willys [mb/cj 2a] u4; Commander u3; Patriot u4; Gladiator u4
Kia: Picanto h1; Rio h1; Ceed [cee d/xceed/proceed/pro cee d] h1; Stonic u1; Sportage u1; Sorento u2; Niro u1; Soul u2; Venga v2; Carens v2; Carnival v3; Optima s2; Stinger s3; EV2 u2; EV3 u1; EV4 h2; EV5 u2; EV6 u2; EV9 u3; Magentis s4
Koenigsegg: Agera c5; Regera c5; Jesko c5; Gemera c5; CCX [ccr/cc8s] c5
Lamborghini: Huracán c4; Urus u4; Aventador c4; Revuelto c4; Temerario c4; Gallardo c4; Murciélago c5; Diablo c5; Countach c5; Miura c5
Lancia: Ypsilon [y] h2; Delta [delta integrale/delta hf] h3; Musa v3; Thesis s5; Thema s4; Lybra s3; Kappa s4; Phedra v3; Fulvia c5; Stratos c5; Beta c5; Dedra s4
Land Rover: Defender [series/serie i/serie ii/serie iii/series i/series ii/series iii/90/110] u2; Discovery u2; Discovery Sport u2; Freelander u2; Range Rover u2; Range Rover Sport u2; Range Rover Evoque [evoque] u1; Range Rover Velar [velar] u2
Lexus: CT h2; IS s2; ES s3; GS s3; LS s4; UX u2; NX u2; RX u2; LBX u2; RZ u3; RC c4; LC c4; SC c4; LFA c5
Lotus: Elise c4; Exige c4; Evora c4; Emira c4; Esprit c5; Europa c5; Elan c5; Eletre u4; Emeya s5; Seven [super seven] c5
Maserati: Ghibli s3; Levante u3; Quattroporte s4; GranTurismo c4; GranCabrio c4; Grecale u3; MC20 [mcpura] c5; 3200 GT [coupe/spyder/4200] c4; Biturbo [222] c5
Mazda: Mazda2 [2] h1; Mazda3 [3] h1; Mazda5 [5] v2; Mazda6 [6/6e] s1; MX-5 [miata] c2; MX-30 u2; CX-3 u1; CX-30 u1; CX-5 u1; CX-60 u2; CX-7 u3; CX-80 u3; 121 h3; 323 h2; 626 s3; RX-7 c5; RX-8 c3; MX-3 c4; Premacy v3; BT-50 [b2500/b series] u2
McLaren: 540C [570s/570gt/600lt] c4; 650S [mp4 12c/12c/675lt] c4; 720S [765lt] c4; 750S c4; Artura c4; GT [gts] c4; Senna c5; P1 c5; W1 c5; F1 c5
Mercedes-Benz: Classe A h1; Classe B v1; Classe C [190/190e] s1; Classe E [w123/w124/200 d/240 d/300 d/230 e/300 e] s1; Classe S [s 63/s 500] s2; Classe G u3; Classe R v4; Classe V [vito/viano/eqv] v1; Classe X u3; Classe T [citan] v1; Sprinter v1; CLA c1; CLS c2; CLK c2; CLC c3; CLE c2; CL c4; SLK [slc] c2; SL [300 sl/280 sl/500 sl] c3; SLS [sls amg] c5; SLR McLaren [slr] c5; AMG GT [gt] c4; GLA u1; GLB u2; GLC u1; GLE [ml/classe m] u2; GLK u2; GLS [gl] u3; EQA u1; EQB u2; EQC u3; EQE [eqe suv] s2; EQS [eqs suv] s3; Pagode [230 sl/250 sl/w113] c5; Ponton [180/190 sl] s5; Heckflosse [fintail/w110/w111] s5
MG: ZS [ehs/hs] u1; MG3 [3] h1; MG4 [4] h1; MG5 [5] s2; Marvel R u3; Cyberster c4; MGF [f/tf] c3; MGB [b/mgb gt] c4; Midget c5; MGA [a] c5
Mini: Mini [cooper/hatch/one/john cooper works/3 door/5 door/hardtop/cabrio/convertible] h1; Clubman s2; Countryman u1; Paceman u3; Coupé [roadster/coupe] c3; Aceman u2; Mini clássico [classic mini/austin mini/morris mini/minor/mini minor/moke] h3
Mitsubishi: Colt h1; Space Star h1; ASX u1; Outlander u1; Eclipse Cross u2; Lancer [lancer evolution/evo] s2; Carisma s3; Galant s4; Pajero [montero/shogun/pajero sport/pajero pinin] u2; L200 [triton] u1; Space Wagon v4; 3000 GT [gto] c5; Eclipse c4; i-MiEV h3; Canter v2; Grandis v3
Nissan: Micra h1; Qashqai [dualis] u1; Juke u1; X-Trail u1; Note v1; Leaf h1; Ariya u2; Pulsar h2; Almera h2; Primera s2; Sunny h3; Murano u3; Pathfinder u2; Patrol u2; Terrano [terrano ii] u2; Navara u1; Cube h5; Pixo h3; 350Z c3; 370Z c4; GT-R c4; Skyline c5; 200SX [silvia] c4; 300ZX c5; Townstar [nv200/nv250/kubistar] v2; Primastar [nv300] v2; NV400 [interstar] v2; Cabstar v3
Opel: Corsa h1; Astra h1; Mokka [mokka x] u1; Crossland [crossland x] u1; Grandland [grandland x] u1; Frontera u2; Insignia s1; Vectra s1; Zafira v1; Meriva v1; Adam h2; Karl h2; Agila h2; Tigra c3; Calibra c3; Speedster c5; Cascada c4; Antara u2; Ampera s4; Signum s4; Omega s3; Kadett h3; Manta c4; Ascona s4; GT c5; Rekord s4; Commodore s5; Combo v1; Vivaro v1; Movano v2; Rocks-e [rocks electric] h3
Pagani: Zonda c5; Huayra c5; Utopia c5
Peugeot: 107 h1; 108 h1; 106 h1; 205 h2; 206 h1; 207 h1; 208 h1; 306 h1; 307 h1; 308 h1; 309 h3; 405 s2; 406 s2; 407 s2; 408 s2; 508 s1; 605 s4; 607 s3; 1007 v3; 2008 u1; 3008 u1; 4007 u3; 4008 u3; 5008 u1; 806 v3; 807 v2; RCZ c3; Partner [rifter] v1; Bipper v2; Expert [traveller] v1; Boxer v1; iOn h4; 104 h4; 203 s5; 204 s5; 304 s4; 404 s4; 504 s4; 505 s4
Polestar: Polestar 2 [2] s2; Polestar 3 [3] u3; Polestar 4 [4] u3; Polestar 1 [1] c5
Porsche: 911 [carrera/930/964/993/996/997/991/992/911 turbo/911 gt3] c3; Cayman [718 cayman/718] c3; Boxster [718 boxster/718 spyder] c3; Cayenne u2; Macan u2; Panamera s2; Taycan s2; 944 c4; 924 c4; 928 c5; 968 c5; 914 c5; 356 c5; 959 c5; Carrera GT c5; 918 [918 spyder] c5
Renault: Clio h1; Captur u1; Mégane h1; Mégane E-Tech [megane e tech electric] h1; Scénic [grand scenic/megane scenic/scenic e tech] v1; Twingo h1; Zoe h1; Kadjar u1; Austral u1; Arkana u1; Symbioz u1; Rafale u3; Espace [grand espace] v2; Laguna s1; Talisman s2; Fluence s2; Koleos u2; Modus [grand modus] v1; Wind c4; Avantime c5; Vel Satis h5; Safrane s4; Twizy h3; Kangoo [express] v1; Trafic v1; Master v1; Renault 4 [4/r4/4l/r 4/4 e tech] h3; Renault 5 [5/r5/r 5/super 5/supercinco/5 e tech/super cinco] h2; Renault 6 [6/r6] h5; Renault 8 [8/r8/10/r10] s5; Renault 9 [9/r9/11/r11] s4; Renault 12 [12/r12] s4; Renault 16 [16/r16] h5; Renault 19 [19/r19] h3; Renault 21 [21/r21] s4; Renault 25 [25/r25] h5; 4CV [4 cv] s5; Dauphine s5; Fuego c5
Rolls-Royce: Ghost s5; Phantom s5; Wraith c5; Dawn c5; Cullinan u4; Spectre c5; Silver Shadow s5
Rover: 25 [mg zr/200/streetwise] h2; 45 [400/mg zs] s3; 75 [mg zt] s3; 100 [metro] h3; 600 s4; 800 s5; P6 [2000/3500] s5
Saab: 9-3 [900] s3; 9-5 s3; 9000 s4; 99 s5; 96 s5
SEAT: Ibiza h1; León h1; Arona u1; Ateca u1; Tarraco u2; Altea [altea xl] v1; Toledo s2; Exeo s2; Mii h2; Arosa h2; Córdoba s2; Alhambra v2; Marbella h3; Inca v3; Ronda h5; Malaga s5; 600 h4; 127 h4
Škoda: Fabia h1; Octavia s1; Superb s1; Scala h1; Rapid s2; Citigo h2; Kamiq u1; Karoq u1; Kodiaq u2; Enyaq u2; Elroq u2; Yeti u2; Roomster v3; Felicia h3; Favorit h4
Smart: Fortwo [city coupe/eq fortwo] h1; Forfour [eq forfour] h1; Roadster c4; #1 [1] u2; #3 [3] u3; #5 [5] u3; Crossblade c5
Ssangyong: Tivoli u3; Korando u3; Rexton u3; Kyron u3; Rodius v4; Musso u3; Actyon u4
Subaru: Impreza [wrx/impreza wrx/wrx sti] s3; Forester u2; Outback s3; Legacy s3; XV [crosstrek] u3; Justy h3; Levorg s4; BRZ c4; SVX c5; Solterra u4
Suzuki: Swift h1; Ignis h2; Baleno h2; Vitara [grand vitara/e vitara] u1; S-Cross [sx4 s cross] u2; SX4 h2; Jimny u2; Samurai [sj410/sj413] u2; Alto h2; Celerio h2; Splash h2; Liana s3; Wagon R [wagon r plus] h2; Swace s4; Across u4; Cappuccino c5
Tesla: Model 3 s1; Model Y u1; Model S s2; Model X u3; Roadster c5; Cybertruck u5
Toyota: Yaris [gr yaris] h1; Yaris Cross u1; Corolla [gr corolla] h1; Corolla Cross u2; Auris h1; Aygo h1; Aygo X u1; C-HR u1; RAV4 u1; Avensis s1; Prius s1; Prius+ [prius plus/prius v] v2; Camry s3; Mirai s4; bZ4X u2; Highlander u3; Land Cruiser [prado/land cruiser prado] u2; Hilux u1; Verso [corolla verso/avensis verso] v1; Urban Cruiser u2; iQ h3; Starlet h2; Carina [carina e/carina ii] s3; Celica c3; MR2 c4; Supra [gr supra] c4; GT86 [gr86/86] c4; Paseo c4; Previa v3; Dyna v2; Hiace v1; Proace [proace verso] v1; Proace City v1; 2000GT c5; Corona s5
UMM: Alter [alter ii/alter turbo] u3; Cournil u5
Volkswagen: Golf h1; Golf Plus [golf sportsvan/sportsvan] v2; Polo h1; up! [up/e up] h1; Lupo h2; Fox h2; Passat [passat cc] s1; Arteon s2; CC s2; Jetta [bora/vento] s2; Phaeton s4; T-Roc u1; T-Cross u1; Taigo u1; Tiguan [tiguan allspace] u1; Touareg u2; Tayron u2; Touran v1; Sharan v2; Scirocco c2; Eos c3; Corrado c4; ID.3 h1; ID.4 u1; ID.5 u2; ID.7 s2; ID. Buzz v3; Caddy v1; Transporter [t4/t5/t6/multivan/caravelle/california] v1; Crafter v1; Amarok u2; New Beetle [beetle] h2; Carocha [fusca/kafer/type 1/carroca/carrocas/escarabajo] h3; Pão de Forma [t1/t2/t3/type 2/kombi/bulli/pao de forma/transporter t1/transporter t2] v4; Karmann Ghia c5; 181 [thing] u5; Derby s5
Volvo: XC40 [ex40] u1; C40 [ec40] u2; XC60 u1; XC90 u2; EX30 u1; EX90 u4; V40 h1; V50 s1; V60 s1; V70 s2; V90 [cross country] s2; S40 s2; S60 s2; S80 s3; S90 s3; C30 h2; C70 c3; 850 s3; 240 [244/245] s4; 740 [760/940/960] s4; 480 c5; 440 [460] s4; Amazon [120/121/122] s5; P1800 c5; ES90 s4
`;

export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, ' ').trim();

// As chaves guardadas usam os nomes portugueses, por isso só muda o nome que se mostra
const ENGLISH = { 'Mini clássico': 'Classic Mini', Carocha: 'Classic Beetle', 'Pão de Forma': 'Classic Bus', Pagode: 'SL Pagoda' };
const english = (n) => ENGLISH[n] || n.replace(/^Série (\d)/, '$1 Series').replace(/^Classe ([A-Z])$/, '$1-Class');

export const BRANDS = RAW.trim().split('\n').map((line) => {
  const at = line.indexOf(':');
  const make = line.slice(0, at);
  const models = line.slice(at + 1).split(';').map((t, i) => {
    const m = t.trim().match(/^(.+?)(?: \[(.+)\])? ([hsucv])([1-5])$/);
    if (!m) throw new Error('Catálogo inválido: ' + make + ' ' + t);
    return { make, name: english(m[1]), n: i + 1, key: norm(make) + '|' + norm(m[1]), shape: m[3], rarity: +m[4],
      names: [m[1], english(m[1]), ...(m[2] ? m[2].split('/') : [])].map(norm).filter((x, k, l) => l.indexOf(x) === k) };
  });
  return { make, id: norm(make), models };
});

export const MODELS = BRANDS.flatMap((b) => b.models);
export const BY_KEY = new Map(MODELS.map((m) => [m.key, m]));
export const RARITY = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
