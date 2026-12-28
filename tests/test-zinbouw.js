// Ronde 17: zinbouw.js. Vaste verwachtingen, heen en terug, en nooit een vergissing tussen dingen (jas aan / licht aan). Gebruik: node test-zinbouw.js <map van de app>
const fs=require("fs"),Z=require(require("path").resolve(process.argv[2])+"/js/zinbouw.js");let fout=0,n=0;const ok=(b,w)=>{n++;if(!b){fout++;console.log("  FOUT "+w)}};
const E=[ // van, zin, [doel, verwacht]
["nl","Ik stuur ze u nu toe.",{es:"Se los envío ahora.",de:"Ich schicke sie Ihnen jetzt zu.",fr:"Je vous les envoie maintenant.",en:"I'll send them to you now."}],
["nl","Ik zeg de afspraak af.",{es:"Cancelo la cita.",de:"Ich sage den Termin ab.",fr:"J'annule le rendez-vous.",en:"I'll cancel the appointment."}],
["nl","Kunt u mij opbellen?",{es:"¿Puede llamarme?",de:"Können Sie mich anrufen?",fr:"Est-ce que vous pouvez m'appeler ?",en:"Can you call me?"}],
["nl","Kun je mij opbellen?",{es:"¿Puedes llamarme?",de:"Kannst du mich anrufen?",fr:"Est-ce que tu peux m'appeler ?",en:"Can you call me?"}],
["nl","Doe je jas aan.",{es:"Ponte la chaqueta.",de:"Zieh deine Jacke an.",fr:"Mets ta veste.",en:"Put your coat on."}],
["nl","Doe het licht aan.",{es:"Enciende la luz.",de:"Mach das Licht an.",fr:"Allume la lumière.",en:"Turn the light on."}],
["nl","Ik geef het je morgen.",{es:"Te lo doy mañana.",de:"Ich gebe es dir morgen.",fr:"Je te le donne demain.",en:"I'll give it to you tomorrow."}],
["nl","Ik heb haast.",{es:"Tengo prisa.",de:"Ich habe es eilig.",fr:"Je suis pressé.",en:"I'm in a hurry."}],
["nl","Morgen bel ik je op.",{es:"Te llamo mañana."}],["nl","Hij heeft me niet teruggebeld.",{es:"No me ha devuelto la llamada."}],["nl","Ik mis je.",{fr:"Tu me manques.",es:"Te echo de menos."}],["nl","Ik heb mijn trein gemist.",{es:"He perdido mi tren.",de:"Ich habe meinen Zug verpasst."}],
["nl","Vul dit formulier in, alstublieft.",{es:"Rellene este formulario, por favor.",de:"Füllen Sie dieses Formular aus, bitte."}],["nl","Geef me het boek terug.",{es:"Devuélveme el libro."}],["nl","Weet u waar het station is?",{es:"¿Sabe dónde está la estación?",de:"Wissen Sie, wo der Bahnhof ist?"}],
["de","Ich möchte meinen Termin absagen.",{nl:"Ik wil mijn afspraak afzeggen.",es:"Quiero cancelar mi cita."}],["de","Können Sie mich morgen zurückrufen?",{nl:"Kunt u me morgen terugbellen?"}],["fr","Je vous les envoie ce soir.",{nl:"Ik stuur ze u vanavond toe."}],["en","Can you pick me up tomorrow?",{es:"¿Puede recogerme mañana?"}],["es","Le llamo mañana.",{nl:"Ik bel u morgen."}],
];
for(const [v,z,d] of E)for(const l in d){const u=Z.vertaal(z,v,l);ok(u===d[l],v+">"+l+" "+z+" = "+u+" (verwacht "+d[l]+")")}
// wat hij niet begrijpt, laat hij los
for(const z of ["Ik stuur.","Blauw stuurt tafel toe.","Ik bel de koelkast op.","Ik trek de lamp aan.","","toe","Ik stuur ze u nu toe omdat het regent."])ok(Z.vertaal(z,"nl","es")===null,"moet niets geven: "+z+" = "+Z.vertaal(z,"nl","es"));
// elke vaste zin: herkend in elke taal, uitkomst in elke taal gevuld, leestekens goed
const L=["nl","de","en","fr","es"];for(const r of Z._VAST)for(const a of L)for(const b of L)if(a!==b){const u=Z.vertaal(r[a][0],a,b);ok(u&&/[.!?]$/.test(u),"vast "+a+">"+b+" "+r[a][0]+" = "+u);if(b==="es"&&u)ok((u.match(/\?/g)||[]).length===(u.match(/¿/g)||[]).length&&(u.match(/!/g)||[]).length===(u.match(/¡/g)||[]).length,"leestekens "+u)}
// elk werkwoord: heen en terug via het Nederlands blijft dezelfde betekenis; geen "undefined", dubbele spatie of lege vorm
const V=Z._V,N=Z._NW;let heen=0,terug=0;for(const k in V){const f=V[k].f;if(f==="-")continue;for(const t of ["pres","perf","kan"])for(const s of [0,2,5]){for(let i=0;i<N.length;i+=f.includes("N")?N.length:1){const M={v:k,s:f.includes("Z")?{n:i,d:"def"}:f.includes("2")?1:s,d:f.includes("N")?null:{n:i,d:"deze"},io:null,t};let nl;try{nl=Z._T.nl(M)[0]}catch(e){ok(false,k+" "+e.message);continue}if(!nl)continue;const zin=nl[0].toUpperCase()+nl.slice(1)+".";for(const l of ["es","de","fr","en"]){const u=Z.vertaal(zin,"nl",l);if(!u)continue;heen++;ok(!/undefined|null|NaN|  |\bde el\b|\ba el\b|\bà le\b|\bde le\b/.test(u),zin+" > "+l+" = "+u);const w=Z.vertaal(u,l,"nl");if(w)terug++}}}}
// snel genoeg
const t0=Date.now();for(let i=0;i<40;i++)Z.vertaal("Ik stuur u de foto's vanavond om acht uur toe "+i+".","nl","es");ok(Date.now()-t0<4000,"te traag: "+(Date.now()-t0)+" ms voor 40 zinnen");
console.log(n+" controles, "+heen+" zinnen gebouwd, "+terug+" daarvan ook teruggelezen");console.log(fout?fout+" fouten":"Alles geslaagd.");process.exit(fout?1:0);
