// Which experiment fits which lesson. One line per lesson: grades | English | Georgian | experiments, best one first. The order inside a grade is the order of the list.
// Grades: G = 1 to 6, 7 … 12, A = any grade. Sources: national curriculum guide for biology (7–9) and the ministry's standard for 10–12, teacher's books for chemistry (2021, 2022) and physics (2021, 2023), maths book for grade 8 (2020), exam programmes 2026.
// Grades 1–6 follow the US standards, because they are more detailed there. A teacher of each subject should check this list.
const RAW = { Chemistry: `
G|Sorting materials by what they are like|მასალების დახარისხება თვისებებით|melt
G|Changes that go back, and changes that do not|შექცევადი და შეუქცევადი ცვლილებები|melt ice
G|Knowing a substance by its properties|ნივთიერების ამოცნობა თვისებებით|ink rainbow
G,9|Mass stays the same|მასის მუდმივობა|fizz
8|Signs of a chemical reaction|ქიმიური რეაქციის ნიშნები|gold foam rainbow
8|Mixtures and how to separate them|ნარევები და მათი დაყოფა|sift ink
8|Solid, liquid and gas|ნივთიერების აგრეგატული მდგომარეობა|ice jar
8|Elements, symbols, formulas and valence|ელემენტები, სიმბოლოები, ფორმულები და ვალენტობა|mol
8|What water is made of|წყლის შედგენილობა|rocket
8|Air, oxygen and burning|ჰაერი, ჟანგბადი და წვა|fire pond
8,11|What dissolves, and how much|ხსნადობა|gold
8,11|How strong is a solution|ხსნარის კონცენტრაცია|match
8,10|Periodic table: families of elements|პერიოდული სისტემა: ელემენტთა ოჯახები|race
9|Oxides|ოქსიდები|fire
9|Bases and amphoteric hydroxides|ფუძეები და ამფოტერული ჰიდროქსიდები|garden rainbow
9,11|Acids and pH|მჟავები და pH|rainbow
9|Salts and how the classes are linked|მარილები და კლასებს შორის კავშირი|garden silver gold
9,11|Neutralising and titration|ნეიტრალიზაცია და გატიტვრა|drop rainbow
9,10|Types of reactions|რეაქციების ტიპები|silver rocket gold foam
9|The mole and molar mass|მოლი და მოლური მასა|mole
9|Calculating from equations|გამოთვლები რეაქციის ტოლობით|fizz rocket
9|Gas volume and gas laws|აირის მოცულობა და აირების კანონები|can fizz jar
9|Oil, gas and alkanes|ნავთობი, ბუნებრივი აირი და ალკანები|oil
9|Alkenes and alkynes: the double bond|ალკენები და ალკინები: ორმაგი ბმა|oil
9|Organic molecules, isomers and benzene|ორგანული მოლეკულები, იზომერები და ბენზოლი|mol
9|Alcohols, aldehydes and ketones|სპირტები, ალდეჰიდები და კეტონები|mirror
9|Carboxylic acids, esters, fats and soap|კარბონმჟავები, ესტერები, ცხიმები და საპონი|perf
9|Polymers and plastics|პოლიმერები და პლასტმასა|nylon
9|Pollution and acid rain|დაბინძურება და მჟავა წვიმა|rain
10|Atoms, isotopes and electron shells|ატომი, იზოტოპები და ელექტრონული შრეები|atom flame
10|Light and atoms: flame tests|სინათლე და ატომები: ალის შეფერვა|flame
10|Chemical bonds and crystals|ქიმიური ბმა და კრისტალები|salt town
10|Forces between molecules, hydrogen bonds|მოლეკულათშორისი ძალები, წყალბადური ბმა|drops ink
10|Reactions that give or take heat|ეგზოთერმული და ენდოთერმული რეაქციები|pack ice foam
10|Speed of reactions|რეაქციის სიჩქარე|clock
10|Catalysts|კატალიზატორები|foam
10|Chemical equilibrium|ქიმიური წონასწორობა|tug
11|Ions in water, which liquids conduct|ელექტროლიტური დისოციაცია|town
11|Hydrolysis of salts and buffers|მარილების ჰიდროლიზი და ბუფერული ხსნარები|drop
11|Redox and the row of metals|ჟანგვა-აღდგენა და ლითონთა აქტიურობის რიგი|silver
11|Batteries|გალვანური ელემენტი|fruit
11|Electrolysis|ელექტროლიზი|fruit rocket
11|Metals of groups 1 and 2|I და II ჯგუფის ლითონები|race hard
11|Hard water|წყლის სიხისტე|hard
11|Carbon, sulfur and nitrogen compounds|ნახშირბადის, გოგირდისა და აზოტის ნაერთები|rain rainbow
12|For the exam: sugar, starch and cellulose|გამოცდისთვის: შაქარი, სახამებელი და ცელულოზა|food clock
12|For the exam: amino acids and proteins|გამოცდისთვის: ამინომჟავები და ცილები|food
12|For the exam: acids, esters, fats and soap|გამოცდისთვის: მჟავები, ესტერები, ცხიმები და საპონი|perf mirror`, Physics: `
G|Pushes and pulls|ბიძგი და წევა|laws
G|Movement that repeats|განმეორებადი მოძრაობა|dance
G|Everything is made of tiny particles|ყველაფერი პაწაწინა ნაწილაკებისგან შედგება|jar bottle
G|Warm sun, cool shade|თბილი მზე, გრილი ჩრდილი|peng
G|Light, shadow and how we see|სინათლე, ჩრდილი და მხედველობა|shad light
G|Day and night, seasons, moon and eclipses|დღე და ღამე, წელიწადის დრონი, მთვარე და დაბნელება|shad
G|Magnets work without touching|მაგნიტი შეუხებლად მოქმედებს|train
G|Energy changes its form|ენერგია ფორმას იცვლის|crazy coaster fruit
G|Sending messages with light and sound|შეტყობინება სინათლითა და ბგერით|radio
7|Speed and graphs of motion|სიჩქარე და მოძრაობის გრაფიკები|walk
7|Mass, volume and density|მასა, მოცულობა და სიმკვრივე|ship
7|Gravity and weight|სიმძიმის ძალა და წონა|throw
7|Pressure in solids and liquids|წნევა მყარ სხეულებსა და სითხეებში|ship
7|Air pressure|ატმოსფერული წნევა|jar can
7,9|Floating and Archimedes’ law|ცურვა და არქიმედეს კანონი|ship
7|Particles always move: diffusion|ნაწილაკების მოძრაობა: დიფუზია|bottle jar
8|Work and power|მუშაობა და სიმძლავრე|lift
8|Levers, pulleys and simple machines|ბერკეტი, ჭოჭონაქი და მარტივი მექანიზმები|lift
8|Energy of height and motion|პოტენციური და კინეტიკური ენერგია|coaster
8|Energy changes its form|ენერგიის გარდაქმნა|crazy coaster fruit
8|How heat travels: touch, flow and rays|თბოგადაცემა: თბოგამტარობა, კონვექცია, გამოსხივება|peng
8|Amount of heat and heat balance|სითბოს რაოდენობა და სითბური ბალანსი|pack peng
8|Melting, boiling and their graphs|დნობა, დუღილი და მათი გრაფიკები|peng melt ice jar
8|Things grow when they get warm|სითბური გაფართოება|balloon
8|Heat engines|სითბური ძრავები|crazy
9|Directions, and adding two movements|ვექტორები და მოძრაობათა შეკრება|walk
9|Speeding up and free fall|აჩქარება და თავისუფალი ვარდნა|throw walk
9|Throwing at an angle|კუთხით გასროლილი სხეულის მოძრაობა|throw
9|Moving in a circle|წრეწირზე მოძრაობა|spin coaster
9|First law: things keep going|ნიუტონის პირველი კანონი|laws
9|Second law: force, mass, acceleration|ნიუტონის მეორე კანონი|laws
9|Third law: every push has a partner|ნიუტონის მესამე კანონი|laws rocket
9|Weightlessness, orbits and satellites|უწონადობა, ორბიტა და თანამგზავრები|throw
9|Springs and Hooke’s law|დრეკადობის ძალა და ჰუკის კანონი|bungee
9|Friction|ხახუნის ძალა|slope
9|Slopes, and things tied together|დახრილი სიბრტყე და ბმული სხეულები|slope
9|Momentum and collisions|იმპულსი და დაჯახება|bump
9|Energy and work|ენერგია და მუშაობა|coaster lift
9|Balance and centre of gravity|წონასწორობა და სიმძიმის ცენტრი|lift
10|Electric charge and Coulomb’s law|ელექტრული მუხტი და კულონის კანონი|spark golf
10|Electric field and voltage|ელექტრული ველი და ძაბვა|golf spark
10|Capacitors|კონდენსატორები|golf
10|Current, resistance and Ohm’s law|დენი, წინაღობა და ომის კანონი|circ fruit
10|Series and parallel circuits|მიმდევრობითი და პარალელური შეერთება|circ
10|Batteries: EMF and inner resistance|დენის წყარო: ემძ და შიგა წინაღობა|circ fruit
10|Electric work, power and heating|დენის მუშაობა, სიმძლავრე და სითბური მოქმედება|circ
10|Current in liquids, gases and semiconductors|დენი სითხეებში, აირებსა და ნახევარგამტარებში|town spark solar
11|Swinging: pendulum and spring|რხევა: ქანქარა და ზამბარა|dance bungee
11|Waves: length, frequency and speed|ტალღა: სიგრძე, სიხშირე და სიჩქარე|ripple sand
11|Sound: pitch, loudness, speed and echo|ბგერა: სიმაღლე, ხმამაღლობა, სიჩქარე და ექო|sand ripple jar
11|Resonance and standing waves|რეზონანსი და მდგარი ტალღა|sand
11|Interference and diffraction|ინტერფერენცია და დიფრაქცია|ripple
11|Shadow and half-shadow|ჩრდილი და ნახევარჩრდილი|shad
11|Reflection and mirrors|არეკვლა და სარკეები|maze
11|Refraction and colours of light|გარდატეხა და სინათლის ფერები|light maze
11|Lenses, the eye and glasses|ლინზები, თვალი და სათვალე|maze sense
11|Magnetic field, compass and Earth|მაგნიტური ველი, კომპასი და დედამიწა|aurora train
11|Motors: force on a wire|ელექტროძრავა: ძალა დენიან გამტარზე|crank
11|Force on flying charges|ლორენცის ძალა|aurora
11|Induction and generators|ინდუქცია და გენერატორი|crank
11|Alternating current, transformers, power lines|ცვლადი დენი, ტრანსფორმატორი, გადამცემი ხაზები|crank
11|Electromagnetic waves: from radio to X-rays|ელექტრომაგნიტური ტალღები: რადიოდან რენტგენამდე|radio light
12|Flowing water and air|სითხისა და აირის დინება|balloon
12|Gas laws|აირების კანონები|can jar
12|First law of thermodynamics, heat engines|თერმოდინამიკის პირველი კანონი, სითბური ძრავები|crazy
12|Surface tension, humidity and dew|ზედაპირული დაჭიმულობა, ტენიანობა და ნამი|drops bottle
12|Inside the atom, and light from atoms|ატომის აგებულება და გამოსხივება|ruther atom flame
12|Photoelectric effect|ფოტოეფექტი|solar
12|Radioactivity and half-life|რადიოაქტიურობა და ნახევარდაშლა|cloud ruther
12|Splitting and joining nuclei|ბირთვის დაყოფა და სინთეზი|ruther cosmos
12|Elementary particles|ელემენტარული ნაწილაკები|cosmos cloud
12|Planets and their gravity|პლანეტები და მათი მიზიდულობა|throw
12|Stars, galaxies and the Big Bang|ვარსკვლავები, გალაქტიკები და დიდი აფეთქება|cosmos`, Biology: `
G|What plants need to grow|რა სჭირდება მცენარეს ზრდისთვის|meadow pond
G|Animal groups and how they live|ცხოველთა ჯგუფები და მათი ცხოვრება|parade
G|Life cycles|სასიცოცხლო ციკლი|parade meadow
G|Our five senses|ჩვენი შეგრძნებები|sense
G|Clean hands and germs|სუფთა ხელები და მიკრობები|germs
G|Bones and muscles|ძვლები და კუნთები|move
7|Microorganisms: bacteria and viruses|მიკროორგანიზმები: ბაქტერიები და ვირუსები|battle germs
7|Fungi and yeast|სოკოები და საფუარი|yeast
7|Plants: growth, water and pollination|მცენარეები: ზრდა, წყალი და დამტვერვა|meadow
7|Plants: photosynthesis|მცენარეები: ფოტოსინთეზი|pond
7|Animals: groups and adaptation|ცხოველები: ჯგუფები და შეგუება|parade
7|Life cycles|სასიცოცხლო ციკლი|parade meadow
8|From cell to organ to body|სიცოცხლის ორგანიზაციის დონეები: უჯრედიდან ორგანიზმამდე|city
8|Bones, joints and muscles|საყრდენ-მამოძრავებელი სისტემა|move
8|Food and digestion|კვება და საჭმლის მონელება|lunch food
8|Heart and blood|გული და სისხლის მიმოქცევა|heart
8|Lungs and breathing|ფილტვები და სუნთქვა|breath
8|Staying healthy: hygiene, immunity, vaccines|ჯანმრთელობა: ჰიგიენა, იმუნიტეტი, აცრა|battle germs
9|Nerves and reflexes|ნერვული სისტემა და რეფლექსი|reflex
9|Hormones, kidneys and balance in the body|ჰორმონები, თირკმელი და ჰომეოსტაზი|steady
9|Sense organs|შეგრძნების ორგანოები|sense
9|Human reproduction and development|ადამიანის გამრავლება და განვითარება|baby
9|Cell metabolism: photosynthesis and respiration|უჯრედის მეტაბოლიზმი: ფოტოსინთეზი და სუნთქვა|pond yeast
9|Species and population|სახეობა და პოპულაცია|island
10|Cell biology: parts of the cell, osmosis|უჯრედის ბიოლოგია: ორგანოიდები და ოსმოსი|city
10|DNA and how proteins are made|დნმ და ცილის სინთეზი|printer dna
10|Cell division: mitosis and meiosis|უჯრედის გამრავლება: მიტოზი და მეიოზი|split
11|Genetics: Mendel and heredity|გენეტიკა: მენდელი და მემკვიდრეობა|kin
11|Genes and mutations|გენები და მუტაციები|printer dna
11|Evolution: natural selection|ევოლუცია: ბუნებრივი გადარჩევა|bugs finch
11|Evidence for evolution|ევოლუციის მტკიცებულებები|dig
12|Ecology: food webs and cycles|ეკოლოგია: კვებითი ქსელი და წრებრუნვა|lake
12|Ecology: populations|ეკოლოგია: პოპულაციები|island
12|Ecology: pollution|ეკოლოგია: დაბინძურება|lake rain`, Maths: `
8|Pythagoras’ theorem|პითაგორას თეორემა|squares
8|Powers with whole exponents|ხარისხი მთელი მაჩვენებლით|rice`, Robotics: `
A|What a robot is made of|რისგან შედგება რობოტი|bot
A|A machine that learns by trying|მანქანა, რომელიც ცდით სწავლობს|bot
A|Sensor, program, pump: invent something useful|სენსორი, პროგრამა, ტუმბო: გამოიგონე სასარგებლო რამ|keep
A|Electric circuit: lamp, resistor, breadboard|ელექტრული წრედი: ნათურა, რეზისტორი, სამონტაჟო დაფა|traffic
A|A program in steps: order, time, loop|პროგრამა ნაბიჯებით: რიგი, დრო, ციკლი|traffic` };
export const GRADES = ['G', '7', '8', '9', '10', '11', '12', 'A'];
export const LESSONS = Object.entries(RAW).flatMap(([subject, t]) => t.trim().split('\n').flatMap(l => { const [g, en, ka, ids] = l.split('|'); return g.split(',').map(grade => ({ subject, grade, en, ka, ids: ids.split(' ') })); }));
export const inGrade = (subject, grade) => LESSONS.filter(l => l.subject === subject && l.grade === grade), gradesFor = subject => GRADES.filter(g => LESSONS.some(l => l.subject === subject && l.grade === g)), lessonsOf = id => LESSONS.filter(l => l.ids.includes(id));
// words that a teacher may type and that do not stand on the card
const KEYS = { foam: 'volcano hydrogen peroxide yeast ვულკანი წყალბადის ზეჟანგი', rainbow: 'indicator litmus dry ice base ინდიკატორი ლაკმუსი ფუძე', salt: 'sodium chloride ion ნატრიუმის ქლორიდი იონი', flame: 'spectrum fireworks სპექტრი ფეიერვერკი', ice: 'sodium acetate supersaturated გაჯერებული', rocket: 'hydrogen oxygen წყალბადი', ink: 'chromatography pen ქრომატოგრაფია კალამი', clock: 'iodine kinetics rate concentration temperature იოდი კინეტიკა', gold: 'precipitate lead iodide solubility ნალექი', silver: 'displacement reactivity series copper სპილენძი ვერცხლი', town: 'electrolyte conductivity ელექტროლიტი გამტარობა', mol: 'formula covalent model კოვალენტური', race: 'alkali sodium potassium lithium ტუტე ნატრიუმი კალიუმი', fire: 'combustion oxidation oxide sulfur წვა ჟანგვა გოგირდი', garden: 'silicate precipitate copper hydroxide ნალექი', drop: 'phenolphthalein acid base neutralisation ფენოლფთალეინი', fizz: 'vinegar baking soda carbon dioxide conservation ძმარი სოდა ნახშირორჟანგი', fruit: 'lemon cell voltage electroplating ლიმონი', tug: 'le chatelier cobalt reversible ლე შატელიე', sift: 'filter magnet evaporation ფილტრი მაგნიტი აორთქლება', match: 'molarity dilute copper sulfate მოლარობა განზავება', pack: 'exothermic endothermic enthalpy ეგზოთერმული', can: 'implode atmosphere boiling syringe ატმოსფერო დუღილი', atom: 'proton neutron electron პროტონი ნეიტრონი ელექტრონი', mole: 'avogadro grams ავოგადრო', oil: 'petroleum distillation hydrocarbon petrol ნავთობი ნახშირწყალბადი ბენზინი', nylon: 'polyamide plastic', mirror: 'tollens glucose ethanol ტოლენსი', perf: 'ester smell saponification საპონი სუნი', food: 'benedict biuret iodine starch glucose სახამებელი გლუკოზა', rain: 'sulfur dioxide coal limestone environment გარემო ქვანახშირი', hard: 'calcium magnesium limescale soap კალციუმი ნადები', drops: 'surface tension evaporation ზედაპირული', melt: 'reversible cooking chocolate egg შოკოლადი კვერცხი', cloud: 'alpha beta gamma radiation ალფა ბეტა გამა რადიაცია',
  throw: 'projectile free fall planets orbit ვარდნა ორბიტა', circ: 'ohm lamp resistor fuse ნათურა წინაღობა', ship: 'archimedes buoyancy density hydraulic სიმკვრივე ჰიდრავლიკური', lift: 'lever pulley ramp ბერკეტი', peng: 'conduction convection radiation insulation თბოგამტარობა', crank: 'induction magnet transformer ინდუქცია ტრანსფორმატორი', maze: 'reflection refraction lens mirror ლინზა სარკე', shad: 'eclipse moon phases seasons დაბნელება', walk: 'velocity displacement vector ვექტორი', bump: 'momentum impulse collision იმპულსი', slope: 'friction incline pulley ხახუნი', golf: 'coulomb capacitor potential კულონი კონდენსატორი', ripple: 'interference diffraction echo bat ultrasound ექო', bungee: 'hooke oscillation elastic ჰუკი ზამბარა', aurora: 'lorentz compass iron filings კომპასი', spin: 'centripetal rotation angular ბრუნვა', crazy: 'chain reaction steam engine efficiency ორთქლის ძრავა', radio: 'morse digital analog frequency spectrum მორზე სიხშირე', balloon: 'expansion bernoulli wing hot air გაფართოება ბერნული', bottle: 'brownian diffusion dew condensation ბროუნი კონდენსაცია', solar: 'photon photoelectric led semiconductor ფოტონი', ruther: 'gold foil fission reactor half-life რეზერფორდი რეაქტორი', cosmos: 'quark star galaxy fusion კვარკი ვარსკვლავი', spark: 'static van de graaff lightning ელვა სტატიკური', sand: 'chladni frequency resonance vibration სიხშირე რეზონანსი', light: 'prism rainbow infrared ultraviolet პრიზმა ცისარტყელა', jar: 'vacuum pump marshmallow bell ვაკუუმი', laws: 'newton inertia acceleration action reaction ნიუტონი ინერცია', train: 'superconductor nitrogen levitation ზეგამტარი აზოტი', dance: 'pendulum period oscillation ქანქარა პერიოდი', coaster: 'kinetic potential loop conservation კინეტიკური პოტენციური',
  city: 'organelle nucleus mitochondria membrane osmosis ბირთვი მიტოქონდრია მემბრანა', split: 'mitosis meiosis chromosome clone მიტოზი მეიოზი ქრომოსომა', printer: 'transcription translation ribosome codon რიბოსომა ტრანსკრიფცია', dna: 'extraction nucleus strawberry მარწყვი', kin: 'mendel punnett dominant recessive blood group მენდელი დომინანტური რეცესიული', yeast: 'fermentation respiration bread დუღილი პური', germs: 'hygiene hand washing uv ჰიგიენა დაბანა', battle: 'vaccine antibiotic immune virus ვაქცინა ანტიბიოტიკი', heart: 'valve pulse artery blood სარქველი პულსი', lunch: 'stomach intestine enzyme კუჭი ნაწლავი ფერმენტი', breath: 'alveoli oxygen haemoglobin smoking ალვეოლი ჟანგბადი', steady: 'homeostasis insulin kidney temperature ინსულინი თირკმელი', reflex: 'neuron synapse brain reaction time ნეირონი ტვინი', sense: 'retina ear blind spot eye თვალი ყური', move: 'skeleton joint tendon ჩონჩხი სახსარი', baby: 'embryo pregnancy fertilisation ემბრიონი ორსულობა', meadow: 'pollination seed root bee თესლი ფესვი ფუტკარი', pond: 'chlorophyll oxygen light ქლოროფილი', parade: 'mammal bird fish insect frog butterfly ძუძუმწოვარი ფრინველი თევზი', island: 'predator prey carrying capacity მტაცებელი მსხვერპლი', lake: 'ecosystem food chain carbon algae ეკოსისტემა კვებითი ჯაჭვი', bugs: 'darwin camouflage beetle დარვინი', finch: 'darwin beak galapagos artificial selection დარვინი ნისკარტი', dig: 'fossil whale homologous ნამარხი',
  squares: 'pythagoras triangle hypotenuse სამკუთხედი ჰიპოტენუზა', rice: 'exponential growth doubling geometric sequence პროგრესია ჭადრაკი', bot: 'machine learning ai walking programming ხელოვნური ინტელექტი', traffic: 'uno breadboard led resistor crossroads loop code coding electronics არდუინო შუქდიოდი რეზისტორი ციკლი გზაჯვარედინი კოდი', keep: 'micro:bit coding arduino water plant პროგრამირება მცენარე' };
