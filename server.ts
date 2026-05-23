import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize express
const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory or file-backed Database setup
const DB_FILE = path.join(process.cwd(), "db.json");

// Define Default Core Data
const DEFAULT_PRODUCTS = [
  {
    id: "prod-1",
    name: "Tailored Premium Trench Coat",
    price: 280,
    originalPrice: 350,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop",
    hoverImage: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop",
    category: "Outerwear",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Beige", "Black", "Charcoal"],
    description: "A signature structured double-breasted trench coat crafted from a premium water-resistant cotton-wool blend. Uncompromising in elegance and perfect for seasonal layering.",
    details: [
      "Water-resistant wool-cotton weave",
      "Double-breasted front closure with horn buttons",
      "Adjustable belted cuffs and waist tie",
      "Deep button-through welt pockets",
      "Polyester-viscose satin lining for seamless layering"
    ],
    trending: true,
    newArrival: true,
    rating: 4.8,
    reviews: [
      {
        id: "rev-1-1",
        user: "Sarah Jenkins",
        rating: 5,
        comment: "Absolutely magnificent fit and fabric. Feels incredibly premium, on par with coats triple the price.",
        date: "2026-04-12"
      },
      {
        id: "rev-1-2",
        user: "Michael D.",
        rating: 4,
        comment: "Beautiful tailoring. Sized slightly warm, recommend going down one size for a slim fit appearance.",
        date: "2026-05-01"
      }
    ]
  },
  {
    id: "prod-2",
    name: "Heavyweight Boxy Hoodie",
    price: 85,
    originalPrice: 110,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop",
    hoverImage: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600&auto=format&fit=crop",
    category: "Tops",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Oatmeal", "Black", "Dusty Olive", "Slate Grey"],
    description: "An everyday luxury hoodie engineered from 480GSM ultra-dense organic cotton fleece. Designed with a perfect slouch, dropped shoulders, and a structured double-layer hood.",
    details: [
      "100% Organic Cotton",
      "480GSM heavyweight brushed loopback fleece",
      "Ribbed side panels for comfort and architectural form",
      "Double-layered hood with no drawstrings for a sleek profile",
      "Preshrunk during dying for a lifetime of premium fit"
    ],
    trending: true,
    newArrival: false,
    rating: 4.9,
    reviews: [
      {
        id: "rev-2-1",
        user: "Marcus Aurelius",
        rating: 5,
        comment: "The weight of this hoodie is unbelievable. Best structure I have seen on a commercial piece.",
        date: "2026-03-22"
      }
    ]
  },
  {
    id: "prod-3",
    name: "Classic Silk Slip Dress",
    price: 160,
    originalPrice: 195,
    image: "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?q=80&w=600&auto=format&fit=crop",
    hoverImage: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop",
    category: "Dresses",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Champagne", "Obsidian Black", "Emerald Wine"],
    description: "Draped elegantly using heavy-weight pure mulberry silk. Features a subtle cowl neck, fluid bias-cut drape, and delicate adjustable spaghetti straps for effortless evenings.",
    details: [
      "100% Pure Mulberry Silk (19 momme weight)",
      "Bias cut creates natural contouring stretch",
      "Adjustable crossed back straps",
      "Fluid cowl neck bodice design",
      "Invisible side zip closure"
    ],
    trending: false,
    newArrival: true,
    rating: 4.7,
    reviews: [
      {
        id: "rev-3-1",
        user: "Asha P.",
        rating: 5,
        comment: "It slides like liquid glass. Genuinely beautiful.",
        date: "2026-05-10"
      }
    ]
  },
  {
    id: "prod-4",
    name: "Structured Minimalist Blazer",
    price: 195,
    originalPrice: 240,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop", // Fallback beautiful outerwear/blazer representation
    hoverImage: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop",
    category: "Outerwear",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Charcoal Grey", "Core Black"],
    description: "A relaxed yet carefully structured blazer for gender-neutral modern suiting. Featuring sharp peak lapels, dry technical fabric drape, and twin rear vents.",
    details: [
      "Dry-finished wool-viscose canvas fabric",
      "Single-button modern closure profile",
      "Functional surgeon cuffs with horn buttons",
      "Dual rear vents for effortless motion",
      "Internal chest pockets for security card carriers"
    ],
    trending: true,
    newArrival: false,
    rating: 4.6,
    reviews: []
  },
  {
    id: "prod-5",
    name: "Pleated Wide-Leg Trousers",
    price: 115,
    originalPrice: 140,
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format&fit=crop",
    hoverImage: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop",
    category: "Pants",
    sizes: ["28", "30", "32", "34", "36"],
    colors: ["Sand", "Olive Warmth", "Deep Navy", "Midnight Black"],
    description: "Designed with prominent double reverse pleats, a clean high-rise, and structured long drape. Perfect when bridging modern streetwear or vintage tailoring styles.",
    details: [
      "Premium heavyweight gabardine drape blend",
      "Double front reverse pleats",
      "Slightly cropped hem, easily customizable",
      "Buttoned coin pocket inside wear",
      "Unmatched crease-resistant travel garment"
    ],
    trending: true,
    newArrival: true,
    rating: 4.5,
    reviews: [
      {
        id: "rev-5-1",
        user: "Kenji S.",
        rating: 4,
        comment: "Excellent high waist drape. Matches my leather sneakers perfectly.",
        date: "2026-04-18"
      }
    ]
  },
  {
    id: "prod-6",
    name: "Classic Italian Leather Sneaker",
    price: 155,
    originalPrice: 180,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop",
    hoverImage: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop",
    category: "Shoes",
    sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"],
    colors: ["Core White", "Chalk Cream", "Gum Grey"],
    description: "Handcrafted low-top sneakers in pristine full-grain nappa leather. Built on a durable vulcanized rubber Margom-style sole, prioritizing absolute minimalism.",
    details: [
      "Indestructible Full-grain Italian Calf Skin Leather",
      "Stitched Margom vulcanized rubber outsole",
      "Memory foam leather-lined insoles for maximum breathable support",
      "Waxed luxury long-fiber cotton laces",
      "Gold serial number stamp accent at the outer heel"
    ],
    trending: false,
    newArrival: true,
    rating: 4.9,
    reviews: []
  },
  {
    id: "prod-7",
    name: "Heavy-Ribbed Knit Sweater",
    price: 110,
    originalPrice: 110,
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=600&auto=format&fit=crop",
    hoverImage: "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?q=80&w=600&auto=format&fit=crop",
    category: "Tops",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Warm Beige", "Vanilla Cream", "Burnt Umber"],
    description: "A sumptuously warm, mock-neck sweater knitted in a heavy brioche stitch pattern from a premium wool-cashmere blend. The perfect tactile piece.",
    details: [
      "90% Fine Merino Wool, 10% Soft Cashmere",
      "Tactile 5-gauge brioche-knit mesh texture",
      "Reinforced mockneck collar collar structure",
      "Slightly dropped shoulders with fitted wrists",
      "Dry clean recommended to preserve soft hand-feel"
    ],
    trending: true,
    newArrival: false,
    rating: 4.7,
    reviews: []
  },
  {
    id: "prod-8",
    name: "Boxy Premium Linen Shirt",
    price: 75,
    originalPrice: 90,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop",
    hoverImage: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=600&auto=format&fit=crop",
    category: "Shirts",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["White", "Sky Blue", "Olive Drab"],
    description: "Woven in Normandy from organic flax fields. A lightweight, pre-washed linen button-down designed with a relaxed boxy fit and a low Cuban style camp collar.",
    details: [
      "100% Organic Normandy flax linen",
      "Aesthetic Cuban camp collar neck cut",
      "Custom pearl-essence front buttons",
      "Naturally moisture-wicking and exceptionally cool",
      "Garment-washed for instant, lived-in textural comfort"
    ],
    trending: false,
    newArrival: false,
    rating: 4.3,
    reviews: []
  }
];

