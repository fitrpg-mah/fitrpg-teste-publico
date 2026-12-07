/* FitRPG — versão pública de teste (grátis)
   Fonte de dados: réplica das regras do protótipo FitRPG.
   Nomes de exercícios NUNCA devem ser alterados (regra da Mah).
   Arte de bosses/avatar aqui é recriada em SVG/pixel no estilo
   Minimalismo Medieval — os arquivos originais do protótipo Muse
   não são exportáveis; ver DEPLOY-FREE.md, seção "Diferenças honestas". */
window.FITRPG_DATA = (() => {
const CLASSES = [
 {id:'guerreiro',name:'Guerreiro',outfit:'armadura',desc:'Espada e escudo. Equilíbrio entre ataque e defesa.'},
 {id:'barbaro',name:'Bárbaro',outfit:'armadura',desc:'Força bruta. Machado pesado e fúria.'},
 {id:'paladino',name:'Paladino',outfit:'armadura',desc:'Luz e aço. Protege o grupo.'},
 {id:'monge',name:'Monge',outfit:'leve',desc:'Corpo como arma. Agilidade e foco.'},
 {id:'ladino',name:'Ladino',outfit:'leve',desc:'Rápido e silencioso. Adagas nas sombras.'},
 {id:'ranger',name:'Ranger (Patrulheiro)',outfit:'leve',desc:'Arco, trilha e mira certeira.'},
 {id:'mago',name:'Mago',outfit:'roupao',desc:'Arcano puro. Cajado e feitiços.'},
 {id:'feiticeiro',name:'Feiticeiro',outfit:'roupao',desc:'Magia inata, selvagem e brilhante.'},
 {id:'bruxo',name:'Bruxo',outfit:'roupao',desc:'Pactos sombrios. Poder com preço.'},
 {id:'clerigo',name:'Clérigo',outfit:'roupao',desc:'Cura e fé. Maça sagrada.'},
 {id:'druida',name:'Druida',outfit:'roupao',desc:'Natureza viva. Formas e espinhos.'},
 {id:'bardo',name:'Bardo',outfit:'leve',desc:'Música e palavra. Inspira o grupo.'},
];
// ---- Exercícios: 98, nomes em pt-BR (não alterar) ----
const E = (id,name,muscle,type='forca',equip='') => ({id,name,muscle,type,equip});
const EXERCISES = [
 E('supino-reto','Supino reto','Peito','forca','Barra'), E('supino-inclinado','Supino inclinado','Peito','forca','Barra'),
 E('supino-declinado','Supino declinado','Peito','forca','Barra'), E('supino-halteres','Supino com halteres','Peito','forca','Halteres'),
 E('supino-maquina','Supino máquina','Peito','maquina','Máquina'), E('supino-articulado','Supino articulado','Peito','maquina','Máquina'),
 E('crucifixo','Crucifixo','Peito','forca','Halteres'), E('crucifixo-maquina','Crucifixo na máquina','Peito','maquina','Máquina'),
 E('peck-deck','Peck deck','Peito','maquina','Máquina'), E('mergulho','Mergulho','Peito','peso-corporal','Paralelas'),
 E('flexao','Flexão de braço','Peito','peso-corporal',''), E('crossover','Crossover','Peito','maquina','Polia'),
 E('puxada-frente','Puxada na frente','Costas','maquina','Polia'), E('puxada-atras','Puxada atrás da nuca','Costas','maquina','Polia'),
 E('remada-curvada','Remada curvada','Costas','forca','Barra'), E('remada-halter','Remada com halter','Costas','forca','Halteres'),
 E('remada-cavalinho','Remada cavalinho','Costas','maquina','Máquina'), E('remada-baixa','Remada baixa','Costas','maquina','Polia'),
 E('remada-articulada','Remada articulada','Costas','maquina','Máquina'), E('barra-fixa','Barra fixa','Costas','peso-corporal','Barra'),
 E('pullover','Pullover','Costas','forca','Halter'), E('levantamento-terra','Levantamento terra','Costas','forca','Barra'),
 E('agachamento-livre','Agachamento livre','Pernas','forca','Barra'), E('agachamento-hack','Agachamento hack','Pernas','maquina','Máquina'),
 E('agachamento-smith','Agachamento no Smith','Pernas','maquina','Máquina'), E('leg-press','Leg press 45°','Pernas','maquina','Máquina'),
 E('leg-press-horizontal','Leg press horizontal','Pernas','maquina','Máquina'), E('cadeira-extensora','Cadeira extensora','Pernas','maquina','Máquina'),
 E('cadeira-flexora','Cadeira flexora','Pernas','maquina','Máquina'), E('mesa-flexora','Mesa flexora','Pernas','maquina','Máquina'),
 E('stiff','Stiff','Pernas','forca','Barra'), E('afundo','Afundo','Pernas','forca','Halteres'),
 E('passada','Passada','Pernas','forca','Halteres'), E('agachamento-bulgaro','Agachamento búlgaro','Pernas','forca','Halteres'),
 E('hip-thrust','Hip thrust','Pernas','forca','Barra'), E('gluteo-polia','Glúteo na polia','Pernas','maquina','Polia'),
 E('abducao','Abdução de quadril','Pernas','maquina','Máquina'), E('aducao','Adução de quadril','Pernas','maquina','Máquina'),
 E('panturrilha-pe','Panturrilha em pé','Pernas','maquina','Máquina'), E('panturrilha-sentado','Panturrilha sentado','Pernas','maquina','Máquina'),
 E('desenvolvimento','Desenvolvimento','Ombros','forca','Barra'), E('desenvolvimento-halteres','Desenvolvimento com halteres','Ombros','forca','Halteres'),
 E('desenvolvimento-maquina','Desenvolvimento na máquina','Ombros','maquina','Máquina'), E('elevacao-lateral','Elevação lateral','Ombros','forca','Halteres'),
 E('elevacao-frontal','Elevação frontal','Ombros','forca','Halteres'), E('encolhimento','Encolhimento','Ombros','forca','Barra'),
 E('face-pull','Face pull','Ombros','maquina','Polia'), E('remada-alta','Remada alta','Ombros','forca','Barra'),
 E('rosca-direta','Rosca direta','Braços','forca','Barra'), E('rosca-alternada','Rosca alternada','Braços','forca','Halteres'),
 E('rosca-martelo','Rosca martelo','Braços','forca','Halteres'), E('rosca-scott','Rosca Scott','Braços','forca','Barra'),
 E('rosca-polia','Rosca na polia','Braços','maquina','Polia'), E('triceps-corda','Tríceps na corda','Braços','maquina','Polia'),
 E('triceps-frances','Tríceps francês','Braços','forca','Halter'), E('triceps-testa','Tríceps testa','Braços','forca','Barra'),
 E('triceps-banco','Tríceps no banco','Braços','peso-corporal','Banco'), E('triceps-polia','Tríceps na polia','Braços','maquina','Polia'),
 E('abdominal','Abdominal','Abdômen','peso-corporal',''), E('abdominal-infra','Abdominal infra','Abdômen','peso-corporal',''),
 E('prancha','Prancha','Abdômen','tempo',''), E('prancha-lateral','Prancha lateral','Abdômen','tempo',''),
 E('elevacao-pernas','Elevação de pernas','Abdômen','peso-corporal',''), E('russian-twist','Russian twist','Abdômen','forca','Halter'),
 E('abdominal-cabo','Abdominal no cabo','Abdômen','maquina','Polia'), E('vacuo','Vácuo abdominal','Abdômen','tempo',''),
 E('esteira','Esteira','Cardio','cardio','Esteira'), E('corrida','Corrida','Cardio','cardio',''),
 E('bicicleta','Bicicleta ergométrica','Cardio','cardio','Bicicleta'), E('eliptico','Elíptico','Cardio','cardio','Elíptico'),
 E('escada','Escada','Cardio','cardio','Escada'), E('remada-ergometro','Remo ergômetro','Cardio','cardio','Remo'),
 E('pular-corda','Pular corda','Cardio','cardio','Corda'), E('polichinelo','Polichinelo','Cardio','peso-corporal',''),
 E('burpee','Burpee','Cardio','peso-corporal',''), E('mountain-climber','Mountain climber','Cardio','peso-corporal',''),
 E('natacao','Natação','Cardio','cardio','Piscina'),
 E('alongamento','Alongamento geral','Aquecimento','aquecimento',''), E('mobilidade-quadril','Mobilidade de quadril','Aquecimento','aquecimento',''),
 E('rotacao-ombro','Rotação de ombro','Aquecimento','aquecimento',''), E('agachamento-livre-aq','Agachamento livre (aquecimento)','Aquecimento','aquecimento',''),
 E('ponte-gluteo','Ponte de glúteo','Aquecimento','aquecimento',''), E('gato-vaca','Gato-vaca','Aquecimento','aquecimento',''),
 E('marcha-estacionaria','Marcha estacionária','Aquecimento','aquecimento',''), E('circulo-braco','Círculo de braço','Aquecimento','aquecimento',''),
 E('toca-pe','Toca-pé','Aquecimento','aquecimento',''),
 E('terra-sumo','Terra sumô','Pernas','forca','Barra'), E('bom-dia','Bom dia','Costas','forca','Barra'),
 E('supino-fechado','Supino fechado','Peito','forca','Barra'), E('pulldown','Pulldown','Costas','maquina','Polia'),
 E('levantamento-olimpico','Levantamento olímpico','Pernas','forca','Barra'), E('kettlebell-swing','Kettlebell swing','Pernas','forca','Kettlebell'),
 E('farmers-walk','Farmers walk','Pernas','forca','Halteres'),
 E('abdominal-prancha-bola','Abdominal na bola','Abdômen','peso-corporal','Bola'),
 E('rosca-concentrada','Rosca concentrada','Braços','forca','Halteres'),
 E('elevacao-panturrilha-banco','Elevação de panturrilha no banco','Pernas','forca','Halteres'),
 E('remada-serrote','Remada serrote','Costas','forca','Halteres'),
 E('supino-guilhotina','Supino guilhotina','Peito','forca','Barra'),
];
// ---- Bosses: 35 (25 ciclo + 10 PRO extras), HP 270–600, dano/missão = HP/3 ----
const B = (id,name,hp,weakness,story,taunt,loot,color,shape,pro=false) => ({id,name,hp,weakness,story,taunt,loot,color,shape,pro});
const BOSSES = [
 B('desmotivacao','A Desmotivação',300,'Cardio','Uma névoa grossa que sussurra “amanhã você começa”. Ela se alimenta de planos adiados.','“Amanhã você começa… ou não.”','Coração da Névoa','#e0684e','smoke'),
 B('brutus','Brutus, o Leg Day',390,'Pernas','Um gigante de pedra que ri de quem pula o treino de pernas. Cada passo dele treme o chão.','“Perna? Hoje não, né?”','Joelho de Pedra','#b48ce0','brute'),
 B('preguica','Preguiça Eterna',330,'Peito','Um cobertor vivo que abraça forte demais. Quem deita com ela, não levanta.','“Só mais cinco minutinhos…”','Manta do Despertar','#7fb3d5','sloth'),
 B('sofa','O Sofá Devorador',360,'Costas','Um sofá com fome de tarde inteira. Engole séries, horários e boas intenções.','“Senta aqui, fica à vontade…”','Almofada da Coragem','#d4a017','sofa'),
 B('segunda','Segunda-Feira',300,'Ombros','O espectro da segunda-feira: cinza, frio e cheio de desculpas prontas.','“A semana nem começou e você já cansou?”','Calendário Partido','#8fa98f','ghost'),
 B('ansiedade','Ansiedade Noturna',420,'Abdômen','Ela ronda de madrugada, contando os treinos que faltam e os que você perdeu.','“E se você falhar de novo?”','Âmbar da Calma','#9b7ede','smoke'),
 B('procrastina','Procrastina, o Adiador',450,'Braços','Um mago do “depois”. Cada feitiço dele empurra seu treino para a próxima semana.','“Depois eu faço. Depois…”','Ampulheta Quebrada','#c98a6b','ghost'),
 B('cansaco','Cansaço de Chumbo',480,'Pernas','Um golem de chumbo que pesa nos ombros depois de um dia longo.','“Você já fez demais hoje.”','Pena de Ferro','#8a8f98','brute'),
 B('fome','Fome de Meia-Noite',270,'Cardio','Um espírito faminto que ronda a geladeira e sabota o plano alimentar.','“Um lanchinho não mata ninguém.”','Maçã Dourada','#e07856','sloth'),
 B('chuva','Chuva Cinzenta',300,'Costas','A chuva que sempre cai bem na hora de sair de casa. Molha a vontade, não o corpo.','“Vai treinar com esse tempo?”','Guarda-Chuva de Sol','#6b8cae','ghost'),
 B('espelho','O Espelho Cruel',510,'Peito','Mostra só o que falta, nunca o que já mudou. Distorce cada vitória.','“Olha só… nada mudou.”','Espelho Verdadeiro','#b0c4de','smoke'),
 B('comparacao','Comparação Venenosa',540,'Ombros','Sussurra que o treino do outro é sempre melhor, mais rápido, mais forte.','“Ele treina há menos tempo e já…”','Lente Própria','#d67ba8','ghost'),
 B('rotina','Rotina Quebrada',360,'Braços','Um relógio quebrado que bagunça horários, sono e treinos sem pedir licença.','“Hoje não dá. Amanhã também não.”','Relógio de Areia','#c2a878','brute'),
 B('dor','Dorzinha Inventada',330,'Abdômen','Um duende que inventa uma dor nova a cada segunda-feira. Some quando o treino começa.','“Ai, meu joelho… meu ombro…”','Pomada da Verdade','#e0a080','sloth'),
 B('celular','O Celular Hipnótico',420,'Cardio','Uma tela brilhante que rouba “só cinco minutos” — e devolve uma hora depois.','“Só mais um vídeo…”','Ampulheta de Vidro','#7a9cc6','sofa'),
 B('festa','Festa Sem Fim',390,'Pernas','Um banquete que nunca acaba e sempre cai na véspera do treino de pernas.','“Uma noite só não faz mal.”','Taça da Medida','#d4a0a0','sofa'),
 B('trabalho','Trabalho Infinito',600,'Costas','Uma pilha de papéis que cresce sozinha e jura que o treino pode esperar.','“O prazo é hoje. O treino, nunca.”','Caneta da Prioridade','#8f9aa8','brute'),
 B('sono','Sono Roubado',450,'Peito','Um morcego que rouba horas de sono e devolve cansaço em dobro.','“Dormir é para os fracos.”','Travesseiro de Pedra','#6a7a9a','sloth'),
 B('medo','Medo do Ferro',360,'Braços','Um fantasma que mora na sala de musculação e diz que todo mundo está olhando.','“Todo mundo vai rir de você.”','Escudo da Coragem','#a8b8c8','ghost'),
 B('plateia','Plateia Imaginária',300,'Ombros','Uma multidão invisível que julga cada série, cada erro, cada pausa.','“Estão todos olhando.”','Capa Invisível','#c8b8d8','ghost'),
 B('desculpa','Desculpa Mestra',480,'Pernas','A rainha das desculpas. Tem uma pronta para cada dia, cada hora, cada clima.','“Hoje é exceção. De novo.”','Pergaminho em Branco','#b8a88f','smoke'),
 B('excesso','Excesso de Ontem',330,'Cardio','O eco do exagero de ontem, cobrando o preço no treino de hoje.','“Você devia ter parado antes.”','Copo de Água Clara','#7fc8a8','sloth'),
 B('pressa','Pressa Cega',390,'Abdômen','Corre tanto que pula aquecimento, descanso e técnica — e cobra com lesão.','“Rápido, rápido, sem pausa!”','Relógio de Sol','#e0b060','brute'),
 B('perfeicao','Perfeição Paralisante',570,'Costas','Exige o treino perfeito ou nenhum treino. O plano perfeito nunca começa.','“Se não for perfeito, nem comece.”','Lápis da Primeira Linha','#b8a0c8','smoke'),
 B('solidao','Solidão da Academia',420,'Peito','Um vazio que diz que treinar sozinho não vale a pena.','“Ninguém vai notar se você faltar.”','Corda de Dois Nós','#98a8b8','ghost'),
 // PRO extras (10)
 B('rei-preguica','Rei Preguiça',600,'Pernas','O rei de todos os sofás. Só um herói PRO ousa desafiá-lo.','“Meu reino é a sua cama.”','Coroa do Despertar','#d4af37','brute',true),
 B('rainha-adiamento','Rainha do Adiamento',540,'Cardio','Ela governa o “depois” com cetro de ouro e agenda vazia.','“Amanhã é o meu dia favorito.”','Cetro do Agora','#e08ab8','ghost',true),
 B('dragao-cansaço','Dragão do Cansaço',600,'Costas','Um dragão que cospe fumaça de exaustão sobre quem ousa treinar.','“Durma. Eu cuido do resto.”','Escama de Vigília','#c05040','brute',true),
 B('sombra-duvida','Sombra da Dúvida',480,'Ombros','Uma sombra que repete cada fracasso passado em loop.','“Você já tentou. E falhou.”','Lanterna da Certeza','#5a6a8a','smoke',true),
 B('golem-desculpa','Golem das Desculpas',570,'Braços','Feito de mil desculpas empilhadas. Cada pedra é um “não dá”.','“Eu sou feito das suas razões.”','Martelo da Ação','#a89070','brute',true),
 B('serpente-comparacao','Serpente da Comparação',510,'Abdômen','Enrola-se no peito e sussurra que você nunca será o bastante.','“Olha o que os outros já são.”','Espelho de Bronze','#7ab87a','sloth',true),
 B('feiticeiro-sono','Feiticeiro do Sono',450,'Peito','Lança o feitiço do “só mais um episódio” até as três da manhã.','“Um episódio a mais não mata.”','Ampulheta de Ouro','#8a7fd8','ghost',true),
 B('colosso-rotina','Colosso da Rotina',600,'Pernas','Um colosso que esmaga qualquer mudança com o peso do costume.','“Sempre foi assim. Sempre será.”','Bota do Primeiro Passo','#98a0b0','brute',true),
 B('fada-distracao','Fada da Distração',420,'Cardio','Pequena, brilhante e impossível de ignorar. Rouba o foco em segundos.','“Olha! Uma notificação!”','Sino do Foco','#f0c060','sloth',true),
 B('senhor-caos','Senhor do Caos',600,'Costas','O chefe final do caos: bagunça agenda, dieta, sono e treino de uma vez.','“Ordem é uma ilusão, herói.”','Coroa do Equilíbrio','#a05070','smoke',true),
];
// ---- Avatar ----
const HAIR_STYLES = ['Curto','Longo','Espetado','Coque','Rabo de cavalo','Ondulado','Moicano','Franja','Trança','Careca','Chanel','Selvagem','Topete','Cacheado','Liso longo','Coque duplo','Trança lateral','Pixie','Undercut','Ondulado curto','Rabo alto','Franja lateral','Cabelo de guerreiro','Cabelo élfico','Cabelo de mago','Cabelo de bardo','Cabelo de druida','Cabelo de ladino','Cabelo de paladino','Cabelo de bárbaro','Cabelo de monge','Cabelo de clérigo','Cabelo de bruxo','Cabelo de feiticeiro','Cabelo de ranger','Coque samurai','Trança viking','Cabelo de fada','Cabelo de fênix','Cabelo de gelo','Cabelo de sombra','Cabelo de sol','Cabelo de lua','Cabelo de tempestade','Cabelo de floresta','Cabelo de mar','Cabelo de montanha','Cabelo de estrela','Cabelo de dragão','Cabelo de fênix dourada'];
const HAIR_COLORS = ['#1a1a1a','#2b1d12','#3d2b1f','#5a3a21','#7a4a21','#8b5a2b','#a67c52','#c9a227','#d4af37','#e8c860','#f0e0b0','#ffffff','#c0c0c0','#808080','#4a4a4a','#ff6b6b','#e04040','#b03030','#ff9a7a','#ffb347','#ff8c00','#ffd700','#ffe135','#a8e063','#4caf50','#2e7d32','#1b5e20','#00bcd4','#2196f3','#1565c0','#0d47a1','#7e57c2','#9c27b0','#e91e63','#f06292','#ff80ab','#c2185b','#795548','#5d4037','#3e2723','#00e5ff','#00bfa5','#76ff03','#c6ff00','#ffea00','#ff6d00','#ff1744','#d500f9','#651fff','#304ffe'];
const EYE_COLORS = HAIR_COLORS.slice(0,50);
const SKINS = ['#f5d0a9','#f0c8a0','#e8b88a','#d9a066','#c68e5a','#a9713f','#8a5a2b','#6b4226','#5a3418','#ffe0bd','#f7c99b','#e0ac69'];
const EYE_STYLES = ['Redondos','Amendoados','Ferozes','Doces','Fechados de foco','Brilhantes'];
const MOUTHS = ['Sorriso','Sério','Determinado','Sorriso aberto','Neutro'];
const BROWS = ['Retas','Arqueadas','Grossas','Fininhas','Determinadas'];
// ---- Equipamento base + lendários (120) ----
const SLOTS = ['head','torso','weapon','offhand','cape'];
const SLOT_LABEL = {head:'Cabeça / Elmo',torso:'Tronco / Armadura',weapon:'Arma',offhand:'Escudo / Mão secundária',cape:'Capa / Acessório'};
const EQUIP_BASE = [
 {id:'capuz-simples',name:'Capuz simples',slot:'head',cls:'all',outfit:'all',price:0,level:1,desc:'Um capuz leve para começar a jornada.'},
 {id:'elmo-ferro',name:'Elmo de ferro',slot:'head',cls:'guerreiro,barbaro,paladino',outfit:'armadura',price:120,level:2,desc:'Aço simples, proteção honesta.'},
 {id:'coroa-flor',name:'Coroa de flores',slot:'head',cls:'druida,bardo',outfit:'roupao,leve',price:150,level:2,desc:'Flores que nunca murcham.'},
 {id:'tunica-marrom',name:'Túnica marrom',slot:'torso',cls:'all',outfit:'all',price:0,level:1,desc:'A roupa base de todo herói.'},
 {id:'armadura-ferro',name:'Armadura de ferro',slot:'torso',cls:'guerreiro,barbaro,paladino',outfit:'armadura',price:300,level:3,desc:'Placas de ferro bem ajustadas.'},
 {id:'robao-azul',name:'Robão azul',slot:'torso',cls:'mago,feiticeiro,bruxo,clerigo,druida',outfit:'roupao',price:300,level:3,desc:'Tecido arcano com bordado dourado.'},
 {id:'traje-leve',name:'Traje leve',slot:'torso',cls:'monge,ladino,ranger,bardo',outfit:'leve',price:300,level:3,desc:'Leve, flexível, silencioso.'},
 {id:'espada-ferro',name:'Espada de ferro',slot:'weapon',cls:'guerreiro,paladino',outfit:'all',price:200,level:2,desc:'Lâmina reta e confiável.'},
 {id:'machado-guerra',name:'Machado de guerra',slot:'weapon',cls:'barbaro',outfit:'all',price:220,level:2,desc:'Pesado. Muito pesado.'},
 {id:'cajado',name:'Cajado arcano',slot:'weapon',cls:'mago,feiticeiro,bruxo,druida',outfit:'all',price:220,level:2,desc:'Madeira antiga, ponta luminosa.'},
 {id:'maca',name:'Maça sagrada',slot:'weapon',cls:'clerigo',outfit:'all',price:220,level:2,desc:'Abençoada na aurora.'},
 {id:'adagas',name:'Adagas gêmeas',slot:'weapon',cls:'ladino,ranger',outfit:'all',price:220,level:2,desc:'Duas lâminas rápidas.'},
 {id:'escudo-madeira',name:'Escudo de madeira',slot:'offhand',cls:'guerreiro,paladino',outfit:'all',price:150,level:2,desc:'Madeira reforçada com ferro.'},
 {id:'livro-feiticos',name:'Livro de feitiços',slot:'offhand',cls:'mago,feiticeiro,bruxo,clerigo,druida',outfit:'all',price:150,level:2,desc:'Páginas que sussurram.'},
 {id:'orbe',name:'Orbe luminoso',slot:'offhand',cls:'mago,feiticeiro',outfit:'all',price:180,level:3,desc:'Luz contida em vidro.'},
 {id:'capa-vermelha',name:'Capa vermelha',slot:'cape',cls:'all',outfit:'all',price:180,level:2,desc:'Uma capa que flutua ao andar.'},
 {id:'asa-fenix',name:'Asas de fênix',slot:'cape',cls:'all',outfit:'all',price:1200,level:10,desc:'Penas de fogo que nunca se apagam.'},
];
const LEGENDARY_ACH = {head:'Derrote 15 bosses',torso:'Complete 100 missões',weapon:'Treine 3+ dias por semana durante 1 ano',offhand:'Alcance 26 bosses derrotados',cape:'Complete 300 missões'};
const LEGENDARY_COIN = {head:4000,torso:3500,weapon:5000,offhand:3000,cape:4500};
const SLOT_NOUN = {head:'Elmo',torso:'Armadura',weapon:'Arma',offhand:'Relíquia',cape:'Manto'};
function buildLegendaries(){
  const out=[];
  CLASSES.forEach(c=>{
    SLOTS.forEach(s=>{
      out.push({id:`leg-${c.id}-${s}-coin`,name:`${SLOT_NOUN[s]} lendário de ${c.name}`,slot:s,cls:c.id,outfit:c.outfit,price:LEGENDARY_COIN[s],level:15,legendary:true,via:'moedas',desc:`Peça lendária de ${c.name}, forjada com detalhes da classe.`});
      out.push({id:`leg-${c.id}-${s}-ach`,name:`${SLOT_NOUN[s]} da lenda de ${c.name}`,slot:s,cls:c.id,outfit:c.outfit,price:0,level:15,legendary:true,via:'conquista',achievement:LEGENDARY_ACH[s],desc:`Conquista: ${LEGENDARY_ACH[s]}.`});
    });
  });
  return out;
}
const EQUIPMENT = [...EQUIP_BASE, ...buildLegendaries()];
// ---- Loot usável ----
const LOOT = [
 {id:'pocao-xp',name:'Poção de XP',bonus:'+30 XP',desc:'Beba e ganhe 30 XP na hora.'},
 {id:'amuleto-xp',name:'Amuleto de XP',bonus:'+20% XP na próxima missão',desc:'Brilha quando a missão começa.'},
 {id:'espada-runica',name:'Espada rúnica',bonus:'+120 de dano ao boss',desc:'Uma lâmina que morde a névoa.'},
 {id:'bau',name:'Baú do capítulo',bonus:'+50 XP e +75 moedas',desc:'O prêmio de fechar um capítulo.'},
];
// ---- Traduções: 10 idiomas, textos de sucesso revisados ----
const LANGS = ['pt-BR','en','es','fr','ru','id','zh','hi','bn','ar'];
const I18N = {
 'pt-BR':{hero:'Herói',heroine:'Heroína',missionDone:'Missão concluída! +50 XP',friendAdded:'Amigo adicionado!',planReady:'Treino personalizado pronto!',showcaseSaved:'Vitrine salva!',healthSync:'Sincronização concluída!',bossDown:'Boss derrotado!',welcome:'Bem-vindo de volta'},
 'en':{hero:'Hero',heroine:'Heroine',missionDone:'Mission complete! +50 XP',friendAdded:'Friend added!',planReady:'Personal workout ready!',showcaseSaved:'Showcase saved!',healthSync:'Sync complete!',bossDown:'Boss defeated!',welcome:'Welcome back'},
 'es':{hero:'Héroe',heroine:'Heroína',missionDone:'¡Misión completada! +50 XP',friendAdded:'¡Amigo añadido!',planReady:'¡Entrenamiento personalizado listo!',showcaseSaved:'¡Vitrina guardada!',healthSync:'¡Sincronización completada!',bossDown:'¡Jefe derrotado!',welcome:'Te damos la bienvenida'},
 'fr':{hero:'Héros',heroine:'Héroïne',missionDone:'Mission terminée ! +50 XP',friendAdded:'Ami ajouté !',planReady:'Entraînement personnalisé prêt !',showcaseSaved:'Vitrine enregistrée !',healthSync:'Synchronisation terminée !',bossDown:'Boss vaincu !',welcome:'Bon retour'},
 'ru':{hero:'Герой',heroine:'Героиня',missionDone:'Миссия выполнена! +50 XP',friendAdded:'Друг добавлен!',planReady:'Персональная тренировка готова!',showcaseSaved:'Витрина сохранена!',healthSync:'Синхронизация завершена!',bossDown:'Босс повержен!',welcome:'С возвращением'},
 'id':{hero:'Pahlawan',heroine:'Pahlawati',missionDone:'Misi selesai! +50 XP',friendAdded:'Teman ditambahkan!',planReady:'Latihan personal siap!',showcaseSaved:'Etalase disimpan!',healthSync:'Sinkronisasi selesai!',bossDown:'Bos dikalahkan!',welcome:'Selamat datang kembali'},
 'zh':{hero:'英雄',heroine:'女英雄',missionDone:'任务完成！+50 经验',friendAdded:'好友已添加！',planReady:'个性化训练已就绪！',showcaseSaved:'展示已保存！',healthSync:'同步完成！',bossDown:'首领已被击败！',welcome:'欢迎回来'},
 'hi':{hero:'नायक',heroine:'नायिका',missionDone:'मिशन पूरा! +50 XP',friendAdded:'दोस्त जोड़ा गया!',planReady:'व्यक्तिगत वर्कआउट तैयार!',showcaseSaved:'शोकेस सहेजा गया!',healthSync:'सिंक पूरा!',bossDown:'बॉस हार गया!',welcome:'वापसी पर स्वागत है'},
 'bn':{hero:'নায়ক',heroine:'নায়িকা',missionDone:'মিশন সম্পন্ন! +50 XP',friendAdded:'বন্ধু যোগ করা হয়েছে!',planReady:'ব্যক্তিগত ওয়ার্কআউট প্রস্তুত!',showcaseSaved:'শোকেস সংরক্ষিত!',healthSync:'সিঙ্ক সম্পন্ন!',bossDown:'বস পরাজিত!',welcome:'ফিরে আসায় স্বাগতম'},
 'ar':{hero:'بطل',heroine:'بطلة',missionDone:'اكتملت المهمة! +50 نقطة خبرة',friendAdded:'تمت إضافة الصديق!',planReady:'التدريب المخصص جاهز!',showcaseSaved:'تم حفظ العرض!',healthSync:'اكتملت المزامنة!',bossDown:'تم هزيمة الزعيم!',welcome:'مرحبًا بعودتك'},
};
const PRO_PLANS = [
 {id:'monthly',name:'Mensal',price:'R$ 12,90',period:'/mês'},
 {id:'annual',name:'Anual',price:'R$ 99,90',period:'/ano'},
 {id:'lifetime',name:'Vitalício',price:'R$ 429,90',period:'único'},
];
const TEST_ACCOUNTS = [
 {email:'mah@fitrpg.teste',password:'fitrpg-mah-2026',name:'Mah',heroName:'Mah',base:'feminina',cls:'guerreiro',code:'FRPG-MAH01'},
 {email:'ramiro@fitrpg.teste',password:'fitrpg-ramiro-2026',name:'Ramiro Jr',heroName:'Ramiro Jr',base:'masculina',cls:'guerreiro',code:'FRPG-RAM01'},
];
return {CLASSES,EXERCISES,BOSSES,HAIR_STYLES,HAIR_COLORS,EYE_COLORS,SKINS,EYE_STYLES,MOUTHS,BROWS,EQUIPMENT,LOOT,I18N,LANGS,PRO_PLANS,TEST_ACCOUNTS,SLOT_LABEL,SLOTS};
})();
if (typeof module!=='undefined') module.exports = window.FITRPG_DATA;
