/* CONSTANTES */
const NEW_STORAGE_KEY = "emule-news";
const DEFAULT_ICON = "fa-newspaper";
const DEFAULT_NEW = [
  {
    id: 1,
    icon: "fa-flask",
    text: "La beta de la última versión saldrá en noviembre de 2027",
  },
  { id: 2, icon: "fa-shield-halved", text: "Parche de seguridad 2.0 lanzado" },
  { id: 3, icon: "fa-shield-halved", text: "Parche de seguridad 1.9 lanzado" },
  {
    id: 4,
    icon: "fa-circle-down",
    text: "Ya está disponible la última versión de eMule",
  },
];

/* ELEMENTOS QUE EXISTEN EN MI HTML */
const headerBar = document.querySelector(".barra");
const headerMenu = document.querySelector(".header-ul");
const searchForm = document.querySelector(".header-form");
const searchWrapper = searchForm.parentElement;
const searchInput = document.querySelector(".form-input");
const newsBox = document.querySelector(".box-left");
const newsListElement = document.querySelector(".lista-novedades");

/* ESTADO */
let newsItems = loadNews();
let editingId = null;

/* MENU HAMBURGUESA */
const menuButton = document.createElement("button");
menuButton.type = "button";
menuButton.className = "menu-toggle";
menuButton.setAttribute("aria-label", "Abrir menú");
menuButton.setAttribute("aria-expanded", "false");
menuButton.innerHTML = '<i class="fa-solid fa-bars"></i>';
headerBar.insertBefore(menuButton, headerMenu);

menuButton.addEventListener("click", function () {
  const isOpen = headerMenu.classList.toggle("open");
  searchWrapper.classList.toggle("open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.innerHTML = isOpen
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
});

/* ALMACENAMIENTO JSON (localStorage) */
function loadNews() {
  try {
    const storedJson = localStorage.getItem(NEW_STORAGE_KEY);
    if (storedJson !== null) {
      return JSON.parse(storedJson);
    }
  } catch (error) {
    console.error("Could not read news:", error);
  }
  return DEFAULT_NEW.slice();
}

function saveNews() {
  try {
    localStorage.setItem(NEW_STORAGE_KEY, JSON.stringify(newsItems));
  } catch (error) {
    console.error("Could not save news:", error);
  }
}

/* FORMA CRUD (CREADO CON JS Y AÑADIDO DEBAJO DE LA LISTA) */
const newsForm = document.createElement("form");
newsForm.className = "news-form";
newsForm.innerHTML =
  '<h3 class="news-form-title">Añadir novedad</h3>' +
  '<label for="news-text">Texto de la novedad</label>' +
  '<input type="text" id="news-text" class="news-input" maxlength="120" required>' +
  '<div class="news-form-buttons">' +
  '<button type="submit" class="news-submit">Añadir</button>' +
  '<button type="button" class="news-cancel" hidden>Cancelar</button>' +
  "</div>";
newsBox.append(newsForm);

const formTitle = newsForm.querySelector(".news-form-title");
const textInput = newsForm.querySelector(".news-input");
const submitButton = newsForm.querySelector(".news-submit");
const cancelButton = newsForm.querySelector(".news-cancel");

/* LEER */
function createIconButton(iconClass, label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.innerHTML = '<i class="fa-solid ' + iconClass + '"></i>';
  button.addEventListener("click", onClick);
  return button;
}

function renderNews() {
  const searchText = searchInput.value.trim().toLowerCase();
  const visibleItems = newsItems.filter(function (item) {
    return item.text.toLowerCase().includes(searchText);
  });

  newsListElement.textContent = "";

  if (visibleItems.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No hay novedades que mostrar.";
    newsListElement.append(emptyItem);
    return;
  }

  visibleItems.forEach(function (item) {
    const listItem = document.createElement("li");

    const icon = document.createElement("i");
    icon.className = "fa-solid " + item.icon;

    // textContent (NO innerHTML), DE MODO QUE EL TEXTO DEL USUARIO NUNCA PUEDA IYECTAR HTML.
    const text = document.createElement("span");
    text.textContent = item.text;

    const editButton = createIconButton(
      "fa-pen",
      "Editar novedad",
      "news-edit-button",
      function () {
        startEditing(item.id);
      },
    );
    const deleteButton = createIconButton(
      "fa-trash",
      "Eliminar novedad",
      "news-delete-button",
      function () {
        deleteNews(item.id);
      },
    );

    listItem.append(icon, text, editButton, deleteButton);
    newsListElement.append(listItem);
  });
}

/* CREACIÓN Y ACTUALIZACIÓN */
newsForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = textInput.value.trim();
  if (text === "") {
    return;
  }

  if (editingId === null) {
    // CREACIÓN: AÑADIR UN NUEVO OBJETO AL ARRAY.
    newsItems.push({ id: Date.now(), icon: DEFAULT_ICON, text: text });
  } else {
    // ACTUALIZACIÓN: REEMPLAZAR EL TEXTO DEL ELEMENTO QUE SE ESTÁ EDITANDO.
    newsItems = newsItems.map(function (item) {
      return item.id === editingId
        ? { id: item.id, icon: item.icon, text: text }
        : item;
    });
  }

  saveNews();
  resetForm();
  renderNews();
});

function startEditing(id) {
  const item = newsItems.find(function (news) {
    return news.id === id;
  });
  if (!item) {
    return;
  }
  editingId = id;
  textInput.value = item.text;
  formTitle.textContent = "Editar novedad";
  submitButton.textContent = "Guardar cambios";
  cancelButton.hidden = false;
  textInput.focus();
}

function resetForm() {
  editingId = null;
  newsForm.reset();
  formTitle.textContent = "Añadir novedad";
  submitButton.textContent = "Añadir";
  cancelButton.hidden = true;
}

cancelButton.addEventListener("click", resetForm);

/* ELIMINAR */
function deleteNews(id) {
  if (!confirm("¿Seguro que quieres eliminar esta novedad?")) {
    return;
  }
  newsItems = newsItems.filter(function (item) {
    return item.id !== id;
  });

  if (editingId === id) {
    resetForm();
  }
  saveNews();
  renderNews();
}

/* CUADRO DE BÚSQUEDA: FILTRA LAS NOTICIAS A MEDIDA QUE ESCRIBES */
searchInput.addEventListener("input", renderNews);
searchForm.addEventListener("submit", function (event) {
  event.preventDefault(); // EVITA RECARGAR LA PÁGINA
  renderNews();
});

/* COMIENZO */
renderNews();
