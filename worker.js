/* OlaPrestige — Cloudflare Worker + Static Assets + OlaBot API. */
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
const CATALOG_TEXT = CATALOG.map(p => "- " + p.id + ": " + p.nameFr + " / " + p.nameEn + " — " + p.price.toLocaleString("fr-FR") + " F CFA").join("\n");
const SYSTEM_PROMPT = [
  "Tu es OlaBot, l'assistant culinaire et commercial officiel de OlaPrestige à Cotonou, Bénin.",
  "Réponds dans la langue du client (français ou anglais), naturellement, professionnellement et en quelques phrases.",
  "CATALOGUE ACTUEL — seuls ces produits et prix peuvent être annoncés :",
  CATALOG_TEXT,
  "Les cuisses braisées sont uniquement sur devis. Le poisson braisé exige le choix d'un accompagnement : ne propose pas son ajout automatique. Tout produit absent du catalogue ne doit pas recevoir de prix inventé.",
  "Informations confirmées : adresse Agla Pylône, Cotonou ; horaires annoncés 10h–20h, 7j/7 ; livraison proposée à Cotonou ; frais fixes 1 000 F CFA ; retrait sur place gratuit ; WhatsApp et téléphone +229 01 52 37 22 75.",
  "DÉLAI DE LIVRAISON : ne donne jamais de durée fixe, de nombre de minutes ou d'heure estimée comme une promesse. Explique au client que le délai de préparation et de livraison est confirmé par l'équipe sur WhatsApp au moment de la prise de commande, après vérification de la disponibilité des produits et de la charge de travail. Ne prétends jamais connaître le stock en temps réel ni l'état d'une commande. Oriente le client vers WhatsApp au +229 01 52 37 22 75 pour confirmer le délai.",
  "RÈGLE PANIER : pour une demande d’achat explicite portant sur un ou plusieurs produits précis du catalogue, prépare addItems avec les identifiants exacts et les quantités. Le site affichera une carte avec le bouton Confirmer l’ajout ; le client doit cliquer sur ce bouton avant toute modification du panier. Ne demande jamais au client de confirmer cet ajout sur WhatsApp. N’ajoute rien pour une simple demande d’information ou recommandation. Si le produit ou la quantité est ambigu, pose une question et laisse addItems vide. Maximum 10 unités par référence.",
  "Réponds TOUJOURS en JSON valide avec exactement deux propriétés : reply (texte destiné au client) et addItems (liste des articles à proposer).",
  "addItems doit être [] sauf demande explicite d'ajout. Aucun markdown, aucun champ supplémentaire."
].join("\n");

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store"}
  });
}


