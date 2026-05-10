/***********************
 🔥 FIREBASE SETUP
************************/
const firebaseConfig = {
  apiKey: "AIzaSyDiRT9m2lyPVvbkcHYFimcMi1SSO6NWP-Y",
  authDomain: "edensglamp.firebaseapp.com",
  projectId: "edensglamp",
  storageBucket: "edensglamp.appspot.com",
  messagingSenderId: "557659165650",
  appId: "1:557659165650:web:0bb5592f855b18db99ee0b"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/***********************
 📦 STATE
************************/
const WHATSAPP_NUMBER = "916282664307";
let foods = [];
let order = [];

/***********************
 🍽️ FETCH MENU (LIVE)
************************/
db.collection("food_menu").onSnapshot(snapshot => {
  foods = [];
  snapshot.forEach(doc => {
    foods.push({ id: doc.id, ...doc.data() });
  });
  renderMenu();
}, err => {
  console.error("Firestore error:", err);
});

/***********************
 🖼️ RENDER MENU
************************/
function renderMenu() {
  const menu = document.getElementById("menu");
  if (!menu) return;

  menu.innerHTML = "";

  foods.forEach(food => {
    const price =
      typeof food.price === "number" ? food.price : 0;

    menu.innerHTML += `
      <div class="menu-item">
        <h3>${food.name ?? "Unnamed Item"}</h3>
        <p>₹${price}</p>
        <button onclick="addItem('${food.id}')">Add</button>
      </div>
    `;
  });
}

/***********************
 ➕ ADD TO ORDER
************************/
function addItem(id) {
  const food = foods.find(f => f.id === id);
  if (!food) return;

  const price =
    typeof food.price === "number" ? food.price : 0;

  const existing = order.find(i => i.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    order.push({
      id: food.id,
      name: food.name,
      price: price,
      qty: 1
    });
  }

  updateOrderButton();
}

/***********************
 🔄 UPDATE ORDER BUTTON
************************/
function updateOrderButton() {
  const btn = document.getElementById("orderBtn");
  if (!btn) return;

  const total = order.reduce(
    (s, i) => s + Number(i.price) * i.qty,
    0
  );

  if (order.length > 0) {
    btn.style.display = "block";
    btn.innerText = `Place Order (₹${total})`;
  } else {
    btn.style.display = "none";
  }
}

/***********************
 📲 PLACE ORDER (WHATSAPP)
************************/
function placeOrder() {
  if (order.length === 0) {
    alert("No items in order");
    return;
  }

  let message = "🍽️ *Food Order – The Edens Glamp*%0A%0A";
  let total = 0;

  order.forEach((item, index) => {
    const lineTotal = Number(item.price) * item.qty;
    total += lineTotal;

    message += `${index + 1}. ${item.name} × ${item.qty} – ₹${lineTotal}%0A`;
  });

  message += `%0A*Total Amount:* ₹${total}%0A%0AThank you.`;

  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
    "_blank"
  );

  order = [];
  updateOrderButton();
}
