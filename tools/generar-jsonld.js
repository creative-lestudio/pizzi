/* Genera los datos estructurados (JSON-LD) de Google a partir de js/data.js y los escribe en index.html,
   entre las marcas <!-- jsonld:start --> y <!-- jsonld:end -->.
   Úsalo cada vez que cambien los horarios, teléfonos o direcciones de los locales:  node tools/generar-jsonld.js */
const fs=require("fs"),path=require("path");
const raiz=path.join(__dirname,"..");
global.location={hostname:"x",search:"",protocol:"https:"};
new Function(fs.readFileSync(path.join(raiz,"js/data.js"),"utf8")+";globalThis.LOCALES=LOCALES;")();
const WEB="https://pidepizzi.es",DIAS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const hora=h=>{const [a,b]=h.split(":").map(Number);return String(a%24).padStart(2,"0")+":"+String(b).padStart(2,"0");};
const org={"@type":"Organization","@id":WEB+"/#organizacion",name:"PIZZI",legalName:"PIZZILA SL",url:WEB+"/",
  logo:WEB+"/assets/img/logo-vino.png",sameAs:["https://www.instagram.com/pizzi.es/","https://www.tiktok.com/@pizzi_valencia"]};
const locales=LOCALES.map(l=>{
  const p=l.d.split(",").map(x=>x.trim()),cp=(l.d.match(/\b(\d{5})\b/)||[])[1];
  const spec=[];l.h.forEach((turnos,i)=>turnos.forEach(t=>spec.push({"@type":"OpeningHoursSpecification",dayOfWeek:DIAS[i],opens:hora(t[0]),closes:hora(t[1])})));
  return{"@type":"Restaurant","@id":WEB+"/#"+l.id,name:"Pizzi "+l.n,url:WEB+"/",image:WEB+"/assets/img/hero.webp",
    servesCuisine:["Pizza","Italiana"],telephone:l.tel.replace(/\s/g,""),
    address:{"@type":"PostalAddress",streetAddress:p[0]+", "+p[1],addressLocality:"València",postalCode:cp,addressRegion:"Valencia",addressCountry:"ES"},
    geo:{"@type":"GeoCoordinates",latitude:l.lat,longitude:l.lng},hasMap:l.maps,
    openingHoursSpecification:spec,parentOrganization:{"@id":WEB+"/#organizacion"}};
});
const bloque='<!-- jsonld:start -->\n<script type="application/ld+json">\n'+JSON.stringify({"@context":"https://schema.org","@graph":[org,...locales]})+'\n</script>\n<!-- jsonld:end -->';
const f=path.join(raiz,"index.html");let h=fs.readFileSync(f,"utf8");
const re=/<!-- jsonld:start -->[\s\S]*?<!-- jsonld:end -->/;
if(re.test(h))h=h.replace(re,()=>bloque);else h=h.replace("</head>",()=>bloque+"\n</head>");
fs.writeFileSync(f,h);console.log("JSON-LD actualizado: "+locales.length+" locales");