const DEFAULT_BLOG_POSTS = [
  {
    id: "blog-1",
    title: "The Art of Slow Fashion: Investing in Wardrobe Foundations",
    excerpt: "Why high-density boxy shapes and modular trench coats are overcoming disposable trends.",
    content: "In an era of hyper-fast design cycles, premium capsule collections stand as anchors. At Urban Style, slow fashion isn't just about limiting product counts; it's about engineering timeless pieces with structured silhouettes, heavy weight wool-cotton fabrics and horn-button detailings. Investing in foundations like the Tailored Trench Coat or standard Margom-sole leather sneakers transitions effortlessly from modern grunge to clean workspace tailoring without losing an ounce of contemporary edge.",
    author: "Elena Rostov",
    date: "May 18, 2026",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800&auto=format&fit=crop",
    readTime: "4 min read",
    category: "Styling"
  },
  {
    id: "blog-2",
    title: "Structuring Texture: Cashmere, Denim, and Gabardine Shifting",
    excerpt: "Our seasonal styling matrix exploring contrasting fiber density, structured pleats, and fluid drapes.",
    content: "When pairing an oversized silhouette, spatial tension is governed purely by texture contrast. A 480GSM heavyweight brushed loopback organic hoodie matches beautifully when positioned alongside high-rise structured reverse double pleated gabardine trousers. By contrasting the fleece's cozy matte slouch in oatmeal with the trouser's dry architectural gabardine fall in sand, you capture an instantly polished casual aesthetic.",
    author: "Kai Yamamoto",
    date: "May 22, 2026",
    image: "https://images.unsplash.com/photo-1445205170230-053b830c6038?q=80&w=800&auto=format&fit=crop",
    readTime: "6 min read",
    category: "Aesthetic"
  }
];

