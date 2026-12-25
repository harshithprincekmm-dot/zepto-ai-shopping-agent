const catalogue = [
  { id: "amul-milk", name: "Amul Taaza Toned Milk", detail: "500 ml · Dairy", price: 29, emoji: "🥛", terms: ["milk", "పాలు", "दूध", "amul"] },
  { id: "amul-butter", name: "Amul Butter", detail: "100 g · Dairy", price: 62, emoji: "🧈", terms: ["butter", "వెన్న", "मक्खन", "amul"] },
  { id: "sugar", name: "Madhur Pure Sugar", detail: "1 kg · Staples", price: 58, emoji: "🍚", terms: ["sugar", "చక్కెర", "चीनी"] },
  { id: "bananas", name: "Robusta Banana", detail: "6 pcs · Fruits", price: 42, emoji: "🍌", terms: ["banana", "bananas", "అరటి", "केला"] },
  { id: "eggs", name: "Farm Fresh Eggs", detail: "6 pcs · Dairy & eggs", price: 54, emoji: "🥚", terms: ["egg", "eggs", "గుడ్డు", "अंडा"] },
  { id: "atta", name: "Aashirvaad Atta", detail: "1 kg · Staples", price: 68, emoji: "🌾", terms: ["atta", "flour", "గోధుమ", "आटा"] }
];
const $ = (id) => document.getElementById(id);
const commandInput = $("command");
let cart = readStore("zepto-demo-cart", []);
let saved = readStore("zepto-saved-list", []);
let matches = [];

function readStore(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    $("status").textContent = "Storage unavailable";
    console.error(`Could not save ${key} to local storage.`, error);
  }
}

function quantityFrom(text) {
  const match = text.match(/\b(\d+)\b/);
  if (match) return Math.max(1, Math.min(20, Number(match[1])));
  if (/\btwo\b|రెండు|दो/i.test(text)) return 2;
  if (/\bthree\b|మూడు|तीन/i.test(text)) return 3;
  if (/\bfour\b|నాలుగు|चार/i.test(text)) return 4;
  return 1;
}

function searchProducts() {
  const query = commandInput.value.trim().toLocaleLowerCase();
  if (!query) {
    $("products").className = "products empty";
    $("products").textContent = "Type a product name to search the local sample catalogue.";
    $("resultCount").textContent = "Local sample catalogue";
    return;
  }
  matches = catalogue.filter((product) => product.terms.some((term) => query.includes(term.toLocaleLowerCase())) ||
    product.name.toLocaleLowerCase().split(/\s+/).some((word) => word.length > 3 && query.includes(word)));
  $("resultCount").textContent = `${matches.length} sample ${matches.length === 1 ? "match" : "matches"}`;
  const container = $("products");
  container.className = matches.length ? "products" : "products empty";
  if (!matches.length) {
    container.textContent = "No local sample matches. Try milk, sugar, bananas, eggs, or atta.";
    return;
  }
  container.replaceChildren(...matches.map((product) => {
    const row = document.createElement("article");
    row.className = "product";
    row.innerHTML = `<span class="emoji" aria-hidden="true">${product.emoji}</span><span class="product-info"><strong></strong><small></small></span><span class="price"></span><button class="add">Add</button>`;
    row.querySelector(".product-info strong").textContent = product.name;
    row.querySelector(".product-info small").textContent = product.detail;
    row.querySelector(".price").textContent = `₹${product.price}`;
    row.querySelector(".add").addEventListener("click", () => addToCart(product, quantityFrom(commandInput.value)));
    return row;
  }));
}

function addToCart(product, quantity = 1) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
  else cart.push({ id: product.id, quantity, name: product.name, price: product.price, emoji: product.emoji });
  writeStore("zepto-demo-cart", cart);
  renderCart();
}

function renderCart() {
  const root = $("cartItems");
  if (!cart.length) {
    root.textContent = "Cart is empty.";
  } else {
    root.replaceChildren(...cart.map((item) => {
      const line = document.createElement("div");
      line.className = "cart-line";
      const label = document.createElement("span");
      label.textContent = `${item.emoji} ${item.name} × ${item.quantity} · ₹${item.price * item.quantity}`;
      const remove = document.createElement("button");
      remove.className = "remove";
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove ${item.name}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        cart = cart.filter((entry) => entry.id !== item.id);
        writeStore("zepto-demo-cart", cart);
        renderCart();
      });
      line.append(label, remove);
      return line;
    }));
  }
  $("total").textContent = `₹${cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}`;
}

function renderSaved() {
  $("savedCount").textContent = `${saved.length} ${saved.length === 1 ? "item" : "items"}`;
  const root = $("savedItems");
  if (!saved.length) {
    root.textContent = "Nothing saved yet.";
    return;
  }
  root.replaceChildren(...saved.map((item) => {
    const line = document.createElement("div");
    line.className = "cart-line";
    const label = document.createElement("span");
    label.textContent = `${item.emoji} ${item.name} × ${item.quantity}`;
    const remove = document.createElement("button");
    remove.className = "remove";
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${item.name} from saved list`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      saved = saved.filter((entry) => entry.id !== item.id);
      writeStore("zepto-saved-list", saved);
      renderSaved();
    });
    line.append(label, remove);
    return line;
  }));
}

$("search").addEventListener("click", searchProducts);
commandInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") searchProducts();
});
document.querySelectorAll("[data-example]").forEach((button) => {
  button.addEventListener("click", () => {
    commandInput.value = button.dataset.example;
    searchProducts();
  });
});
$("clearCart").addEventListener("click", () => {
  cart = [];
  writeStore("zepto-demo-cart", cart);
  renderCart();
});
$("saveList").addEventListener("click", () => {
  if (!cart.length) {
    $("status").textContent = "Cart is empty";
    return;
  }
  saved = cart.map((item) => ({ ...item }));
  writeStore("zepto-saved-list", saved);
  renderSaved();
  $("status").textContent = "List saved on device";
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    $("record").classList.add("recording");
    $("record").setAttribute("aria-label", "Listening");
    $("status").textContent = "Listening…";
  };
  recognition.onend = () => {
    $("record").classList.remove("recording");
    $("record").setAttribute("aria-label", "Start voice command");
    if ($("status").textContent === "Listening…") $("status").textContent = "Ready";
  };
  recognition.onerror = (event) => {
    $("status").textContent = event.error === "not-allowed" ? "Microphone permission denied" : "Voice unavailable";
  };
  recognition.onresult = (event) => {
    commandInput.value = event.results[0][0].transcript;
    searchProducts();
  };
  $("record").addEventListener("click", () => {
    recognition.lang = $("voiceLanguage").value;
    try {
      recognition.start();
    } catch (error) {
      $("status").textContent = "Voice recognition is busy";
      console.warn("Could not start voice recognition.", error);
    }
  });
} else {
  $("record").disabled = true;
  $("record").title = "Voice recognition is not supported in this browser";
  $("voiceHelp").textContent = "This browser does not support voice recognition. Text commands and saved lists work offline.";
}

renderCart();
renderSaved();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").then(() => {
    $("status").textContent = "Ready · local-first";
  }).catch((error) => {
    $("status").textContent = "Ready";
    console.error("Service worker registration failed.", error);
  });
} else {
  $("status").textContent = "Ready";
}