export const keysOf = id => KEYS[id] || '';
/* ---- search: every word must fit. Endings do not matter, small typing mistakes neither ---- */
const norm = s => s.toLowerCase().replace(/[’'“”„.,:;!?()]/g, ' '), cut = w => /[ა-ჰ]/.test(w) ? (x => x.length > 2 ? x : w)(w.replace(/(ებისთვის|ისთვის|ებისა|ების|ებში|ებზე|ებით|ებს|ები|ისა|ის|ში|ზე|ით|ად|მა|ს|ი|ა|ე|ო)$/, '')) : w.length > 4 ? w.replace(/(ies|es|s|ing|ed|y|e)$/, '') : w;
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; };
const fits = (q, words, loose) => { const c = cut(q); let best = 0; for (const w of words) { if (w === q) return 3; if (w.startsWith(c)) best = Math.max(best, 2.4); else if (c.length > 3 && w.includes(c)) best = Math.max(best, 1.2); else if (loose && q.length > 4 && near(q, w.length > q.length + 1 ? w.slice(0, q.length) : w)) best = Math.max(best, .9); } return best; };
const FILL = new Set('the a an of and in for to with about how what why when is are does do my our i we it on from works work lesson lessons experiment experiments grade grades class და ის კლასი კლასის კლასში კლასისთვის გაკვეთილი ცდა ცდები ექსპერიმენტი მე'.split(' '));
export function find(text, labs, words) { // labs: what may be found; words(lab) → [title, topic, rest], in the language of the page and in English
  let grade = ''; const said = norm(text).replace(/მე[- ]?(\d+)/g, '$1').replace(/(\d+)(st|nd|rd|th)\b/g, '$1'), q = said.split(/[\s-]+/).filter(Boolean).filter(w => { if (/^\d{1,2}$/.test(w) && +w >= 1 && +w <= 12) { grade = +w < 7 ? 'G' : String(+w); return false; } return !FILL.has(w); });
  const look = (loose, need) => { const list = []; for (const l of labs) { const L = lessonsOf(l.id), here = grade ? L.filter(x => x.grade === grade) : L; if (grade && !here.length) continue; const [title, topic, rest] = words(l).map(s => norm(s).split(/[\s-]+/)), les = here.map(x => norm(x.en + ' ' + x.ka).split(/[\s-]+/)), keys = norm(keysOf(l.id)).split(/\s+/); let score = 0, n = 0, hit = null, hs = 0; for (const w of q) { const ls = les.map((x, i) => fits(w, x, loose) * (1 - .16 * here[i].ids.indexOf(l.id))), b = Math.max(0, ...ls), s = Math.max(fits(w, title, loose) * 2.8, fits(w, topic, loose) * 2.5, fits(w, keys, loose) * 1.5, fits(w, rest, loose)) + b * 2.6; if (!s) continue; n++; score += s; if (b > hs) { hs = b; hit = here[ls.indexOf(b)]; } } if (n >= need && (n || grade)) list.push({ l, score: score + n * 20, hit: hit || here[0] }); } return list; };
  let list = look(false, q.length); if (!list.length) list = look(true, q.length); const exact = !!list.length; if (!exact && q.length > 1) list = look(true, 1); // every word; then with typing mistakes; then at least one of the words
  return { grade, words: q, exact, list: list.sort((a, b) => b.score - a.score).map(x => ({ ...x })) }; }
/* one colour (hue, 0–360) for each experiment; the lesson panels on the start screen are tinted with it */
export const HUE = {foam: 350, rainbow: 285, salt: 205, flame: 350, ice: 205, rocket: 215, ink: 250, clock: 187, gold: 30, silver: 202, town: 265, mol: 217, race: 277, fire: 18, garden: 187, drop: 325, fizz: 335, fruit: 30, tug: 232, sift: 30, match: 265, pack: 217, can: 8, atom: 217, mole: 337, oil: 30, nylon: 217, mirror: 205, perf: 30, food: 26, rain: 150, hard: 195, drops: 205, melt: 30, cloud: 217, bot: 8, keep: 97, traffic: 145, throw: 230, circ: 30, ship: 205, lift: 215, peng: 195, crank: 30, maze: 157, shad: 275, walk: 165, bump: 8, slope: 200, golf: 112, ripple: 187, bungee: 325, aurora: 165, spin: 300, crazy: 30, radio: 95, balloon: 25, bottle: 200, solar: 235, ruther: 217, cosmos: 232, city: 82, split: 202, printer: 275, dna: 345, kin: 277, yeast: 30, germs: 232, battle: 350, heart: 355, lunch: 24, breath: 195, steady: 12, reflex: 30, sense: 265, move: 210, baby: 335, meadow: 110, pond: 187, parade: 165, island: 97, lake: 190, bugs: 82, finch: 30, dig: 30, spark: 250, sand: 30, light: 290, jar: 215, laws: 8, train: 205, dance: 300, coaster: 30, squares: 220, rice: 30};