// Helper to load/save mock database safely
function loadDatabase() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialDb = {
        products: DEFAULT_PRODUCTS,
        blogPosts: DEFAULT_BLOG_POSTS,
        users: [
          {
            id: "user-1",
            name: "Demo Admin",
            email: "nipunbhati12@gmail.com",
            role: "admin",
            createdAt: new Date().toISOString()
          },
          {
            id: "user-2",
            name: "John Doe",
            email: "john@example.com",
            role: "user",
            createdAt: new Date().toISOString()
          }
        ],
        orders: [
          {
            id: "ORD-9281A",
            createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
            customerName: "John Doe",
            email: "john@example.com",
            shippingAddress: {
              address: "123 Minimalist Avenue",
              city: "New York",
              postalCode: "10001",
              country: "United States"
            },
            paymentMethod: "Visa ending in 4242",
            items: [
              {
                productId: "prod-2",
                name: "Heavyweight Boxy Hoodie",
                price: 85,
                quantity: 1,
                selectedSize: "L",
                selectedColor: "Oatmeal",
                image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop"
              }
            ],
            subtotal: 85,
            shippingFee: 15,
            total: 100,
            status: "processing",
            trackingNumber: "TRK-URB987153"
          }
        ]
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf8");
      return initialDb;
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to read database, falling back to memory:", e);
    return {
      products: DEFAULT_PRODUCTS,
      blogPosts: DEFAULT_BLOG_POSTS,
      users: [],
      orders: []
    };
  }
}

function saveDatabase(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to save database file:", e);
  }
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Get Products
app.get("/api/products", (req, res) => {
  const db = loadDatabase();
  res.json(db.products);
});

// Update or Add a product (Admin Route)
app.post("/api/admin/products", (req, res) => {
  const db = loadDatabase();
  const product = req.body;
  
  if (!product.id) {
    product.id = "prod-" + Math.random().toString(36).substr(2, 9);
    product.reviews = [];
    product.rating = 5.0;
    db.products.unshift(product);
  } else {
    const idx = db.products.findIndex((p: any) => p.id === product.id);
    if (idx !== -1) {
      db.products[idx] = { ...db.products[idx], ...product };
    } else {
      db.products.push(product);
    }
  }
  
  saveDatabase(db);
  res.status(200).json({ success: true, product });
});

// Delete a product (Admin Route)
app.delete("/api/admin/products/:id", (req, res) => {
  const db = loadDatabase();
  const { id } = req.params;
  db.products = db.products.filter((p: any) => p.id !== id);
  saveDatabase(db);
  res.json({ success: true, message: "Product deleted" });
});