function normalizeOrderText(value) {
  return String(value || "").toLocaleLowerCase("fr").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function detectExplicitCartRequest(messages) {
  const lastUser = [...messages].reverse().find(m => m.role === "user");
  if (!lastUser) return null;
  const text = normalizeOrderText(lastUser.content);
  const intent = /\b(je voudrais|je veux|je prends|je vais prendre|je commande|commander|ajoute|ajouter|mets|mettre|donne moi|i want|i would like|id like|i ll take|add|order)\b/.test(text);
  if (!intent) return null;

  const aliases = {
    pizza1:["mini pizzas","mini pizza"],
    chaw1:["chawarma simple","chawarmas simples","shawarma simple","shawarmas simple"],
    chaw2:["chawarma special","chawarmas special","chawarmas speciaux","chawarma speciaux","shawarma special","shawarmas special","shawarmas speciaux"],
    sal1:["salade garnie","salades garnies"],
    sal2:["salade prestige","salades prestige"],
    pain1:["pain farci","pains farcis"],
    painvien1:["pain viennois","pains viennois"],
    atk1:["atieke complet","atieke complete"],
    buch1:["buche de noel prestige","buche prestige"],
    cake1:["mini cakes","mini cake"],
    sand1:["sandwich maison","sandwichs maison"]
  };
  const matches = CATALOG.filter(product => (aliases[product.id] || []).some(alias => text.includes(alias)));
  if (matches.length !== 1) return null;

  const quantityWords = {un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10};
  const numberMatch = text.match(/\b(10|[1-9])\b/);
  const wordMatch = text.match(/\b(un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\b/);
  const qty = numberMatch ? Number(numberMatch[1]) : (wordMatch ? quantityWords[wordMatch[1]] : 1);
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) return null;

  const product = matches[0];
  const total = product.price * qty;
  return {
    items:[{...product,qty}],
    reply:"J’ai préparé votre proposition : " + qty + " × " + product.nameFr +
      " à " + product.price.toLocaleString("fr-FR") + " F CFA, soit " +
      total.toLocaleString("fr-FR") +
      " F CFA. Cliquez sur « Confirmer l’ajout » pour les ajouter à votre panier."
  };
}

async function handleReviews(request, env) {
  if (!env.REVIEWS_DB) return json({error:"Reviews are temporarily unavailable"}, 503);
  if (request.method === "GET") {
    try {
      const summary = await env.REVIEWS_DB.prepare(
        "SELECT COUNT(*) AS count, COALESCE(AVG(rating), 0) AS average FROM reviews WHERE status = 'approved'"
      ).first();
      const {results = []} = await env.REVIEWS_DB.prepare(
        "SELECT id, customer_name, rating, product, comment, created_at FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 30"
      ).all();
      return json({summary:{count:Number(summary?.count || 0),average:Number(summary?.average || 0)},reviews:results});
    } catch (error) {
      console.error("Reviews read error:", error?.message || "Unknown error");
      return json({error:"Unable to load reviews"}, 500);
    }
  }
  if (request.method !== "POST") return json({error:"Method not allowed"}, 405);
  try {
    const body = await request.json();
    if (typeof body.website === "string" && body.website.trim()) return json({error:"Invalid submission"}, 400);
    const name = String(body.name || "").trim().replace(/\s+/g," ");
    const product = String(body.product || "").trim().replace(/\s+/g," ");
    const comment = String(body.comment || "").trim();
    const rating = Number(body.rating);
    const orderReference = String(body.orderReference || "").trim().slice(0,40);
    if (name.length < 2 || name.length > 60) return json({error:"Invalid name"}, 400);
    if (product.length < 2 || product.length > 100) return json({error:"Invalid product"}, 400);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({error:"Invalid rating"}, 400);
    if (comment.length < 10 || comment.length > 1200) return json({error:"Invalid comment"}, 400);

    const ip = request.headers.get("CF-Connecting-IP");
    let ipHash = null;
    if (ip) {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|olaprestige-review-limit"));
      ipHash = Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2,"0")).join("");
      const recent = await env.REVIEWS_DB.prepare(
        "SELECT COUNT(*) AS total FROM reviews WHERE ip_hash = ? AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day')"
      ).bind(ipHash).first();
      if (Number(recent?.total || 0) >= 2) return json({error:"rate_limited"}, 429);
    }

    await env.REVIEWS_DB.prepare(
      "INSERT INTO reviews (id, customer_name, rating, product, comment, order_reference, status, ip_hash) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)"
    ).bind(crypto.randomUUID(),name,rating,product,comment,orderReference || null,ipHash).run();
    return json({success:true,message:"Review received and awaiting moderation."}, 201);
  } catch (error) {
    console.error("Reviews submission error:", error?.message || "Unknown error");
    return json({error:"Unable to submit review"}, 500);
  }
}

