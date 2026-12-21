/* Dati dei livelli (senza indizi): usati dal generatore */
var PEOPLE={
 martina:{n:"Martina",i:"Ma",c:"#d9452f"}, manu:{n:"Manu",i:"Mn",c:"#16233a"},
 andrea:{n:"Andrea",i:"An",c:"#2d8f95"}, camilla:{n:"Camilla",i:"Cm",c:"#b0498f"},
 gigione:{n:"Gigione",i:"Gg",c:"#c07a12"},
 matteo:{n:"Matteo",i:"Mt",c:"#2f6bb3"}, serena:{n:"Serena",i:"Se",c:"#2f8a5e"},
 carmine:{n:"Carmine",i:"Ca",c:"#8a5a2b"}, conny:{n:"Conny",i:"Co",c:"#e0663a"},
 angelo:{n:"Angelo",i:"Ag",c:"#4d5d6c"}, cristina:{n:"Cristina",i:"Cr",c:"#a83a4a"}
};
function person(k){var p=PEOPLE[k],v=/^[AEIOU]/.test(p.n);return {k:k,n:p.n,a:(v?"ad ":"a ")+p.n,d:"di "+p.n,i:p.i,c:p.c}}
var LEVELS=[
 {id:"cortile",title:"Il cortile",N:6,
  rooms:["PPPBBB","PPZZBB","ZZZZGG","VVZZGG","VVZZZG","VVVZZZ"],
  roomInfo:{P:{n:"ingresso",in:true,at:"all'ingresso"},B:{n:"pedana",in:false,at:"sulla pedana di legno"},Z:{n:"piazza",in:false,at:"in piazza"},G:{n:"grigliati",in:false,at:"sui grigliati"},V:{n:"prato",in:false,at:"sul prato"}},
  inWord:["al coperto","all'aperto"],
  objects:{"1,1":"colonna","0,2":"cestino","0,4":"scatola","2,2":"ciminiera","4,3":"albero","2,0":"lampione","3,1":"siepe","5,1":"siepe","3,4":"tavolo"},
  features:{"1,0":"panca","5,4":"panca"},
  cast:["martina","manu","andrea","camilla","gigione","matteo"],key:"B"},
 {id:"primo",title:"Il primo piano",N:7,
  rooms:["AAAASSS","AAAASSS","AAAAKSS","KKKKKKK","WWKEEKK","WWKEEKK","WWKKKKK"],
  roomInfo:{A:{n:"aula",in:true,win:true,at:"in aula"},S:{n:"sala verde",in:true,at:"nella sala verde"},K:{n:"corridoio",in:true,at:"in corridoio"},E:{n:"ascensori",in:true,at:"davanti agli ascensori"},W:{n:"bagni",in:true,at:"in bagno"}},
  inWord:null,
  objects:{"1,1":"banco","1,2":"banco","0,6":"cestino","1,5":"tavolino","3,1":"distributore","3,2":"distributore","3,5":"colonna","6,3":"colonna","6,0":"lavandino"},
  features:{"0,2":"sedia","2,1":"sedia","2,6":"poltrona"},
  cast:["martina","manu","matteo","serena","carmine","conny","angelo"],key:"S"},
 {id:"ultimo",title:"L'ultimo piano",N:8,
  rooms:["RRRAAAAA","RRRAAAAA","KKKAAAAA","KEKKKKGG","KEKTTKGG","KKKTTKGG","TTTTTKKK","TTTTTKKK"],
  roomInfo:{R:{n:"balconcino rosso",in:false,at:"sul balconcino rosso"},A:{n:"aula",in:true,win:true,at:"in aula"},K:{n:"corridoio",in:true,at:"in corridoio"},E:{n:"ascensore",in:true,at:"in ascensore"},G:{n:"balconcino giallo",in:false,at:"sul balconcino giallo"},T:{n:"terrazza",in:false,at:"in terrazza"}},
  inWord:["al chiuso","all'aperto"],
  objects:{"0,2":"cestino","1,4":"banco","1,5":"banco","1,6":"banco","0,7":"cattedra","2,0":"distributore","5,1":"colonna","6,1":"condotto","7,3":"condotto","4,4":"impianto","3,7":"tavolino","6,6":"colonna"},
  features:{"1,1":"sedia","4,7":"sedia","0,4":"sedia","7,0":"sdraio"},
  cast:["martina","manu","cristina","camilla","serena","carmine","angelo","gigione"],key:"G"}
];
LEVELS.forEach(function(L){L.people=L.cast.map(person)});
module.exports={LEVELS:LEVELS,PEOPLE:PEOPLE};
