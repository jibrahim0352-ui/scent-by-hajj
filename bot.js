// ============================================
// SCENTS BY HAJI — WhatsApp Auto-Reply Bot
// Built with whatsapp-web.js (connects via QR code, no Meta approval needed)
// ============================================

const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const P = require("./products");

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { args: ["--no-sandbox", "--disable-setuid-sandbox"] },
});

// Track which menu step each customer is on (simple in-memory session)
const sessions = {};

const GREETINGS = ["hi", "hello", "hey", "menu", "start", "good morning", "good afternoon", "good evening"];

function buildCatalogText() {
  const lines = P.catalog.map((p, i) => `${i + 1}. ${p.name} — ${p.price}`);
  return lines.join("\n");
}

function welcomeMessage() {
  return (
    `👋 Welcome to *${P.businessName}*!\n` +
    `_${P.tagline}_\n\n` +
    `Authentic perfumes for every vibe — perfect for gifts & daily wear ✨\n\n` +
    `Please reply with a number:\n` +
    `1️⃣ View Catalog & Prices\n` +
    `2️⃣ How to Order\n` +
    `3️⃣ Delivery & Payment Info\n` +
    `4️⃣ Talk to Haji directly\n\n` +
    `TikTok: ${P.tiktok}`
  );
}

function catalogMessage() {
  return (
    `🧴 *Our Perfumes*\n\n${buildCatalogText()}\n\n` +
    `Reply *2* to find out how to order, or type the perfume name to ask about it.`
  );
}

function orderMessage() {
  return (
    `🛍️ *How to Order*\n\n` +
    `1. Tell us the perfume name(s) you want.\n` +
    `2. Confirm your delivery location.\n` +
    `3. We'll confirm price + delivery fee and send payment details.\n\n` +
    `You can also call/WhatsApp us directly: *${P.orderNumber}*\n\n` +
    `Reply *0* to go back to the main menu.`
  );
}

function deliveryMessage() {
  return (
    `🚚 *Delivery & Payment*\n\n` +
    `${P.deliveryInfo}\n\n` +
    `${P.paymentInfo}\n\n` +
    `Reply *0* to go back to the main menu.`
  );
}

function humanHandoffMessage() {
  return (
    `📞 No problem! Haji will personally respond to you here shortly.\n` +
    `You can also call/WhatsApp: *${P.orderNumber}*\n\n` +
    `Reply *0* anytime to return to the main menu.`
  );
}

client.on("qr", (qr) => {
  console.log("Scan this QR code with the WhatsApp account for the business:");
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("✅ SCENTS BY HAJI bot is online and connected to WhatsApp.");
});

client.on("message", async (msg) => {
  const chatId = msg.from;
  const text = (msg.body || "").trim().toLowerCase();

  // Ignore group messages — only respond to direct customer chats
  if (chatId.endsWith("@g.us")) return;

  if (GREETINGS.includes(text)) {
    sessions[chatId] = "menu";
    return msg.reply(welcomeMessage());
  }

  if (text === "0") {
    sessions[chatId] = "menu";
    return msg.reply(welcomeMessage());
  }

  if (text === "1") {
    sessions[chatId] = "catalog";
    return msg.reply(catalogMessage());
  }

  if (text === "2") {
    sessions[chatId] = "order";
    return msg.reply(orderMessage());
  }

  if (text === "3") {
    sessions[chatId] = "delivery";
    return msg.reply(deliveryMessage());
  }

  if (text === "4") {
    sessions[chatId] = "human";
    return msg.reply(humanHandoffMessage());
  }

  // If the bot already handed off to a human, stop auto-replying so Haji can chat freely
  if (sessions[chatId] === "human") {
    return;
  }

  // Fallback for anything else (e.g. first-time message that isn't a greeting)
  return msg.reply(
    `Sorry, I didn't quite get that 🙏\n\n${welcomeMessage()}`
  );
});

client.initialize();