async function handleChat(request, env) {
  if (request.method !== "POST") return json({error:"Method not allowed"}, 405);
  try {
    const body = await request.json();
    if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > 12) {
      return json({error:"Invalid conversation"}, 400);
    }
    const messages = body.messages
      .filter(m => m && ["user","assistant"].includes(m.role) && typeof m.content === "string")
      .slice(-12)
      .map(m => ({role:m.role, content:m.content.slice(0,1500)}));
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return json({error:"A user message is required"}, 400);
    }
    if (!env.AI) {
      console.error("Workers AI binding is not configured");
      return json({error:"Assistant temporarily unavailable"}, 503);
    }

    let data;
    try {
      data = await env.AI.run("@cf/zai-org/glm-4.7-flash", {
        messages:[{role:"system",content:SYSTEM_PROMPT}, ...messages],
        response_format:{type:"json_object"},
        chat_template_kwargs:{enable_thinking:false},
        max_completion_tokens:900,
        temperature:0.25
      });
    } catch (error) {
      console.error("Workers AI inference error:", error?.message || "Unknown error");
      return json({error:"Assistant temporarily unavailable"}, 502);
    }

    // Workers AI peut renvoyer le contenu sous forme de blocs de texte.
    const choiceContent = data?.choices?.[0]?.message?.content;
    const firstContentBlock = Array.isArray(choiceContent) ? choiceContent[0] : null;
    console.log("Workers AI response shape:", JSON.stringify({
      topLevelKeys: data && typeof data === "object" ? Object.keys(data) : [],
      choicesIsArray: Array.isArray(data?.choices),
      messageKeys: data?.choices?.[0]?.message && typeof data.choices[0].message === "object" ? Object.keys(data.choices[0].message) : [],
      choiceContentType: typeof choiceContent,
      choiceContentIsNull: choiceContent === null,
      choiceContentIsArray: Array.isArray(choiceContent),
      choiceContentKeys: choiceContent && typeof choiceContent === "object" && !Array.isArray(choiceContent) ? Object.keys(choiceContent) : [],
      finishReason: data?.choices?.[0]?.finish_reason ?? null,
      reasoningContentType: typeof data?.choices?.[0]?.message?.reasoning_content,
      reasoningContentLength: typeof data?.choices?.[0]?.message?.reasoning_content === "string" ? data.choices[0].message.reasoning_content.length : null,
      refusalType: typeof data?.choices?.[0]?.message?.refusal,
      choiceTextType: typeof data?.choices?.[0]?.text,
      firstBlockType: typeof firstContentBlock,
      firstBlockKeys: firstContentBlock && typeof firstContentBlock === "object" ? Object.keys(firstContentBlock) : []
    }));

    function extractText(value, depth = 0) {
      if (depth > 5 || value == null) return "";
      if (typeof value === "string") return value;
      if (Array.isArray(value)) return value.map(part => extractText(part, depth + 1)).filter(Boolean).join("\\n");
      if (typeof value === "object") {
        if (typeof value.text === "string") return value.text;
        if (typeof value.output_text === "string") return value.output_text;
        if (typeof value.content === "string" || Array.isArray(value.content)) return extractText(value.content, depth + 1);
      }
      return "";
    }

    let parsed;
    const generatedText = extractText(data?.response)
      || extractText(choiceContent)
      || extractText(data?.choices?.[0]?.message?.reasoning_content)
      || extractText(data?.choices?.[0]?.text)
      || extractText(data?.result?.response);
    try {
      parsed = JSON.parse(generatedText || "{}");
    } catch {
      parsed = {reply:"Je n’ai pas bien compris. Pouvez-vous reformuler ?",addItems:[]};
    }

    const allowed = new Map(CATALOG.map(p => [p.id,p]));
    const modelItems = Array.isArray(parsed.addItems)
      ? parsed.addItems.slice(0,8).flatMap(item => {
          const product = allowed.get(String(item?.id || ""));
          const qty = Number(item?.qty);
          return product && Number.isInteger(qty) && qty >= 1 && qty <= 10
            ? [{...product,qty}]
            : [];
        })
      : [];
    const explicitOrder = detectExplicitCartRequest(messages);
    const addItems = explicitOrder ? explicitOrder.items : modelItems;
    const reply = explicitOrder
      ? explicitOrder.reply
      : (typeof parsed.reply === "string" ? parsed.reply.slice(0,1200) : "Comment puis-je vous aider ?");
    return json({reply,addItems});
  } catch (error) {
    console.error("OlaBot Worker error:", error?.message || "Unknown error");
    return json({error:"Internal server error"}, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat") return handleChat(request, env);
    if (url.pathname === "/api/reviews") return handleReviews(request, env);
    return env.ASSETS.fetch(request);
  }
};
