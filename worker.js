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
  {id:"sand1",nameFr:"Sandwich Maison",nameEn:"Homemade Sandwich",price:900,img:"assets/img/sandwich/IMG-20260514-WA0019.jpg"},
  {id:"pizza-marguerita",nameFr:"Pizza Marguerita",nameEn:"Margherita Pizza",price:5000,img:"logo.png"},
  {id:"pizza-vegetarienne",nameFr:"Pizza Végétarienne",nameEn:"Vegetarian Pizza",price:5500,img:"logo.png"},
  {id:"pizza-reine",nameFr:"Pizza Reine",nameEn:"Queen Pizza",price:6500,img:"logo.png"},
  {id:"pizza-poulet-creme",nameFr:"Pizza Poulet crème",nameEn:"Creamy Chicken Pizza",price:8000,img:"logo.png"},
  {id:"pizza-carnivore",nameFr:"Pizza Carnivore",nameEn:"Carnivore Pizza",price:9000,img:"logo.png"},
  {id:"pizza-oceane",nameFr:"Pizza Océane",nameEn:"Ocean Pizza",price:10000,img:"logo.png"},
  {id:"pizza-olaprestige",nameFr:"Pizza OlaPrestige",nameEn:"OlaPrestige Pizza",price:10000,img:"logo.png"},
  {id:"poisson1-akassa",nameFr:"Poisson Braisé (Akassa)",nameEn:"Braised Fish (Akassa)",price:5000,img:"assets/img/poissons/poisson-braise.jpg"},
  {id:"poisson1-couscous",nameFr:"Poisson Braisé (Couscous)",nameEn:"Braised Fish (Couscous)",price:5000,img:"assets/img/poissons/poisson-braise.jpg"},
  {id:"poisson1-riz",nameFr:"Poisson Braisé (Riz)",nameEn:"Braised Fish (Rice)",price:5000,img:"assets/img/poissons/poisson-braise.jpg"},
  {id:"poisson1-pterouge",nameFr:"Poisson Braisé (Pâte rouge)",nameEn:"Braised Fish (Red paste)",price:5000,img:"assets/img/poissons/poisson-braise.jpg"},
  {id:"poisson1-piron",nameFr:"Poisson Braisé (Piron)",nameEn:"Braised Fish (Piron)",price:5000,img:"assets/img/poissons/poisson-braise.jpg"},
  {id:"drink-bissap-25",nameFr:"Jus de Bissap — 25 FCFA",nameEn:"Hibiscus juice — 25 FCFA",price:25,img:"logo.png"},
  {id:"drink-bissap-50",nameFr:"Jus de Bissap — 50 FCFA",nameEn:"Hibiscus juice — 50 FCFA",price:50,img:"logo.png"},
  {id:"drink-bissap-100",nameFr:"Jus de Bissap — 100 FCFA",nameEn:"Hibiscus juice — 100 FCFA",price:100,img:"logo.png"},
  {id:"drink-ananas-25",nameFr:"Jus d’ananas — 25 FCFA",nameEn:"Pineapple juice — 25 FCFA",price:25,img:"logo.png"},
  {id:"drink-ananas-50",nameFr:"Jus d’ananas — 50 FCFA",nameEn:"Pineapple juice — 50 FCFA",price:50,img:"logo.png"},
  {id:"drink-ananas-100",nameFr:"Jus d’ananas — 100 FCFA",nameEn:"Pineapple juice — 100 FCFA",price:100,img:"logo.png"},
  {id:"drink-cafe-lait-50",nameFr:"Café au lait — 50 FCFA",nameEn:"Coffee with milk — 50 FCFA",price:50,img:"logo.png"},
  {id:"drink-cafe-lait-100",nameFr:"Café au lait — 100 FCFA",nameEn:"Coffee with milk — 100 FCFA",price:100,img:"logo.png"},
  {id:"drink-glace-25",nameFr:"Glace — 25 FCFA",nameEn:"Ice treat — 25 FCFA",price:25,img:"logo.png"},
  {id:"drink-menthe-lait-100",nameFr:"Menthe au lait — 100 FCFA",nameEn:"Mint milk drink — 100 FCFA",price:100,img:"logo.png"},
  {id:"drink-menthe-lait-300",nameFr:"Menthe au lait — 300 FCFA",nameEn:"Mint milk drink — 300 FCFA",price:300,img:"logo.png"},
  {id:"drink-yaourt-100",nameFr:"Yaourt — 100 FCFA",nameEn:"Yogurt — 100 FCFA",price:100,img:"logo.png"},
  {id:"drink-yaourt-300",nameFr:"Yaourt — 300 FCFA",nameEn:"Yogurt — 300 FCFA",price:300,img:"logo.png"},
  {id:"drink-yaourt-500",nameFr:"Yaourt — 500 FCFA",nameEn:"Yogurt — 500 FCFA",price:500,img:"logo.png"},
  {id:"drink-yaourt-1000",nameFr:"Yaourt — 1 000 FCFA",nameEn:"Yogurt — 1,000 FCFA",price:1000,img:"logo.png"},
  {id:"drink-gingembre-1500",nameFr:"Jus de gingembre nature — 1 litre",nameEn:"Natural ginger juice — 1 litre",price:1500,img:"logo.png"}
];
const CATALOG_TEXT = CATALOG.map(p => "- " + p.id + ": " + p.nameFr + " / " + p.nameEn + " — " + p.price.toLocaleString("fr-FR") + " F CFA").join("\n");
const SYSTEM_PROMPT = [
  "Tu es OlaBot, l'assistant culinaire et commercial officiel de OlaPrestige à Cotonou, Bénin.",
  "Réponds dans la langue du client (français ou anglais), naturellement, professionnellement et en quelques phrases.",
  "CATALOGUE ACTUEL — seuls ces produits et prix peuvent être annoncés :",
  CATALOG_TEXT,
  "Les cuisses braisées sont uniquement sur devis. Le poisson braisé est proposé à 5 000 F CFA avec un accompagnement obligatoire : Akassa, Couscous, Riz, Pâte rouge ou Piron. N’ajoute jamais le poisson sans accompagnement. Les boissons ont plusieurs tarifs : demande le format ou le tarif avant de préparer l’ajout si le client ne l’a pas précisé. Tout produit absent du catalogue ne doit pas recevoir de prix inventé.",
  "Informations confirmées : adresse Agla Pylône, Cotonou ; commandes acceptées le lundi de 09h00 à 23h00 et du mardi au dimanche de 20h00 à 23h00 (heure du Bénin) ; livraison proposée à Cotonou ; frais fixes 1 000 F CFA ; retrait sur place gratuit ; WhatsApp et téléphone +229 01 52 37 22 75.",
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
    sand1:["sandwich maison","sandwichs maison"],
    "pizza-marguerita":["pizza marguerita","pizza margherita","pizzas marguerita","pizzas margherita"],
    "pizza-vegetarienne":["pizza vegetarienne","pizza vegetale","pizzas vegetariennes","pizzas vegetales"],
    "pizza-reine":["pizza reine","pizzas reines"],
    "pizza-poulet-creme":["pizza poulet creme","pizza au poulet","pizzas poulet creme"],
    "pizza-carnivore":["pizza carnivore","pizzas carnivores"],
    "pizza-oceane":["pizza oceane","pizza aux fruits de mer","pizzas oceane"],
    "pizza-olaprestige":["pizza olaprestige","pizza ola prestige","pizzas olaprestige"],
    "poisson1-akassa":["poisson braise akassa","poisson avec akassa","poisson braise avec akassa","poisson braise avec de l akassa","poissons braises avec akassa"],
    "poisson1-couscous":["poisson braise couscous","poisson avec couscous","poisson braise avec couscous","poisson braise avec du couscous","poissons braises avec couscous"],
    "poisson1-riz":["poisson braise riz","poisson avec riz","poisson braise avec riz","poisson braise avec du riz","poissons braises avec riz","poissons braises avec du riz"],
    "poisson1-pterouge":["poisson braise pate rouge","poisson avec pate rouge","poisson braise avec pate rouge","poisson braise avec de la pate rouge","poissons braises avec pate rouge"],
    "poisson1-piron":["poisson braise piron","poisson avec piron","poisson braise avec piron","poisson braise avec du piron","poissons braises avec piron"],
    "drink-bissap-25":["bissap 25","jus bissap 25"],
    "drink-bissap-50":["bissap 50","jus bissap 50"],
    "drink-bissap-100":["bissap 100","jus bissap 100"],
    "drink-ananas-25":["ananas 25","jus ananas 25"],
    "drink-ananas-50":["ananas 50","jus ananas 50"],
    "drink-ananas-100":["ananas 100","jus ananas 100"],
    "drink-cafe-lait-50":["cafe au lait 50"],
    "drink-cafe-lait-100":["cafe au lait 100"],
    "drink-glace-25":["glace 25"],
    "drink-menthe-lait-100":["menthe au lait 100"],
    "drink-menthe-lait-300":["menthe au lait 300"],
    "drink-yaourt-100":["yaourt 100","yaourts 100"],
    "drink-yaourt-300":["yaourt 300","yaourts 300"],
    "drink-yaourt-500":["yaourt 500","yaourts 500"],
    "drink-yaourt-1000":["yaourt 1000","yaourts 1000"],
    "drink-gingembre-1500":["gingembre 1500","jus de gingembre 1500"]
  };
  const matches = CATALOG.filter(product => (aliases[product.id] || []).some(alias => text.includes(alias)));
  if (matches.length !== 1) return null;

  const product = matches[0];
  const quantityWords = {un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10};
  const matchedAlias = (aliases[product.id] || []).find(alias => text.includes(alias)) || "";
  const quantityContext = product.id.startsWith("drink-") && matchedAlias
    ? text.slice(0, text.indexOf(matchedAlias))
    : text;
  const numberMatch = quantityContext.match(/\b(10|[1-9])\b/);
  const wordMatch = quantityContext.match(/\b(un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\b/);
  const qty = numberMatch ? Number(numberMatch[1]) : (wordMatch ? quantityWords[wordMatch[1]] : 1);
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) return null;
  const total = product.price * qty;
  return {
    items:[{...product,qty}],
    reply:"J’ai préparé votre proposition : " + qty + " × " + product.nameFr +
      " à " + product.price.toLocaleString("fr-FR") + " F CFA, soit " +
      total.toLocaleString("fr-FR") +
      " F CFA. Cliquez sur « Confirmer l’ajout » pour les ajouter à votre panier."
  };
}

