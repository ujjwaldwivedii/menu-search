const API_URL = "./menu.json";

const searchEl = document.getElementById("search");
const statusEl = document.getElementById("status");
const listEl = document.getElementById("menu-list");

let allItems = [];

async function fetchMenu() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch menu:", error);
    throw error;
  }
}

function filterMenu(items, query) {
  const term = query.trim().toLowerCase();

  if (term === "") {
    return items;
  }

  return items.filter((item) => {
    return (
      item.name.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term)
    );
  });
}

function createMenuItem(item) {
  const li = document.createElement("li");
  li.className = "menu-item";

  const name = document.createElement("h3");
  name.textContent = item.name;

  const category = document.createElement("span");
  category.className = "category";
  category.textContent = item.category;

  const description = document.createElement("p");
  description.textContent = item.description;

  const price = document.createElement("strong");
  price.textContent = `₹${item.price}`;

  li.append(name, category, description, price);
  return li;
}

function renderMenu(items) {
  const fragment = document.createDocumentFragment();

  items.forEach((item) => {
    fragment.appendChild(createMenuItem(item));
  });

  listEl.replaceChildren(fragment);

  statusEl.textContent =
    items.length === 0 ? "No items match your search." : "";
}

function debounce(fn, delay = 250) {
  let timerId;

  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

const handleSearch = debounce(() => {
  const results = filterMenu(allItems, searchEl.value);
  renderMenu(results);
});

searchEl.addEventListener("input", handleSearch);

statusEl.textContent = "Loading menu...";

try {
  allItems = await fetchMenu();
  renderMenu(allItems);
} catch (error) {
  statusEl.textContent = "Sorry, we couldn't load the menu. Please try again.";
}