// Add a Product Review
app.post("/api/products/:id/reviews", (req, res) => {
  const db = loadDatabase();
  const { id } = req.params;
  const { user, rating, comment } = req.body;
  
  const product = db.products.find((p: any) => p.id === id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  
  const newReview = {
    id: "rev-" + Math.random().toString(36).substr(2, 9),
    user: user || "Anonymous Guest",
    rating: Number(rating) || 5,
    comment: comment || "",
    date: new Date().toISOString().split("T")[0]
  };
  
  product.reviews = product.reviews || [];
  product.reviews.push(newReview);
  
  // Recalculate average rating
  const sum = product.reviews.reduce((acc: number, r: any) => acc + r.rating, 0);
  product.rating = Number((sum / product.reviews.length).toFixed(1));
  
  saveDatabase(db);
  res.json({ success: true, review: newReview, rating: product.rating, reviews: product.reviews });
});

// User auth (Mock login + register)
app.post("/api/auth/register", (req, res) => {
  const db = loadDatabase();
  const { email, password, name } = req.body;
  
  if (!email || !password || !name) {
    return res.status(400).json({ error: "All fields are required" });
  }
  
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "User with this email already exists" });
  }
  
  const newUser = {
    id: "user-" + Math.random().toString(36).substr(2, 9),
    name,
    email: email.toLowerCase(),
    role: email.toLowerCase() === "nipunbhati12@gmail.com" ? "admin" : "user",
    createdAt: new Date().toISOString()
  };
  
  db.users.push(newUser);
  saveDatabase(db);
  
  res.json({ success: true, user: newUser });
});

app.post("/api/auth/login", (req, res) => {
  const db = loadDatabase();
  const { email, password } = req.body;
  
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: "Invalid email or user does not exist" });
  }
  
  // Real apps verify password hash. We are making a helpful client-auth bridge, so authorize instantly.
  res.json({ success: true, user });
});

// Get Blog Posts
app.get("/api/blogs", (req, res) => {
  const db = loadDatabase();
  res.json(db.blogPosts);
});

// Checkout Order creation
app.post("/api/orders/checkout", (req, res) => {
  const db = loadDatabase();
  const { customerName, email, shippingAddress, paymentMethod, items, subtotal, shippingFee, total } = req.body;
  
  if (!items || items.length === 0 || !shippingAddress.address) {
    return res.status(400).json({ error: "Invalid checkout details" });
  }
  
  // Generate beautiful random tracking number and order ID
  const orderId = "ORD-" + Math.floor(10000 + Math.random() * 90000) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const trackingNumber = "TRK-URB" + Math.floor(100000 + Math.random() * 900000);
  
  const newOrder = {
    id: orderId,
    createdAt: new Date().toISOString(),
    customerName,
    email: email.toLowerCase(),
    shippingAddress,
    paymentMethod: paymentMethod || "Mock Card Ending in 4242",
    items,
    subtotal,
    shippingFee,
    total,
    status: "processing" as const,
    trackingNumber
  };
  
  db.orders.unshift(newOrder); // Add to beginning of records
  saveDatabase(db);
  
  res.status(201).json({ success: true, order: newOrder });
});

// Update Order Status (Admin Route)
app.post("/api/admin/orders/:id/status", (req, res) => {
  const db = loadDatabase();
  const { id } = req.params;
  const { status } = req.body;
  
  const order = db.orders.find((o: any) => o.id === id);
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }
  
  order.status = status;
  saveDatabase(db);
  res.json({ success: true, order });
});

// Get all orders (Admin Route)
app.get("/api/admin/orders", (req, res) => {
  const db = loadDatabase();
  res.json(db.orders);
});

// Track Order details (Order Tracking search)
app.get("/api/orders/track/:orderId", (req, res) => {
  const db = loadDatabase();
  const { orderId } = req.params;
  
  // Search either exact orderId or trackingNumber
  const order = db.orders.find(
    (o: any) => 
      o.id.toLowerCase() === orderId.trim().toLowerCase() || 
      o.trackingNumber.toLowerCase() === orderId.trim().toLowerCase()
  );
  
  if (!order) {
    return res.status(404).json({ error: "No matching order or tracking number found." });
  }
  
  res.json(order);
});

