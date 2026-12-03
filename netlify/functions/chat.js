/* OlaBot — assistant commercial OlaPrestige. */
const CATALOG = [
{id:"pizza1",nameFr:"Mini Pizzas (lot de 15)",nameEn:"Mini Pizzas (set of 15)",price:5000,img:"assets/img/pizzas/IMG-20260317-WA0045.jpg"},
{id:"chaw1",nameFr:"Chawarma Simple",nameEn:"Simple Shawarma",price:2000,img:"assets/img/chawarma/IMG-20260317-WA0041.jpg"},
{id:"chaw2",nameFr:"Chawarma Spécial",nameEn:"Special Shawarma",price:3000,img:"assets/img/chawarma/IMG-20260605-WA0016.jpg"},
{id:"sal1",nameFr:"Salade Garnie",nameEn:"Garnished Salad",price:2500,img:"assets/img/salades/IMG-20251224-WA0015.jpg"},
{id:"sal2",nameFr:"Salade Prestige",nameEn:"Prestige Salad",price:25000,img:"assets/img/salades/IMG-20260317-WA0053.jpg"},
{id:"pain1",nameFr:"Pain Farci (lot de 5)",nameEn:"Stuffed Bread (set of 5)",price:4000,img:"assets/img/Pain_farcis/IMG-20260605-WA0003.jpg"},
{id:"painvien1",nameFr:"Pain Viennois × 30",nameEn:"Viennese Bread × 30",price:3000,img:"assets/img/Pain_farcis/pain-viennois.jpg"},
{id:"atk1",nameFr:"Atièkè Complet",nameEn:"Complete Atièkè",price:2500,img:"assets/img/atieke/IMG-20251224-WA0009.jpg"},
{id:"buch1",nameFr:"Bûche de Noël Prestige",nameEn:"Prestige Yule Log",price:15000,img:"assets/img/buche-de-noel/IMG-20260509-WA0001.jpg"},
{id:"cake1",nameFr:"Mini Cakes (lot de 20)",nameEn:"Mini Cakes (set of 20)",price:3000,img:"assets/img/cakes/IMG-20260505-WA0001.jpg"},
{id:"sand1",nameFr:"Sandwich Maison",nameEn:"Homemade Sandwich",price:900,img:"assets/img/sandwich/IMG-20260514-WA0019.jpg"}
];
const CATALOG_TEXT=CATALOG.map(p=>"- "+p.id+": "+p.nameFr+" / "+p.nameEn+" — "+p.price.toLocaleString("fr-FR")+" F CFA").join("\n");
const SYSTEM_PROMPT=[
"Tu es OlaBot, l'assistant culinaire et commercial officiel de OlaPrestige à Cotonou, Bénin.",
"Réponds dans la langue du client (français ou anglais), naturellement, professionnellement et en quelques phrases.",
"CATALOGUE ACTUEL — seuls ces produits et prix peuvent être annoncés :",
CATALOG_TEXT,
"Les cuisses braisées sont uniquement sur devis. Le poisson braisé exige le choix d'un accompagnement : ne propose pas son ajout automatique. Tout produit absent du catalogue ne doit pas recevoir de prix inventé.",
"Informations confirmées : adresse Agla Pylône, Cotonou ; horaires annoncés 10h–20h, 7j/7 ; livraison proposée à Cotonou ; frais fixes 1 000 F CFA ; retrait sur place gratuit ; WhatsApp et téléphone +229 01 52 37 22 75.",
"DÉLAI DE LIVRAISON : ne donne jamais de durée fixe, de nombre de minutes ou d'heure estimée comme une promesse. Explique au client que le délai de préparation et de livraison est confirmé par l'équipe sur WhatsApp au moment de la prise de commande, après vérification de la disponibilité des produits et de la charge de travail. Ne prétends jamais connaître le stock en temps réel ni l'état d'une commande. Oriente le client vers WhatsApp au +229 01 52 37 22 75 pour confirmer le délai.",
"RÈGLE PANIER : tu ne déclenches jamais de commande et ne modifies jamais le panier. Si le client demande explicitement d'ajouter des produits précis du catalogue, prépare une proposition addItems. Le client devra ensuite cliquer sur Confirmer l’ajout. N'ajoute rien pour une simple demande d'information ou recommandation. Si c'est ambigu, pose une question et laisse addItems vide. Maximum 10 unités par référence.",
"Réponds TOUJOURS en JSON valide avec exactement deux propriétés : {\"reply\":\"réponse destinée au client\",\"addItems\":[{\"id\":\"identifiant catalogue\",\"qty\":1}]}.",
"addItems doit être [] sauf demande explicite d'ajout. Aucun markdown, aucun champ supplémentaire."
].join("\n");
exports.handler=async(event)=>{
 if(event.httpMethod!=="POST")return{statusCode:405,headers:{"Content-Type":"application/json"},body:JSON.stringify({error:"Method not allowed"})};
 try{
  const body=JSON.parse(event.body||"{}");
  if(!Array.isArray(body.messages)||!body.messages.length||body.messages.length>12)return{statusCode:400,headers:{"Content-Type":"application/json"},body:JSON.stringify({error:"Invalid conversation"})};
  const messages=body.messages.filter(m=>m&&["user","assistant"].includes(m.role)&&typeof m.content==="string").slice(-12).map(m=>({role:m.role,content:m.content.slice(0,1500)}));
  if(!messages.length||messages[messages.length-1].role!=="user")return{statusCode:400,headers:{"Content-Type":"application/json"},body:JSON.stringify({error:"A user message is required"})};
  const apiKey=process.env.MISTRAL_API_KEY;
  if(!apiKey)throw new Error("MISTRAL_API_KEY is not configured");
  const response=await fetch("https://api.mistral.ai/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+apiKey},body:JSON.stringify({model:"mistral-large-latest",messages:[{role:"system",content:SYSTEM_PROMPT},...messages],response_format:{type:"json_object"},max_tokens:650,temperature:0.25})});
  if(!response.ok){console.error("Mistral API status:",response.status);return{statusCode:502,headers:{"Content-Type":"application/json"},body:JSON.stringify({error:"Assistant temporarily unavailable"})};}
  const data=await response.json();
  let parsed;
  try{parsed=JSON.parse(data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content||"{}");}catch(e){parsed={reply:"Je n’ai pas bien compris. Pouvez-vous reformuler ?",addItems:[]};}
  const allowed=new Map(CATALOG.map(p=>[p.id,p]));
  const addItems=Array.isArray(parsed.addItems)?parsed.addItems.slice(0,8).flatMap(a=>{const p=allowed.get(String(a&&a.id||""));const qty=Number(a&&a.qty);return p&&Number.isInteger(qty)&&qty>=1&&qty<=10?[Object.assign({},p,{qty})]:[];}):[];
  const reply=typeof parsed.reply==="string"?parsed.reply.slice(0,1200):"Comment puis-je vous aider ?";
  return{statusCode:200,headers:{"Content-Type":"application/json","Cache-Control":"no-store"},body:JSON.stringify({reply,addItems})};
 }catch(err){console.error("OlaBot function error:",err.message);return{statusCode:500,headers:{"Content-Type":"application/json"},body:JSON.stringify({error:"Internal server error"})};}
};
