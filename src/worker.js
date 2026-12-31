const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

const id = () => crypto.randomUUID();

async function isAuthorized(request, env) {
  if (!env.ADMIN_API_TOKEN) return false;
  const supplied = request.headers.get("authorization") || "";
  const expected = `Bearer ${env.ADMIN_API_TOKEN}`;
  const a = new TextEncoder().encode(supplied);
  const b = new TextEncoder().encode(expected);
  if (a.length !== b.length) return false;
  const digestA = await crypto.subtle.digest("SHA-256", a);
  const digestB = await crypto.subtle.digest("SHA-256", b);
  return new Uint8Array(digestA).every((value, index) => value === new Uint8Array(digestB)[index]);
}

function validProduct(input) {
  return input && typeof input === "object" &&
    typeof input.sku === "string" && input.sku.trim().length > 0 && input.sku.length <= 80 &&
    typeof input.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug) &&
    typeof input.name === "string" && input.name.trim().length > 0 && input.name.length <= 180 &&
    Number.isSafeInteger(input.price_minor) && input.price_minor >= 0 &&
    Number.isSafeInteger(input.stock_quantity ?? 0) && (input.stock_quantity ?? 0) >= 0 &&
    ["NGN", "USD", "GBP", "EUR"].includes(input.currency_code || "NGN");
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (url.pathname === "/api/health" && request.method === "GET") {
    return json({ ok: true, service: "gelo-accessories-api", databaseConfigured: Boolean(env.DB), paymentsEnabled: false });
  }
  if (url.pathname === "/api/checkout/config" && request.method === "GET") {
    const configured = Boolean(env.PAYMENT_PROVIDER && env.PAYMENT_SECRET && env.PAYMENT_PUBLIC_KEY);
    return json({
      enabled: false,
      providerConfigured: configured,
      provider: configured ? env.PAYMENT_PROVIDER : null,
      currency: "NGN",
      message: configured
        ? "Payment integration is not activated. Complete provider verification and end-to-end tests first."
        : "Checkout is temporarily unavailable while GELO registers and verifies its payment provider."
    });
  }
  if (url.pathname === "/api/checkout/session" && request.method === "POST") {
    return json({
      error: "CHECKOUT_NOT_CONFIGURED",
      message: "GELO Accessories is not accepting payments yet. Your bag has not been charged and no order has been placed."
    }, 503);
  }
  if (url.pathname === "/api/categories" && request.method === "GET") {
    if (!env.DB) return json({ error: "Product database is not configured yet." }, 503);
    const rows = await env.DB.prepare("SELECT id, name, slug FROM categories WHERE is_active = 1 ORDER BY sort_order, name").all();
    return json({ categories: rows.results || [] });
  }
  if (url.pathname === "/api/products" && request.method === "GET") {
    if (!env.DB) return json({ error: "Product database is not configured yet." }, 503);
    const category = url.searchParams.get("category");
    const search = (url.searchParams.get("q") || "").trim().slice(0, 100);
    const rows = await env.DB.prepare(`
      SELECT p.id, p.sku, p.slug, p.name, p.description, p.image_url,
             p.price_minor, p.compare_at_minor, p.currency_code, p.stock_quantity,
             c.name AS category
      FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1
        AND (? IS NULL OR c.slug = ?)
        AND (? = '' OR p.name LIKE '%' || ? || '%' OR p.description LIKE '%' || ? || '%')
      ORDER BY p.created_at DESC LIMIT 100
    `).bind(category, category, search, search, search).all();
    return json({ products: rows.results || [] });
  }
  if (url.pathname.startsWith("/api/admin/")) {
    if (!(await isAuthorized(request, env))) return json({ error: "Unauthorized" }, 401);
    if (!env.DB) return json({ error: "Admin database is not configured." }, 503);\n    if (url.pathname === "/api/admin/summary" && request.method === "GET") {
      const [products, orders, customers, lowStock] = await Promise.all([
        env.DB.prepare("SELECT COUNT(*) AS count FROM products").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM orders").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM customers").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM products WHERE stock_quantity <= 5 AND is_active = 1").first()
      ]);
      return json({ products: products?.count || 0, orders: orders?.count || 0, customers: customers?.count || 0, lowStock: lowStock?.count || 0, checkoutEnabled: false });
    }
    if (url.pathname === "/api/admin/products" && request.method === "GET") {
      const rows = await env.DB.prepare("SELECT p.*, c.name AS category, c.slug AS category_slug FROM products p LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.created_at DESC LIMIT 250").all();
      return json({ products: rows.results || [] });
    }
    if (url.pathname === "/api/admin/products" && request.method === "POST") {
      if (!env.DB) return json({ error: "Database is not configured." }, 503);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON body." }, 400); }
      if (!validProduct(body)) return json({ error: "Invalid product fields." }, 400);
      const productId = id();
      const categoryId = body.category_slug ? `cat-${body.category_slug}` : null;
      try {
        await env.DB.prepare(`
          INSERT INTO products (id,sku,slug,name,description,category_id,image_url,price_minor,compare_at_minor,currency_code,stock_quantity,is_active)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
        `).bind(productId, body.sku.trim(), body.slug, body.name.trim(), String(body.description || "").slice(0,5000),
          categoryId, body.image_url || null, body.price_minor, body.compare_at_minor ?? null,
          body.currency_code || "NGN", body.stock_quantity ?? 0, body.is_active === true ? 1 : 0).run();
        await env.DB.prepare("INSERT INTO admin_audit_log (id,actor,action,entity_type,entity_id) VALUES (?,?,?,?,?)")
          .bind(id(), "admin-token", "product.create", "product", productId).run();
        return json({ ok: true, id: productId }, 201);
      } catch (error) {
        return json({ error: "Could not create product. Check that its SKU and slug are unique and category exists.", detail: error.message }, 409);
      }
    }
    return json({ error: "Admin endpoint not implemented." }, 404);
  }
  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await handleApi(request, env); }
      catch (error) {
        console.error("GELO API error", error);
        return json({ error: "Internal server error" }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