// Track User's Orders
app.get("/api/orders/user/:email", (req, res) => {
  const db = loadDatabase();
  const { email } = req.params;
  
  const list = db.orders.filter((o: any) => o.email.toLowerCase() === email.toLowerCase());
  res.json(list);
});

// ----------------------------------------------------
// GEMINI AI OUTFIT RECOMMENDATION ENGINE
// ----------------------------------------------------
app.post("/api/gemini/recommend", async (req, res) => {
  const { prompt, gender, currentOutfit, mood } = req.body;
  
  if (!prompt && !mood) {
    return res.status(400).json({ error: "Please describe your occasion, mood, or outfit query." });
  }

  const db = loadDatabase();
  const availableCatalogText = db.products.map((p: any) => (
    `- ID: ${p.id}
      Name: ${p.name}
      Category: ${p.category}
      Price: $${p.price}
      Colors available: ${p.colors.join(", ")}
      Sizes available: ${p.sizes.join(", ")}
      Description: ${p.description}`
  )).join("\n");

  try {
    // Check if GEMINI_API_KEY is configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      // Fallback elegant recommendations generated dynamically
      return res.json({
        success: true,
        fallback: true,
        reasoning: "We're currently in preview mode. Here is a curated Urban Style outfit ensemble handpicked for your modern silhouette based on our seasonal collections.",
        recommendations: db.products.slice(0, 3).map((p: any) => p.id)
      });
    }

    // Initialize @google/genai as requested, with mandatory User-Agent
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    const systemInstruction = `You are an elite, high-end creative fashion stylist for "Urban Style", a premium monochrome/beige contemporary fashion boutique similar to ZARA, H&M, and Nike.
Your goal is to inspect our available clothes catalog and suggest a complete fashion ensemble (matching tops, bottoms, outerwear or shoes) based on the user's styling requests.
The styling prompt focuses on a specific vibe, mood, occasion, weather, or current dress state. 

You MUST respond strictly in a valid JSON object matching this schema:
{
  "reasoning": "A highly elegant, cohesive, and deeply creative style analysis in 3-4 sentences. Describe the visual balance of garments, why the fiber structures complement each other, and how the color scheme creates a polished, premium aesthetic.",
  "recommendations": ["prod-id1", "prod-id2", "prod-id3"]
}

The "recommendations" array MUST contain only standard IDs exactly matched from the catalogs provided. Do not make up IDs. Choose 2 to 4 complementary catalog products (e.g., a top, trouser, outerwear and/or shoe) that look magnificent together. Keep your vocabulary editorial, contemporary, sharp, and highly sophisticated. No bullet points or markdown outside of the JSON structure.`;

    const modelResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `
USER PROFILE QUERY:
- Occasion / Custom request: ${prompt || "Curate a seasonal standout outfit."}
- Intended Gender focus: ${gender || "Gender-Neutral"}
- Wearer's mood/aesthetic: ${mood || "Minimalist contemporary"}
- Current garments owned: ${currentOutfit || "None"}

AVAILABLE PRODUCT CATALOG:
${availableCatalogText}
      `,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["reasoning", "recommendations"],
          properties: {
            reasoning: {
              type: Type.STRING,
              description: "Elegant professional stylist analysis of the selected outfits."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of product IDs recommended. Must exactly match ids from catalog (e.g. 'prod-1', 'prod-2')"
            }
          }
        }
      }
    });

    const parsedResponse = JSON.parse(modelResponse.text!.trim());
    res.json({
      success: true,
      ...parsedResponse
    });

  } catch (error: any) {
    console.error("Gemini AI Outfit Recommendation error:", error);
    // Secure fallback: do not fail, return elegant selected matches
    const db = loadDatabase();
    res.json({
      success: true,
      fallback: true,
      reasoning: "Our stylist recommends high tactile warmth balanced by modern geometry. We have structured a premium coat paired with heavyweight leisure tops and classic footwear for an effortlessly sophisticated silhouette.",
      recommendations: ["prod-1", "prod-2", "prod-6"]
    });
  }
});

// ----------------------------------------------------
// VITE OR STATIC STATIC SERVING
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode with Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode serving compiled static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Urban Style Fullstack Web Server running on port ${PORT}`);
  });
}

startServer();