async function handleReviewAdmin(request, env) {
  const db = env.REVIEWS_DB;
  if (!db) return json({error:"service_unavailable"},503);
  const url = new URL(request.url);
  if (request.method === "POST") {
    const origin = request.headers.get("Origin");
    if (!origin || origin !== url.origin) return json({error:"invalid_origin"},403);
  }
  const customer = await accountCurrentCustomer(request, db);
  if (!customer) return json({error:"authentication_required"},401);
  const admin = await db.prepare(
    "SELECT 1 AS allowed FROM review_admins WHERE customer_id = ? LIMIT 1"
  ).bind(customer.id).first();
  if (!admin) return json({error:"forbidden"},403);

  if (request.method === "GET") {
    const status = url.searchParams.get("status") || "pending";
    if (!["pending","approved","rejected","count"].includes(status)) return json({error:"invalid_status"},400);
    if (status === "count") {
      const row = await db.prepare("SELECT COUNT(*) AS pending_count FROM reviews WHERE status = 'pending'").first();
      return json({pendingCount:Number(row?.pending_count || 0)});
    }
    const {results = []} = await db.prepare(
      "SELECT id, customer_name, rating, product, comment, order_reference, status, created_at FROM reviews WHERE status = ? ORDER BY created_at ASC LIMIT 100"
    ).bind(status).all();
    return json({reviews:results,status});
  }
  if (request.method !== "POST") return json({error:"method_not_allowed"},405);
  try {
    const body = await request.json();
    const id = String(body.id || "").trim();
    const action = String(body.action || "");
    if (!/^[a-f0-9-]{36}$/i.test(id) || !["approve","reject"].includes(action)) {
      return json({error:"invalid_request"},400);
    }
    const nextStatus = action === "approve" ? "approved" : "rejected";
    const result = await db.prepare(
      "UPDATE reviews SET status = ?, approved_at = CASE WHEN ? = 'approved' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE NULL END WHERE id = ? AND status = 'pending'"
    ).bind(nextStatus,nextStatus,id).run();
    if (!Number(result?.meta?.changes || 0)) return json({error:"review_not_pending"},409);
    return json({success:true,status:nextStatus});
  } catch (error) {
    console.error("Review moderation error:",error?.message || "Unknown error");
    return json({error:"moderation_failed"},500);
  }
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



const ACCOUNT_SESSION_COOKIE = "ola_session";
const ACCOUNT_SESSION_SECONDS = 60 * 60 * 24 * 30;
const ACCOUNT_PASSWORD_ITERATIONS = 100000;

function accountCookie(token, maxAge = ACCOUNT_SESSION_SECONDS) {
  return ACCOUNT_SESSION_COOKIE + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
}
function accountCookieClear() {
  return ACCOUNT_SESSION_COOKIE + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}
function accountCookieValue(request) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.split(";").map(part => part.trim()).find(part => part.startsWith(ACCOUNT_SESSION_COOKIE + "="));
  return match ? match.slice(ACCOUNT_SESSION_COOKIE.length + 1) : "";
}
function accountHex(bytes) {
  return Array.from(new Uint8Array(bytes)).map(byte => byte.toString(16).padStart(2, "0")).join("");
}
async function accountDigest(value) {
  return accountHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}
function accountRandomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes).map(byte => byte.toString(16).padStart(2, "0")).join("");
}
async function accountPasswordHash(password, saltHex, setStage = () => {}) {
  setStage("password_salt");
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map(byte => parseInt(byte, 16)));
  setStage("password_import");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  setStage("password_derive");
  const bits = await crypto.subtle.deriveBits(
    {name:"PBKDF2", salt, iterations:ACCOUNT_PASSWORD_ITERATIONS, hash:"SHA-256"},
    key, 256
  );
  setStage("password_encode");
  return accountHex(bits);
}
async function accountRateLimit(db, email, ipHash) {
  const row = await db.prepare(
    "SELECT COUNT(*) AS total FROM customer_auth_attempts WHERE email_key = ? AND attempted_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-15 minutes')"
  ).bind(email).first();
  if (Number(row?.total || 0) >= 8) return false;
  if (ipHash) {
    const ipRow = await db.prepare(
      "SELECT COUNT(*) AS total FROM customer_auth_attempts WHERE ip_hash = ? AND attempted_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-15 minutes')"
    ).bind(ipHash).first();
    if (Number(ipRow?.total || 0) >= 20) return false;
  }
  return true;
}
async function accountRecordAttempt(db, email, ipHash, succeeded) {
  await db.prepare(
    "INSERT INTO customer_auth_attempts (id,email_key,ip_hash,succeeded) VALUES (?,?,?,?)"
  ).bind(crypto.randomUUID(), email, ipHash, succeeded ? 1 : 0).run();
}
async function accountCreateSession(db, customerId) {
  const token = accountRandomToken();
  const tokenHash = await accountDigest(token);
  const expiresAt = new Date(Date.now() + ACCOUNT_SESSION_SECONDS * 1000).toISOString();
  await db.prepare(
    "INSERT INTO customer_sessions (id,customer_id,token_hash,expires_at) VALUES (?,?,?,?)"
  ).bind(crypto.randomUUID(), customerId, tokenHash, expiresAt).run();
  return token;
}
async function accountCurrentCustomer(request, db) {
  const token = accountCookieValue(request);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = await accountDigest(token);
  const row = await db.prepare(
    "SELECT c.id,c.email,c.display_name,c.phone,c.email_verified_at,c.status FROM customer_sessions s JOIN customers c ON c.id=s.customer_id WHERE s.token_hash=? AND s.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ','now') LIMIT 1"
  ).bind(tokenHash).first();
  if (!row || row.status !== "active") return null;
  await db.prepare(
    "UPDATE customer_sessions SET last_seen_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE token_hash=?"
  ).bind(tokenHash).run();
  return row;
}
async function handleAccount(request, env) {
  if (!env.REVIEWS_DB) return json({error:"account_unavailable"},503);
  const url = new URL(request.url);
  const db = env.REVIEWS_DB;
  const action = url.pathname.split("/").filter(Boolean).pop();
  if (request.method === "POST") {
    const origin = request.headers.get("Origin");
    if (action === "delete" || action === "recover" ? origin !== url.origin : (origin && origin !== url.origin)) {
      return json({error:"invalid_origin"},403);
    }
  }
  if (action === "me" && request.method === "GET") {
    const customer = await accountCurrentCustomer(request, db);
    if (!customer) return json({authenticated:false});
    const admin = await db.prepare("SELECT 1 AS allowed FROM review_admins WHERE customer_id = ? LIMIT 1").bind(customer.id).first();
    return json({authenticated:true,customer:{
      id:customer.id,email:customer.email,name:customer.display_name,phone:customer.phone || "",
      emailVerified:Boolean(customer.email_verified_at),isAdmin:Boolean(admin)
    }});
  }
  if (action === "logout" && request.method === "POST") {
    const token = accountCookieValue(request);
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      await db.prepare("DELETE FROM customer_sessions WHERE token_hash=?").bind(await accountDigest(token)).run();
    }
    return new Response(JSON.stringify({success:true}),{
      status:200,
      headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Set-Cookie":accountCookieClear()}
    });
  }
  if (action === "recover" && request.method === "POST") {
    let recoveryStage = "session_lookup";
    try {
      const customer = await accountCurrentCustomer(request, db);
      if (!customer) return json({error:"authentication_required"},401);
      recoveryStage = "request_parse";
      const body = await request.json();
      const email = String(body.email || "").trim().toLowerCase();
      const newPassword = String(body.newPassword || "");
      recoveryStage = "input_validation";
      if (email !== String(customer.email || "").trim().toLowerCase()) return json({error:"recovery_email_mismatch"},400);
      if (body.confirmation !== "REINITIALISER") return json({error:"recovery_confirmation_mismatch"},400);
      if (newPassword.length < 10 || newPassword.length > 128 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) return json({error:"weak_password"},400);
      recoveryStage = "rate_limit";
      const ip = request.headers.get("CF-Connecting-IP") || "";
      const ipHash = ip ? await accountDigest(ip + "|olaprestige-account-rate-limit") : null;
      const emailKey = customer.email.toLowerCase();
      if (!(await accountRateLimit(db,emailKey,ipHash))) return json({error:"too_many_attempts"},429);
      recoveryStage = "record_attempt";
      await accountRecordAttempt(db,emailKey,ipHash,true);
      recoveryStage = "password_hash";
      const salt = accountRandomToken().slice(0,32);
      const passwordHash = await accountPasswordHash(newPassword,salt);
      recoveryStage = "update_password";
      const update = await db.prepare("UPDATE customers SET password_hash=?,password_salt=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND email=? AND status='active'").bind(passwordHash,salt,customer.id,email).run();
      if (!Number(update?.meta?.changes || 0)) return json({error:"authentication_required"},401);
      recoveryStage = "invalidate_sessions";
      await db.prepare("DELETE FROM customer_sessions WHERE customer_id=?").bind(customer.id).run();
      recoveryStage = "create_session";
      const token = await accountCreateSession(db,customer.id);
      recoveryStage = "complete";
      return new Response(JSON.stringify({success:true}),{status:200,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Set-Cookie":accountCookie(token)}});
    } catch (error) {
      const diagnosticError = String(error?.name || "Error") + ": " + String(error?.message || "Unknown error");
      console.error("Password recovery error:",recoveryStage,diagnosticError);
      return json({error:"recovery_failed",stage:recoveryStage},500);
    }
  }
  if (action === "password" && request.method === "POST") {
    try {
      const customer = await accountCurrentCustomer(request, db);
      if (!customer) return json({error:"authentication_required"},401);
      const body = await request.json();
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (!currentPassword || currentPassword.length > 128 || newPassword.length > 128) return json({error:"confirmation_required"},400);
      if (newPassword.length < 10 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) return json({error:"weak_password"},400);
      if (currentPassword === newPassword) return json({error:"weak_password"},400);
      const ip = request.headers.get("CF-Connecting-IP") || "";
      const ipHash = ip ? await accountDigest(ip + "|olaprestige-account-rate-limit") : null;
      const emailKey = customer.email.toLowerCase();
      if (!(await accountRateLimit(db,emailKey,ipHash))) return json({error:"too_many_attempts"},429);
      const credentials = await db.prepare("SELECT password_hash,password_salt FROM customers WHERE id=? AND status='active' LIMIT 1").bind(customer.id).first();
      if (!credentials) return json({error:"authentication_required"},401);
      const candidate = await accountPasswordHash(currentPassword,credentials.password_salt);
      const valid = candidate === credentials.password_hash;
      await accountRecordAttempt(db,emailKey,ipHash,valid);
      if (!valid) return json({error:"invalid_password"},401);
      const salt = accountRandomToken().slice(0,32);
      const passwordHash = await accountPasswordHash(newPassword,salt);
      await db.prepare("UPDATE customers SET password_hash=?,password_salt=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND status='active'").bind(passwordHash,salt,customer.id).run();
      return json({success:true});
    } catch (error) {
      console.error("Password change error:",error?.message || "Unknown error");
      return json({error:"account_request_failed"},500);
    }
  }
  if (action === "delete" && request.method === "POST") {
    try {
      const customer = await accountCurrentCustomer(request, db);
      if (!customer) return json({error:"authentication_required"},401);
      const body = await request.json();
      const password = String(body.password || "");
      if (!password || password.length > 128 || body.confirm !== true) return json({error:"confirmation_required"},400);
      const ip = request.headers.get("CF-Connecting-IP") || "";
      const ipHash = ip ? await accountDigest(ip + "|olaprestige-account-rate-limit") : null;
      const emailKey = customer.email.toLowerCase();
      if (!(await accountRateLimit(db,emailKey,ipHash))) return json({error:"too_many_attempts"},429);
      const credentials = await db.prepare("SELECT password_hash,password_salt FROM customers WHERE id=? AND status='active' LIMIT 1").bind(customer.id).first();
      if (!credentials) return json({error:"authentication_required"},401);
      const candidate = await accountPasswordHash(password,credentials.password_salt);
      const valid = candidate === credentials.password_hash;
      await accountRecordAttempt(db,emailKey,ipHash,valid);
      if (!valid) return json({error:"invalid_password"},401);
      const tombstoneEmail = "deleted+" + crypto.randomUUID() + "@accounts.olaprestige.invalid";
      const replacementHash = accountRandomToken();
      const replacementSalt = accountRandomToken().slice(0,32);
      await db.batch([
        db.prepare("UPDATE customers SET email=?,display_name='Compte supprimé',phone=NULL,password_hash=?,password_salt=?,email_verified_at=NULL,status='deleted',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND status='active'").bind(tombstoneEmail,replacementHash,replacementSalt,customer.id),
        db.prepare("DELETE FROM customer_sessions WHERE customer_id=?").bind(customer.id),
        db.prepare("DELETE FROM review_admins WHERE customer_id=?").bind(customer.id)
      ]);
      return new Response(JSON.stringify({success:true}),{status:200,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Set-Cookie":accountCookieClear()}});
    } catch (error) {
      console.error("Account deletion error:",error?.message || "Unknown error");
      return json({error:"account_request_failed"},500);
    }
  }
  if (action !== "register" && action !== "login") return json({error:"not_found"},404);
  if (request.method !== "POST") return json({error:"method_not_allowed"},405);
  let diagnosticStage = "request_parse";
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const ipHash = ip ? await accountDigest(ip + "|olaprestige-account-rate-limit") : null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254 || password.length > 128) {
      return json({error:"invalid_credentials"},400);
    }
    diagnosticStage = "rate_limit";
    if (!(await accountRateLimit(db,email,ipHash))) return json({error:"too_many_attempts"},429);
    if (action === "register") {
      if (body.consent !== true) return json({error:"consent_required"},400);
      const name = String(body.name || "").trim().replace(/\s+/g," ");
      const phone = String(body.phone || "").trim().slice(0,24);
      if (name.length < 2 || name.length > 80) return json({error:"invalid_name"},400);
      if (password.length < 10 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return json({error:"weak_password"},400);
      }
      const existing = await db.prepare("SELECT id FROM customers WHERE email=? LIMIT 1").bind(email).first();
      if (existing) {
        await accountRecordAttempt(db,email,ipHash,false);
        return json({error:"email_unavailable"},409);
      }
      diagnosticStage = "password_hash";
      const salt = accountRandomToken().slice(0,32);
      const passwordHash = await accountPasswordHash(password,salt,stage => { diagnosticStage = stage; });
      const customerId = crypto.randomUUID();
      diagnosticStage = "customer_insert";
      await db.prepare(
        "INSERT INTO customers (id,email,display_name,phone,password_hash,password_salt) VALUES (?,?,?,?,?,?)"
      ).bind(customerId,email,name,phone || null,passwordHash,salt).run();
      diagnosticStage = "record_attempt";
      await accountRecordAttempt(db,email,ipHash,true);
      diagnosticStage = "create_session";
      const token = await accountCreateSession(db,customerId);
      return new Response(JSON.stringify({
        success:true,customer:{id:customerId,email,name,phone,emailVerified:false},
        notice:"email_verification_not_configured"
      }),{
        status:201,
        headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Set-Cookie":accountCookie(token)}
      });
    }
    const customer = await db.prepare(
      "SELECT id,email,display_name,phone,password_hash,password_salt,status,email_verified_at FROM customers WHERE email=? LIMIT 1"
    ).bind(email).first();
    let valid = false;
    if (customer && customer.status === "active") {
      const candidate = await accountPasswordHash(password,customer.password_salt);
      valid = candidate === customer.password_hash;
    }
    await accountRecordAttempt(db,email,ipHash,valid);
    if (!valid) return json({error:"invalid_credentials"},401);
    const token = await accountCreateSession(db,customer.id);
    const admin = await db.prepare("SELECT 1 AS allowed FROM review_admins WHERE customer_id = ? LIMIT 1").bind(customer.id).first();
    return new Response(JSON.stringify({
      success:true,customer:{id:customer.id,email:customer.email,name:customer.display_name,phone:customer.phone || "",emailVerified:Boolean(customer.email_verified_at),isAdmin:Boolean(admin)}
    }),{
      status:200,
      headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Set-Cookie":accountCookie(token)}
    });
  } catch (error) {
    const diagnosticError = String(error?.name || "Error") + ": " + String(error?.message || "Unknown error");
    console.error("Account API error:",diagnosticStage,diagnosticError);
    return json({error:"account_request_failed"},500);
  }
}



function orderMomoWithdrawalFee(amount) {
  const tiers = [
    [500, 50], [5000, 125], [10000, 225], [20000, 375],
    [50000, 700], [100000, 1000], [200000, 2000],
    [300000, 3000], [500000, 3500], [2000000, 5000]
  ];
  return tiers.find(([limit]) => amount <= limit)?.[1] || 0;
}

const ORDER_STATUSES = ["received","confirmed","preparing","out_for_delivery","completed","cancelled"];
const ORDER_TRANSITIONS = {
  received:["confirmed","cancelled"],
  confirmed:["preparing","cancelled"],
  preparing:["out_for_delivery","completed","cancelled"],
  out_for_delivery:["completed","cancelled"],
  completed:[],
  cancelled:[]
};

async function orderAdminCustomer(request, db) {
  const customer = await accountCurrentCustomer(request, db);
  if (!customer) return {error:"authentication_required"};
  const admin = await db.prepare("SELECT 1 AS allowed FROM review_admins WHERE customer_id = ? LIMIT 1").bind(customer.id).first();
  return admin ? {customer} : {error:"forbidden"};
}

function orderCleanText(value, max) {
  return String(value || "").trim().replace(/\s+/g," ").slice(0,max);
}

async function handleOrders(request, env) {
  const db = env.REVIEWS_DB;
  if (!db) return json({error:"service_unavailable"},503);
  const url = new URL(request.url);

  if (request.method === "POST" && url.pathname === "/api/orders") {
    if (request.headers.get("Origin") !== url.origin) return json({error:"invalid_origin"},403);
    try {
      const body = await request.json();
      if (!body || typeof body !== "object" || !Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) {
        return json({error:"invalid_order"},400);
      }
      const name = orderCleanText(body.name,100);
      const phone = String(body.phone || "").trim().replace(/[\s().-]/g,"");
      const fulfillment = String(body.fulfillment || "");
      const payment = String(body.paymentMethod || "");
      const zone = orderCleanText(body.zone,100);
      const address = orderCleanText(body.address,240);
      const latitude = body.latitude == null || body.latitude === '' ? null : Number(body.latitude);
      const longitude = body.longitude == null || body.longitude === '' ? null : Number(body.longitude);
      const accuracy = body.accuracy == null || body.accuracy === '' ? null : Number(body.accuracy);
      const hasGps = latitude !== null || longitude !== null;
      if (hasGps && (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180 || (accuracy !== null && (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100000)))) return json({error:'invalid_gps_coordinates'},400);
      const note = String(body.note || "").trim().slice(0,500);
      if (name.length < 2 || ! /^\+?[0-9]{6,20}$/.test(phone)) return json({error:"invalid_customer"},400);
      if (!["delivery","pickup"].includes(fulfillment) || !["cash","momo"].includes(payment)) return json({error:"invalid_checkout"},400);
      if (fulfillment === "delivery" && zone.length < 2) return json({error:"delivery_zone_required"},400);
      if (fulfillment === "delivery" && address.length < 5) return json({error:"delivery_address_required"},400);
      if (fulfillment === "pickup" && (zone || address)) { /* Ignore delivery-only fields for pickup. */ }

      const catalog = new Map(CATALOG.map(p => [p.id,p]));
      const normalizedItems = [];
      let subtotal = 0;
      const seen = new Set();
      for (const raw of body.items) {
        const id = String(raw?.id || "");
        const product = catalog.get(id);
        const qty = Number(raw?.qty);
        if (!product || !Number.isInteger(qty) || qty < 1 || qty > 99 || seen.has(id)) return json({error:"invalid_order_item"},400);
        seen.add(id);
        const lineTotal = product.price * qty;
        subtotal += lineTotal;
        if (!Number.isSafeInteger(subtotal) || subtotal > 100000000) return json({error:"order_total_invalid"},400);
        normalizedItems.push({product,qty,lineTotal});
      }

      const customer = await accountCurrentCustomer(request,db);
      const recent = await db.prepare(
        "SELECT COUNT(*) AS total FROM customer_orders WHERE customer_phone = ? AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-10 minutes')"
      ).bind(phone).first();
      if (Number(recent?.total || 0) >= 5) return json({error:"order_rate_limited"},429);

      const id = crypto.randomUUID();
      const reference = "OP" + Date.now().toString(36).toUpperCase() + accountRandomToken().slice(0,5).toUpperCase();
      const deliveryFee = fulfillment === "delivery" ? 1000 : 0;
      const total = subtotal + deliveryFee;
      const momoWithdrawalFee = payment === "momo" ? orderMomoWithdrawalFee(total) : 0;
      const statements = [
        db.prepare(
          "INSERT INTO customer_orders (id,reference,customer_id,customer_name,customer_phone,fulfillment,delivery_zone,delivery_address,delivery_latitude,delivery_longitude,delivery_accuracy,customer_note,payment_method,subtotal,delivery_fee,total,momo_withdrawal_fee,whatsapp_confirmation,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending','received')"
        ).bind(id,reference,customer?.id || null,name,phone,fulfillment,fulfillment === "delivery" ? zone : null,fulfillment === "delivery" ? address : null,fulfillment === "delivery" ? latitude : null,fulfillment === "delivery" ? longitude : null,fulfillment === "delivery" ? accuracy : null,note || null,payment,subtotal,deliveryFee,total,momoWithdrawalFee),
        ...normalizedItems.map(({product,qty,lineTotal}) => db.prepare(
          "INSERT INTO customer_order_items (id,order_id,product_id,product_name_fr,product_name_en,unit_price,quantity,line_total) VALUES (?,?,?,?,?,?,?,?)"
        ).bind(crypto.randomUUID(),id,product.id,product.nameFr,product.nameEn,product.price,qty,lineTotal)),
        db.prepare(
          "INSERT INTO customer_order_status_events (id,order_id,old_status,new_status,changed_by_customer_id,note) VALUES (?,?,NULL,'received',?,'Commande enregistrée ; confirmation WhatsApp en attente')"
        ).bind(crypto.randomUUID(),id,customer?.id || null)
      ];
      await db.batch(statements);
      return json({success:true,id,reference,status:"received",whatsappConfirmation:"pending",subtotal,deliveryFee,total,momoWithdrawalFee,currency:"XOF",items:normalizedItems.map(({product,qty,lineTotal})=>({id:product.id,nameFr:product.nameFr,nameEn:product.nameEn,price:product.price,qty,lineTotal}))},201);
    } catch (error) {
      console.error("Order creation error:",error?.message || "Unknown error");
      return json({error:"order_creation_failed"},500);
    }
  }

  if (request.method === "GET" && url.pathname === "/api/orders") {
    const customer = await accountCurrentCustomer(request,db);
    if (!customer) return json({error:"authentication_required"},401);
    try {
      const {results=[]} = await db.prepare(
        "SELECT id,reference,customer_name,fulfillment,delivery_zone,payment_method,subtotal,delivery_fee,total,status,created_at,updated_at FROM customer_orders WHERE customer_id=? ORDER BY created_at DESC LIMIT 50"
      ).bind(customer.id).all();
      for (const order of results) {
        const {results:items=[]} = await db.prepare(
          "SELECT product_name_fr,product_name_en,unit_price,quantity,line_total FROM customer_order_items WHERE order_id=? ORDER BY rowid"
        ).bind(order.id).all();
        order.items=items;
      }
      return json({orders:results});
    } catch (error) {
      console.error("Customer order history error:",error?.message || "Unknown error");
      return json({error:"orders_unavailable"},500);
    }
  }

  if (url.pathname.startsWith("/api/admin/orders")) {
    const access = await orderAdminCustomer(request,db);
    if (access.error) return json({error:access.error},access.error === "forbidden" ? 403 : 401);
    if (request.method === "GET" && url.pathname === "/api/admin/orders") {
      const status = url.searchParams.get("status") || "all";
      if (status !== "all" && !ORDER_STATUSES.includes(status)) return json({error:"invalid_status"},400);
      try {
        const {results=[]} = status === "all"
          ? await db.prepare("SELECT id,reference,customer_name,customer_phone,fulfillment,delivery_zone,delivery_address,payment_method,subtotal,delivery_fee,total,momo_withdrawal_fee,whatsapp_confirmation,status,created_at FROM customer_orders ORDER BY created_at DESC LIMIT 100").all()
          : await db.prepare("SELECT id,reference,customer_name,customer_phone,fulfillment,delivery_zone,delivery_address,payment_method,subtotal,delivery_fee,total,momo_withdrawal_fee,whatsapp_confirmation,status,created_at FROM customer_orders WHERE status=? ORDER BY created_at DESC LIMIT 100").bind(status).all();
        return json({orders:results});
      } catch (error) {
        console.error("Admin order list error:",error?.message || "Unknown error");
        return json({error:"orders_unavailable"},500);
      }
    }
    const routeParts = url.pathname.split("/").filter(Boolean);
    const orderId = routeParts[3] || "";
    const isWhatsAppConfirmationRoute = routeParts.length === 5 && routeParts[4] === "whatsapp-confirmation";
    if (request.method === "PATCH" && isWhatsAppConfirmationRoute) {
      if (request.headers.get("Origin") !== url.origin) return json({error:"invalid_origin"},403);
      try {
        const result = await db.prepare("UPDATE customer_orders SET whatsapp_confirmation='confirmed',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND whatsapp_confirmation='pending'").bind(orderId).run();
        if (!result.meta?.changes) {
          const existing = await db.prepare("SELECT whatsapp_confirmation FROM customer_orders WHERE id=?").bind(orderId).first();
          if (!existing) return json({error:"order_not_found"},404);
          return json({success:true,whatsappConfirmation:existing.whatsapp_confirmation});
        }
        return json({success:true,whatsappConfirmation:"confirmed"});
      } catch (error) {
        console.error("WhatsApp confirmation update error:",error?.message || "Unknown error");
        return json({error:"confirmation_update_failed"},500);
      }
    }
    const isStatusRoute = routeParts.length === 5 && routeParts[4] === "status";
    if ((routeParts.length !== 4 && !isStatusRoute) || !/^[a-f0-9-]{36}$/i.test(orderId)) return json({error:"not_found"},404);
    if (request.method === "GET" && !url.pathname.endsWith("/status")) {
      const order = await db.prepare("SELECT * FROM customer_orders WHERE id=?").bind(orderId).first();
      if (!order) return json({error:"order_not_found"},404);
      const [{results:items=[]},{results:events=[]}] = await Promise.all([
        db.prepare("SELECT * FROM customer_order_items WHERE order_id=? ORDER BY rowid").bind(orderId).all(),
        db.prepare("SELECT old_status,new_status,note,created_at FROM customer_order_status_events WHERE order_id=? ORDER BY created_at ASC").bind(orderId).all()
      ]);
      return json({order,items,events});
    }
    if (request.method === "PATCH" && url.pathname.endsWith("/status")) {
      if (request.headers.get("Origin") !== url.origin) return json({error:"invalid_origin"},403);
      try {
        const body = await request.json();
        const nextStatus = String(body.status || "");
        const note = orderCleanText(body.note,300);
        if (!ORDER_STATUSES.includes(nextStatus)) return json({error:"invalid_status"},400);
        const current = await db.prepare("SELECT status,whatsapp_confirmation FROM customer_orders WHERE id=?").bind(orderId).first();
        if (!current) return json({error:"order_not_found"},404);
        if (!ORDER_TRANSITIONS[current.status]?.includes(nextStatus)) return json({error:"invalid_status_transition"},409);
        // Ne pas lancer la préparation tant que la réception de la commande WhatsApp n'a pas été vérifiée.
        if (current.whatsapp_confirmation !== "confirmed" && nextStatus !== "cancelled") {
          return json({error:"whatsapp_confirmation_required"},409);
        }
        const eventId = crypto.randomUUID();
        const results = await db.batch([
          db.prepare("UPDATE customer_orders SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND status=?").bind(nextStatus,orderId,current.status),
          db.prepare("INSERT INTO customer_order_status_events (id,order_id,old_status,new_status,changed_by_customer_id,note) SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM customer_orders WHERE id=? AND status=?) AND NOT EXISTS (SELECT 1 FROM customer_order_status_events WHERE order_id=? AND old_status=? AND new_status=?)").bind(eventId,orderId,current.status,nextStatus,access.customer.id,note || null,orderId,nextStatus,orderId,current.status,nextStatus)
        ]);
        if (!results[0]?.meta?.changes) return json({error:"order_status_changed_retry"},409);
        if (!results[1]?.meta?.changes) return json({error:"order_status_event_failed"},500);
        return json({success:true,status:nextStatus});
      } catch (error) {
        console.error("Order status update error:",error?.message || "Unknown error");
        return json({error:"status_update_failed"},500);
      }
    }
    return json({error:"method_not_allowed"},405);
  }
  return json({error:"not_found"},404);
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

const REVIEW_ADMIN_HTML = "<!doctype html>\n<html lang=\"fr\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<meta name=\"robots\" content=\"noindex,nofollow\">\n<title>Modération des avis | OlaPrestige</title>\n<style>\n:root{color-scheme:dark;--bg:#10100f;--panel:#1b1a17;--gold:#d6b36a;--muted:#aaa59a;--line:#37342d;--red:#d77d75;--green:#8ebd92}\n*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#f4f0e8;font:15px/1.55 system-ui,-apple-system,Segoe UI,sans-serif}\nheader{padding:22px 18px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:1000px;margin:auto}\n.brand{font-family:Georgia,serif;color:var(--gold);font-size:22px;letter-spacing:.04em}.brand small{display:block;color:var(--muted);font:11px system-ui;letter-spacing:.16em;text-transform:uppercase}\na{color:var(--gold)}main{max-width:1000px;margin:30px auto;padding:0 16px 60px}\nh1{font:clamp(26px,5vw,38px) Georgia,serif;margin:0 0 6px} .sub{color:var(--muted);margin:0 0 22px}\n.toolbar{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}.tab,.refresh,.action{border:1px solid var(--line);border-radius:9px;padding:10px 14px;background:#22211d;color:#eee9df;font:inherit;cursor:pointer}.tab[aria-pressed=true]{background:var(--gold);color:#17140e;border-color:var(--gold);font-weight:700}\n#status{color:var(--muted);min-height:24px;margin:12px 0}.review{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:18px;margin:12px 0}.review-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.name{font-weight:700}.stars{color:var(--gold);letter-spacing:2px}.meta{color:var(--muted);font-size:13px}.product{color:var(--gold);font-weight:600;margin:12px 0 4px}.comment{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 14px}.ref{color:var(--muted);font-size:12px}.actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}.approve{background:var(--green);border-color:var(--green);color:#10170f;font-weight:700}.reject{border-color:#80514c;color:#ffd8d2}.empty{padding:26px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:12px}\n#login{padding:18px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}button:disabled{opacity:.5;cursor:wait}\n</style>\n</head>\n<body>\n<header><div class=\"brand\">OlaPrestige<small>Le goût en abondance</small></div><a href=\"/\">Voir le site ↗</a></header>\n<main>\n<h1>Modération des avis</h1>\n<p class=\"sub\">Les avis restent invisibles au public tant qu'ils ne sont pas approuvés.</p>\n<div id=\"login\" hidden>Connecte-toi d'abord à ton compte OlaPrestige : <a href=\"/compte.html\">ouvrir mon compte</a>.</div>\n<div id=\"app\" hidden>\n<div class=\"toolbar\" role=\"group\" aria-label=\"Filtrer les avis\">\n<button class=\"tab\" data-status=\"pending\" aria-pressed=\"true\">En attente</button>\n<button class=\"tab\" data-status=\"approved\" aria-pressed=\"false\">Publiés</button>\n<button class=\"tab\" data-status=\"rejected\" aria-pressed=\"false\">Refusés</button>\n<button class=\"refresh\" id=\"refresh\">Actualiser</button>\n</div>\n<p id=\"status\" role=\"status\" aria-live=\"polite\"></p>\n<div id=\"list\"></div>\n</div>\n</main>\n<script>\nconst login=document.getElementById('login'),app=document.getElementById('app'),list=document.getElementById('list'),statusLine=document.getElementById('status');\nlet currentStatus='pending';\nconst esc=value=>String(value??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\nconst date=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?String(value):d.toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});};\nasync function api(url,options={}){const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'request_failed');return data;}\nasync function load(){statusLine.textContent='Chargement…';list.innerHTML='';try{const data=await api('/api/reviews/admin?status='+currentStatus);statusLine.textContent=data.reviews.length+' avis';if(!data.reviews.length){list.innerHTML='<div class=\"empty\">Aucun avis dans cette catégorie.</div>';return;}list.innerHTML=data.reviews.map(r=>'<article class=\"review\"><div class=\"review-top\"><div><div class=\"name\">'+esc(r.customer_name)+'</div><div class=\"meta\">'+esc(date(r.created_at))+'</div></div><div class=\"stars\" aria-label=\"'+Number(r.rating)+' sur 5\">'+('★'.repeat(Number(r.rating)))+('☆'.repeat(5-Number(r.rating)))+'</div></div><div class=\"product\">'+esc(r.product)+'</div><p class=\"comment\">'+esc(r.comment)+'</p>'+(r.order_reference?'<div class=\"ref\">Référence indiquée : '+esc(r.order_reference)+'</div>':'')+(currentStatus==='pending'?'<div class=\"actions\"><button class=\"action approve\" data-action=\"approve\" data-id=\"'+esc(r.id)+'\">Approuver et publier</button><button class=\"action reject\" data-action=\"reject\" data-id=\"'+esc(r.id)+'\">Refuser</button></div>':'')+'</article>').join('');}catch(e){statusLine.textContent=e.message==='authentication_required'?'Connecte-toi à ton compte pour continuer.':e.message==='forbidden'?'Ce compte n’a pas les droits de modération.':'Impossible de charger les avis. Réessaie.';}}\nasync function init(){try{const me=await api('/api/account/me');if(!me.authenticated){login.hidden=false;return;}const probe=await api('/api/reviews/admin?status=pending');app.hidden=false;statusLine.textContent='Accès autorisé.';render(probe);}catch(e){if(e.message==='authentication_required'){login.hidden=false;return;}if(e.message==='forbidden'){statusLine.textContent='Accès réservé à l’administrateur OlaPrestige.';app.hidden=false;return;}statusLine.textContent='Impossible de vérifier les droits de modération.';}}\nfunction render(data){app.hidden=false;statusLine.textContent=data.reviews.length+' avis en attente';list.innerHTML=data.reviews.length?data.reviews.map(r=>'<article class=\"review\"><div class=\"review-top\"><div><div class=\"name\">'+esc(r.customer_name)+'</div><div class=\"meta\">'+esc(date(r.created_at))+'</div></div><div class=\"stars\">'+('★'.repeat(Number(r.rating)))+('☆'.repeat(5-Number(r.rating)))+'</div></div><div class=\"product\">'+esc(r.product)+'</div><p class=\"comment\">'+esc(r.comment)+'</p>'+(r.order_reference?'<div class=\"ref\">Référence indiquée : '+esc(r.order_reference)+'</div>':'')+'<div class=\"actions\"><button class=\"action approve\" data-action=\"approve\" data-id=\"'+esc(r.id)+'\">Approuver et publier</button><button class=\"action reject\" data-action=\"reject\" data-id=\"'+esc(r.id)+'\">Refuser</button></div></article>').join(''):'<div class=\"empty\">Aucun avis en attente.</div>';}\ndocument.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{currentStatus=b.dataset.status;document.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));load();}));\ndocument.getElementById('refresh').addEventListener('click',load);\nlist.addEventListener('click',async e=>{const b=e.target.closest('button[data-action]');if(!b)return;const action=b.dataset.action;if(!confirm(action==='approve'?'Publier cet avis sur le site ?':'Refuser cet avis ?'))return;b.disabled=true;try{await api('/api/reviews/admin',{method:'POST',body:JSON.stringify({id:b.dataset.id,action})});await load();}catch(err){statusLine.textContent='Action impossible. Réessaie.';b.disabled=false;}});\ninit().then(()=>{if(!app.hidden&&currentStatus==='pending')load();});\n</script>\n</body></html>";

// Correctif global de rendu : aucun texte ne doit être barré ou traversé par un effet décoratif.
function applyTextRenderingFix(response) {
  const contentType = response.headers.get("Content-Type") || "";
  if (!response.ok || !contentType.toLowerCase().includes("text/html")) return response;
  return response.text().then(html => {
    html = html
      .replace(/<title>[\\s\\S]*?<\\/title>/i, "<title>OlaPrestige - le goût en abondance</title>")
      .replace(/(<meta\\s+property=["']og:title["']\\s+content=["'])[^"']*(["'][^>]*>)/i, "$1OlaPrestige - le goût en abondance$2")
      .replace(/(<meta\\s+name=["']twitter:title["']\\s+content=["'])[^"']*(["'][^>]*>)/i, "$1OlaPrestige - le goût en abondance$2");
    const css = `<style id="ola-text-rendering-fix">
      *, *::before, *::after { text-decoration-line: none !important; }
      .p-card::before { display: none !important; content: none !important; }
      .receipt-card::before, .receipt-card::after { display: none !important; content: none !important; }
      .receipt-card { isolation: isolate; }
      .receipt-card > * { position: relative; z-index: 1; }
    </style>`;
    if (html.includes("</head>")) html = html.replace("</head>", css + "</head>");
    else html = css + html;
    const headers = new Headers(response.headers);
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    return new Response(html, {status: response.status, statusText: response.statusText, headers});
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/manifest.json") {
      const response = await env.ASSETS.fetch(request);
      if (!response.ok) return response;
      const manifest = await response.json();
      manifest.name = "OlaPrestige - le goût en abondance";
      manifest.short_name = "OlaPrestige";
      return new Response(JSON.stringify(manifest), {
        status: response.status,
        headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "no-store, no-cache, must-revalidate" }
      });
    }
    if (url.pathname === "/avis-admin.html") return applyTextRenderingFix(new Response(REVIEW_ADMIN_HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}}));
    if (url.pathname === "/compte.html") {
      const response = await env.ASSETS.fetch(request);
      if (!response.ok) return response;
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
      return applyTextRenderingFix(new Response(response.body, {status: response.status, statusText: response.statusText, headers}));
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      const response = await env.ASSETS.fetch(request);
      if (!response.ok) return response;
      let html = await response.text();
      html = html
        .replaceAll("Avis vérifiés par OlaPrestige","Avis publiés après modération")
        .replaceAll("Reviews checked by OlaPrestige","Reviews published after moderation");
      html = html.replace('id="adminReviewNotice"', 'id="legacyAdminReviewNotice"');
      const headers = new Headers(response.headers);
      headers.set("Content-Type","text/html; charset=utf-8");
      headers.set("Cache-Control","no-store, no-cache, must-revalidate");
      return applyTextRenderingFix(new Response(html,{status:response.status,statusText:response.statusText,headers}));
    }
    if (url.pathname === "/api/orders" || url.pathname.startsWith("/api/admin/orders")) return handleOrders(request, env);
    if (url.pathname === "/api/chat") return handleChat(request, env);
    if (url.pathname === "/api/reviews/admin") return handleReviewAdmin(request, env);
    if (url.pathname === "/api/reviews") return handleReviews(request, env);
    if (url.pathname.startsWith("/api/account/")) return handleAccount(request, env);
    return applyTextRenderingFix(await env.ASSETS.fetch(request));
  }
};
