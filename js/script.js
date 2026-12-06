/**
 * Laila Falcão | Doces Personalizados — Interações do Catálogo
 * - Menu responsivo para celulares e tablets
 * - Filtro por categoria e busca em tempo real (com normalização de acentos)
 * - Simulador de orçamento com envio formatado para o WhatsApp
 */

document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "5587988529020";

  // Elementos de navegação
  const brandLink = document.querySelector(".brand-link");
  const menuToggleBtn = document.getElementById("menuToggleBtn");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".nav-link");

  // Elementos de filtro e busca
  const filterButtons = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("searchInput");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const emptyState = document.getElementById("emptyState");
  const emptyStateTitle = document.getElementById("emptyStateTitle");
  const emptyStateText = document.getElementById("emptyStateText");
  const emptyStateWhatsapp = document.getElementById("emptyStateWhatsapp");
  const catalogSections = document.querySelectorAll(".catalog-section");
  const productCards = document.querySelectorAll(".product-card");

  // Elementos da gaveta de orçamento
  const openQuoteBtn = document.getElementById("openQuoteBtn");
  const closeQuoteBtn = document.getElementById("closeQuoteBtn");
  const floatingQuoteBtn = document.getElementById("floatingQuoteBtn");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const quoteDrawer = document.getElementById("quoteDrawer");
  const headerQuoteCount = document.getElementById("headerQuoteCount");
  const floatingQuoteCount = document.getElementById("floatingQuoteCount");
  const quoteItemsContainer = document.getElementById("quoteItemsContainer");
  const quoteList = document.getElementById("quoteList");
  const quoteEmptyState = document.getElementById("quoteEmptyState");
  const quoteCustomerCard = document.getElementById("quoteCustomerCard");
  const toggleCustomerFieldsBtn = document.getElementById("toggleCustomerFieldsBtn");
  const customerToggleHint = document.getElementById("customerToggleHint");
  const quoteTotalUnits = document.getElementById("quoteTotalUnits");
  const quoteTotalPrice = document.getElementById("quoteTotalPrice");
  const sendWhatsappBtn = document.getElementById("sendWhatsappBtn");
  const clearQuoteBtn = document.getElementById("clearQuoteBtn");
  const customerNameInput = document.getElementById("customerName");
  const eventNotesInput = document.getElementById("eventNotes");

  let activeFilter = "todos";
  let searchTerm = "";
  let searchScrollTimer = null;
  let highlightTimer = null;
  const quoteItems = new Map();

  function normalizeText(value) {
    return value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function formatBRL(value) {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // Menu mobile
  function toggleMobileMenu(forceState) {
    const isOpen =
      typeof forceState === "boolean"
        ? forceState
        : !mainNav.classList.contains("is-open");

    mainNav.classList.toggle("is-open", isOpen);
    menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
  }

  menuToggleBtn.addEventListener("click", () => toggleMobileMenu());

  if (brandLink) {
    brandLink.addEventListener("click", (event) => {
      event.preventDefault();
      toggleMobileMenu(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMobileMenu(false));
  });

  // Filtros e busca
  function syncFilterButtons(category) {
    filterButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.filter === category);
    });
  }

  function clearSearchHighlights() {
    productCards.forEach((card) => card.classList.remove("is-search-match"));
  }

  function highlightCard(card) {
    clearSearchHighlights();
    if (!card) return;

    card.classList.add("is-search-match");
    window.clearTimeout(highlightTimer);
    highlightTimer = window.setTimeout(() => {
      card.classList.remove("is-search-match");
    }, 2200);
  }

  function updateEmptyStateMessage(rawTerm) {
    const cleanTerm = rawTerm.trim();

    if (cleanTerm) {
      emptyStateTitle.textContent = `Puxa, ainda não temos "${cleanTerm}" em nosso cardápio!`;
      emptyStateText.textContent =
        "Esse docinho ainda não faz parte da nossa lista pronta, mas fazemos tudo com muito carinho. Que tal escolher outro sabor ou falar com a Laila no WhatsApp para ver se conseguimos preparar especialmente para você?";
      const waMessage = encodeURIComponent(
        `Olá! Procurei por "${cleanTerm}" no catálogo da Confeitaria Laila Falcão e queria saber se vocês fazem por encomenda.`
      );
      emptyStateWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`;
    } else {
      emptyStateTitle.textContent =
        "Puxa, ainda não temos esse docinho em nosso cardápio!";
      emptyStateText.textContent =
        "Esse sabor ainda não faz parte da nossa lista pronta, mas preparamos tudo com muito carinho. Você pode ver os outros docinhos ou consultar a Laila no WhatsApp!";
      emptyStateWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}`;
    }
  }

  function findBestMatchingCard(normalizedQuery) {
    if (!normalizedQuery) return null;

    let titleExactMatch = null;
    let titleStartsMatch = null;
    let titleIncludesMatch = null;
    let noteMatch = null;

    productCards.forEach((card) => {
      if (card.classList.contains("is-hidden")) return;
      const section = card.closest(".catalog-section");
      if (section && section.classList.contains("is-hidden")) return;

      const name = normalizeText(card.dataset.name || "");
      const noteEl = card.querySelector(".product-note");
      const note = normalizeText(noteEl ? noteEl.textContent : "");

      if (name === normalizedQuery && !titleExactMatch) {
        titleExactMatch = card;
      } else if (name.startsWith(normalizedQuery) && !titleStartsMatch) {
        titleStartsMatch = card;
      } else if (name.includes(normalizedQuery) && !titleIncludesMatch) {
        titleIncludesMatch = card;
      } else if (note.includes(normalizedQuery) && !noteMatch) {
        noteMatch = card;
      }
    });

    return titleExactMatch || titleStartsMatch || titleIncludesMatch || noteMatch;
  }

  function scrollToSearchResult() {
    const normalizedQuery = normalizeText(searchTerm);
    if (!normalizedQuery) return;

    const bestCard = findBestMatchingCard(normalizedQuery);
    if (bestCard) {
      bestCard.scrollIntoView({ behavior: "smooth", block: "center" });
      highlightCard(bestCard);
    } else if (!emptyState.classList.contains("is-hidden")) {
      emptyState.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function applyFilters() {
    const normalizedQuery = normalizeText(searchTerm);
    let totalVisibleCards = 0;

    catalogSections.forEach((section) => {
      const sectionCategory = section.dataset.category;
      const matchesCategory =
        activeFilter === "todos" || sectionCategory === activeFilter;

      if (!matchesCategory) {
        section.classList.add("is-hidden");
        return;
      }

      const cardsInSection = section.querySelectorAll(".product-card");
      let visibleInSection = 0;

      cardsInSection.forEach((card) => {
        const name = normalizeText(card.dataset.name || "");
        const noteEl = card.querySelector(".product-note");
        const note = normalizeText(noteEl ? noteEl.textContent : "");
        const matchesSearch =
          !normalizedQuery ||
          name.includes(normalizedQuery) ||
          note.includes(normalizedQuery);

        card.classList.toggle("is-hidden", !matchesSearch);
        if (matchesSearch) {
          visibleInSection += 1;
          totalVisibleCards += 1;
        }
      });

      section.classList.toggle("is-hidden", visibleInSection === 0);
    });

    const hasNoResults = totalVisibleCards === 0;
    if (hasNoResults) {
      updateEmptyStateMessage(searchTerm);
    }
    emptyState.classList.toggle("is-hidden", !hasNoResults);
  }

  function handleSearchChange(immediateScroll = false) {
    searchTerm = searchInput.value;
    const normalizedQuery = normalizeText(searchTerm);

    if (normalizedQuery && activeFilter !== "todos") {
      activeFilter = "todos";
      syncFilterButtons("todos");
    }

    applyFilters();
    window.clearTimeout(searchScrollTimer);

    if (!normalizedQuery) {
      clearSearchHighlights();
      return;
    }

    if (immediateScroll) {
      scrollToSearchResult();
    } else if (normalizedQuery.length >= 2) {
      searchScrollTimer = window.setTimeout(() => {
        scrollToSearchResult();
      }, 550);
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "todos";
      syncFilterButtons(activeFilter);
      clearSearchHighlights();
      applyFilters();
    });
  });

  searchInput.addEventListener("input", () => handleSearchChange(false));
  searchInput.addEventListener("search", () => handleSearchChange(false));
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSearchChange(true);
      searchInput.blur();
    }
  });

  resetFiltersBtn.addEventListener("click", () => {
    window.clearTimeout(searchScrollTimer);
    activeFilter = "todos";
    searchTerm = "";
    searchInput.value = "";
    syncFilterButtons("todos");
    clearSearchHighlights();
    applyFilters();
  });

  // Controle de gaveta lateral do orçamento
  function setCustomerFieldsExpanded(isExpanded) {
    if (!quoteCustomerCard || !toggleCustomerFieldsBtn) return;

    quoteCustomerCard.classList.toggle("is-expanded", isExpanded);
    toggleCustomerFieldsBtn.setAttribute("aria-expanded", String(isExpanded));
    if (customerToggleHint) {
      customerToggleHint.textContent = isExpanded
        ? "Preencha se desejar incluir no WhatsApp"
        : "Toque ou role para preencher";
    }
  }

  function hasCustomerInput() {
    return Boolean(
      customerNameInput.value.trim() || eventNotesInput.value.trim()
    );
  }

  function setDrawerOpen(isOpen) {
    quoteDrawer.classList.toggle("is-open", isOpen);
    drawerBackdrop.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("no-scroll", isOpen);
    quoteDrawer.setAttribute("aria-hidden", String(!isOpen));
    drawerBackdrop.setAttribute("aria-hidden", String(!isOpen));
    openQuoteBtn.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      if (quoteItemsContainer) {
        quoteItemsContainer.scrollTop = 0;
      }
      setCustomerFieldsExpanded(hasCustomerInput());
    }
  }

  if (toggleCustomerFieldsBtn) {
    toggleCustomerFieldsBtn.addEventListener("click", () => {
      const nextState = !quoteCustomerCard.classList.contains("is-expanded");
      setCustomerFieldsExpanded(nextState);
      if (nextState) {
        customerNameInput.focus();
      }
    });
  }

  if (quoteItemsContainer) {
    quoteItemsContainer.addEventListener("scroll", () => {
      if (quoteItemsContainer.scrollTop > 16) {
        setCustomerFieldsExpanded(true);
      } else if (
        quoteItemsContainer.scrollTop === 0 &&
        !hasCustomerInput() &&
        document.activeElement !== customerNameInput &&
        document.activeElement !== eventNotesInput
      ) {
        setCustomerFieldsExpanded(false);
      }
    });
  }

  openQuoteBtn.addEventListener("click", () => setDrawerOpen(true));
  floatingQuoteBtn.addEventListener("click", () => setDrawerOpen(true));
  closeQuoteBtn.addEventListener("click", () => setDrawerOpen(false));
  drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && quoteDrawer.classList.contains("is-open")) {
      setDrawerOpen(false);
    }
  });

  // Atualização de quantidades
  function updateItemQuantity(id, delta, exactQuantity = null) {
    const card = document.querySelector(`.product-card[data-id="${id}"]`);
    if (!card) return;

    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const existing = quoteItems.get(id);
    const currentQty = existing ? existing.quantity : 0;
    const nextQty =
      exactQuantity !== null ? Math.max(0, exactQuantity) : Math.max(0, currentQty + delta);

    if (nextQty === 0) {
      quoteItems.delete(id);
    } else {
      quoteItems.set(id, { id, name, price, quantity: nextQty });
    }

    renderQuoteState();
  }

  function renderCardAction(card) {
    const id = card.dataset.id;
    const item = quoteItems.get(id);
    const actionsEl = card.querySelector(".product-actions");
    if (!actionsEl) return;

    card.classList.toggle("is-selected", Boolean(item));
    actionsEl.replaceChildren();

    if (!item) {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-add-quote";
      addBtn.textContent = "Adicionar";
      addBtn.addEventListener("click", () => updateItemQuantity(id, 1));
      actionsEl.appendChild(addBtn);
      return;
    }

    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn";
    minusBtn.setAttribute("aria-label", `Diminuir quantidade de ${item.name}`);
    minusBtn.textContent = "-";
    minusBtn.addEventListener("click", () => updateItemQuantity(id, -1));

    const qtySpan = document.createElement("span");
    qtySpan.className = "qty-value";
    qtySpan.textContent = String(item.quantity);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-btn";
    plusBtn.setAttribute("aria-label", `Aumentar quantidade de ${item.name}`);
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => updateItemQuantity(id, 1));

    stepper.append(minusBtn, qtySpan, plusBtn);
    actionsEl.appendChild(stepper);
  }

  function createQuoteListItem(item) {
    const li = document.createElement("li");
    li.className = "quote-item";

    const topRow = document.createElement("div");
    topRow.className = "quote-item-top";

    const infoDiv = document.createElement("div");
    const titleEl = document.createElement("p");
    titleEl.className = "quote-item-name";
    titleEl.textContent = item.name;

    const unitPriceEl = document.createElement("span");
    unitPriceEl.className = "quote-item-unit-price";
    unitPriceEl.textContent = `${formatBRL(item.price)} / unid.`;
    infoDiv.append(titleEl, unitPriceEl);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "quote-item-remove";
    removeBtn.textContent = "Remover";
    removeBtn.addEventListener("click", () => updateItemQuantity(item.id, 0, 0));

    topRow.append(infoDiv, removeBtn);

    const bottomRow = document.createElement("div");
    bottomRow.className = "quote-item-bottom";

    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn";
    minusBtn.textContent = "-";
    minusBtn.setAttribute("aria-label", `Diminuir ${item.name}`);
    minusBtn.addEventListener("click", () => updateItemQuantity(item.id, -1));

    const qtyValue = document.createElement("span");
    qtyValue.className = "qty-value";
    qtyValue.textContent = String(item.quantity);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-btn";
    plusBtn.textContent = "+";
    plusBtn.setAttribute("aria-label", `Aumentar ${item.name}`);
    plusBtn.addEventListener("click", () => updateItemQuantity(item.id, 1));

    stepper.append(minusBtn, qtyValue, plusBtn);

    const quickAdds = document.createElement("div");
    quickAdds.className = "quote-quick-adds";

    [10, 25].forEach((amount) => {
      const quickBtn = document.createElement("button");
      quickBtn.type = "button";
      quickBtn.className = "quick-add-btn";
      quickBtn.textContent = `+${amount}`;
      quickBtn.addEventListener("click", () => updateItemQuantity(item.id, amount));
      quickAdds.appendChild(quickBtn);
    });

    const subtotalEl = document.createElement("span");
    subtotalEl.className = "quote-item-subtotal";
    subtotalEl.textContent = formatBRL(item.price * item.quantity);

    bottomRow.append(stepper, quickAdds, subtotalEl);
    li.append(topRow, bottomRow);

    return li;
  }

  function renderQuoteState() {
    productCards.forEach(renderCardAction);

    let totalUnits = 0;
    let totalPrice = 0;
    quoteList.replaceChildren();

    quoteItems.forEach((item) => {
      totalUnits += item.quantity;
      totalPrice += item.price * item.quantity;
      quoteList.appendChild(createQuoteListItem(item));
    });

    const hasItems = quoteItems.size > 0;
    quoteEmptyState.classList.toggle("is-hidden", hasItems);
    floatingQuoteBtn.classList.toggle("is-hidden", !hasItems);

    headerQuoteCount.textContent = String(totalUnits);
    floatingQuoteCount.textContent = String(totalUnits);
    quoteTotalUnits.textContent = `${totalUnits} unid.`;
    quoteTotalPrice.textContent = formatBRL(totalPrice);

    sendWhatsappBtn.disabled = !hasItems;
    clearQuoteBtn.disabled = !hasItems;
  }

  clearQuoteBtn.addEventListener("click", () => {
    quoteItems.clear();
    renderQuoteState();
  });

  sendWhatsappBtn.addEventListener("click", () => {
    if (quoteItems.size === 0) return;

    const lines = [
      "Olá! Gostaria de solicitar um orçamento com a *Confeitaria Laila Falcão*:",
      "",
    ];

    let totalUnits = 0;
    let totalPrice = 0;

    quoteItems.forEach((item) => {
      const subtotal = item.price * item.quantity;
      totalUnits += item.quantity;
      totalPrice += subtotal;
      lines.push(
        `• ${item.quantity}x ${item.name} (${formatBRL(item.price)}/unid.) = ${formatBRL(subtotal)}`
      );
    });

    lines.push("");
    lines.push(`*Total de unidades:* ${totalUnits}`);
    lines.push(`*Estimativa:* ${formatBRL(totalPrice)}`);

    const customerName = customerNameInput.value.trim();
    const eventNotes = eventNotesInput.value.trim();

    if (customerName) {
      lines.push(`*Nome:* ${customerName}`);
    }
    if (eventNotes) {
      lines.push(`*Observações / Data:* ${eventNotes}`);
    }

    const encodedMessage = encodeURIComponent(lines.join("\n"));
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`,
      "_blank",
      "noopener,noreferrer"
    );
  });

  // Inicialização
  renderQuoteState();
});
