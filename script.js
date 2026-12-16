let allHealthPosts = [];
let savedIds = JSON.parse(localStorage.getItem("savedHealthPostIds")) || [];
const customEntries = JSON.parse(localStorage.getItem("customHealthPostEntries")) || [];

const cardsContainer = document.getElementById("cards-container");
const statusMessage = document.getElementById("status-message");
const summaryPanel = document.getElementById("summary-panel");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort-select");
const placeForm = document.getElementById("place-form");

// 1. Fetch data.json and combine with user-submitted entries
const loadHealthPosts = async () => {
  try {
    const response = await fetch("data.json");
    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }
    const jsonData = await response.json();
    allHealthPosts = [...jsonData, ...customEntries];
    updatePage();
  } catch (error) {
    console.error("Error loading data.json:", error);
    statusMessage.textContent =
      "Unable to load health post directory right now. Please refresh or check your connection.";
  }
};

// 2. Filter by search + category, then sort by open hours
const getVisibleHealthPosts = () => {
  const query = searchInput.value.trim().toLowerCase();
  const selectedType = categoryFilter.value;
  const sortOrder = sortSelect.value;

  const filtered = allHealthPosts.filter(
    ({ name, ward, category, vaccineSchedule, doctorOnDuty, serviceScope }) => {
      const searchableText =
        `${name} ${ward} ${vaccineSchedule} ${doctorOnDuty} ${serviceScope}`.toLowerCase();
      const matchesSearch = searchableText.includes(query);
      const matchesCategory =
        selectedType === "all" || category === selectedType;
      return matchesSearch && matchesCategory;
    }
  );

  if (sortOrder === "asc") {
    filtered.sort((a, b) => a.openHoursPerDay - b.openHoursPerDay);
  } else if (sortOrder === "desc") {
    filtered.sort((a, b) => b.openHoursPerDay - a.openHoursPerDay);
  }

  return filtered;
};

// 3. Calculate live summary stats using .reduce()
const renderSummary = (items) => {
  if (items.length === 0) {
    summaryPanel.textContent = "Showing 0 matching Health Posts.";
    return;
  }

  const totalHours = items.reduce(
    (sum, item) => sum + Number(item.openHoursPerDay),
    0
  );
  const avgHours = (totalHours / items.length).toFixed(1);
  const birthingCount = items.reduce(
    (count, item) =>
      `${item.category} ${item.hours} ${item.serviceScope}`
        .toLowerCase()
        .includes("birthing")
        ? count + 1
        : count,
    0
  );

  summaryPanel.textContent = `Showing ${items.length} Health Posts | Average Open Hours: ${avgHours} hrs/day | Childbirth On-Call Health Posts: ${birthingCount}`;
};

// 4. Render Health Post & feedback cards
const renderCards = (items) => {
  if (items.length === 0) {
    cardsContainer.innerHTML = "";
    statusMessage.textContent =
      "No matching health posts or vaccine schedules found. Try a different search.";
    return;
  }

  statusMessage.textContent = "";

  cardsContainer.innerHTML = items
    .map(
      ({
        id,
        name,
        category,
        ward,
        hours,
        openHoursPerDay,
        doctorOnDuty,
        vaccineSchedule,
        serviceScope,
        image,
        mapUrl
      }) => {
        const isSaved = savedIds.includes(id);
        const isComplaint = category === "Complaint / Suggestion";
        const imgSrc = image || "";
        const searchQuery = encodeURIComponent(`${name} ${ward}`);
        const fallbackMap = "https://" + "https://google.com" + searchQuery;
        const locationLink =
          mapUrl && mapUrl.includes("/maps/") ? mapUrl : fallbackMap;

        return `
          <article class="card ${isSaved ? "is-favourite" : ""}">
            <div>
              ${
                imgSrc
                  ? `<img
                      src="${imgSrc}"
                      alt="Photo of ${name} in ${ward}"
                      class="card-img"
                      loading="lazy"
                      onerror="this.style.display='none'"
                    />`
                  : ""
              }
              <span class="badge ${isComplaint ? "badge-complaint" : ""}">${category}</span>
              <h3>${name}</h3>
              <p><strong>Location:</strong> ${ward}</p>
              <p><strong>Hours:</strong> ${hours} (${openHoursPerDay} hrs/day)</p>
              <p><strong>On Duty:</strong> ${doctorOnDuty}</p>
              <p><strong>Vaccines / Notes:</strong> ${vaccineSchedule}</p>
              <p><strong>Service Scope:</strong> ${serviceScope}</p>
            </div>
            <div class="card-actions">
              <a
           href="${'https://google.com' + '/maps?q=' + encodeURIComponent(name + ' ' + ward)}"

                target="_blank"
                rel="noopener noreferrer"
                class="map-link"
              >
                📍 View Location on Google Maps
              </a>
              <button
                type="button"
                class="fav-btn"
                data-id="${id}"
                aria-pressed="${isSaved}"
              >
                ${isSaved ? "★ Saved Health Post" : "☆ Save Health Post"}
              </button>
            </div>
          </article>
        `;
      }
    )
    .join("");
};

const updatePage = () => {
  const visible = getVisibleHealthPosts();
  renderSummary(visible);
  renderCards(visible);
};

// 5. Event Delegation for Save buttons
cardsContainer.addEventListener("click", (event) => {
  const btn = event.target.closest(".fav-btn");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  if (savedIds.includes(id)) {
    savedIds = savedIds.filter((item) => item !== id);
  } else {
    savedIds.push(id);
  }

  localStorage.setItem("savedHealthPostIds", JSON.stringify(savedIds));
  updatePage();
});

// 6. Form Validation & Submitting a Complaint / Suggestion / Health Post Update
placeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const typeInput = document.getElementById("entry-type");
  const nameInput = document.getElementById("place-name");
  const wardInput = document.getElementById("place-ward");
  const hoursInput = document.getElementById("place-hours");
  const detailsInput = document.getElementById("place-details");

  document.querySelectorAll(".error-text").forEach((el) => (el.textContent = ""));
  let valid = true;

  if (nameInput.value.trim().length < 3) {
    document.getElementById("error-name").textContent =
      "Please enter a Health Post name (at least 3 characters).";
    valid = false;
  }

  if (!wardInput.value.trim()) {
    document.getElementById("error-ward").textContent =
      "Please enter the ward or area.";
    valid = false;
  }

  const hoursVal = Number(hoursInput.value);
  if (!hoursInput.value || hoursVal < 1 || hoursVal > 24) {
    document.getElementById("error-hours").textContent =
      "Please enter open hours between 1 and 24.";
    valid = false;
  }

  if (detailsInput.value.trim().length < 5) {
    document.getElementById("error-details").textContent =
      "Please enter your complaint, suggestion, or duty/vaccine details.";
    valid = false;
  }

  if (!valid) return;

  if (
    typeInput.value === "Complaint / Suggestion" &&
    ![...categoryFilter.options].some((opt) => opt.value === "Complaint / Suggestion")
  ) {
    const opt = new Option("Complaints & Suggestions", "Complaint / Suggestion");
    categoryFilter.add(opt);
  }

  const newEntry = {
    id: Date.now(),
    name: nameInput.value.trim(),
    category: typeInput.value,
    ward: wardInput.value.trim(),
    hours: `${hoursVal} hours/day (User Submitted)`,
    openHoursPerDay: hoursVal,
    doctorOnDuty: "Community Report / Duty Update",
    vaccineSchedule: detailsInput.value.trim(),
    serviceScope: "Submitted by local community resident"
  };

  customEntries.push(newEntry);
  allHealthPosts.push(newEntry);
  localStorage.setItem("customHealthPostEntries", JSON.stringify(customEntries));

  placeForm.reset();
  updatePage();
});

searchInput.addEventListener("input", updatePage);
categoryFilter.addEventListener("change", updatePage);
sortSelect.addEventListener("change", updatePage);

loadHealthPosts();
const staffDutyData = [
  {
    name: "ANM Midwife (On-Call)",
    role: "ANM Midwife (Childbirth On-Call)",
    healthPost: "Chapali Bhadrakali Health Post (Ward 2)",
    hours: "16 hrs/day Birthing On-Call",
    status: "on-call",
    statusLabel: "On-Call (Birthing)",
    phone: "01-4371234"
  },
  {
    name: "Health Assistant (OPD)",
    role: "Health Assistant (HA)",
    healthPost: "Chapali Bhadrakali Health Post (Ward 2)",
    hours: "10:00 AM - 4:00 PM (Sun-Fri)",
    status: "on-duty",
    statusLabel: "On Duty (OPD)",
    phone: "01-4371234"
  },
  {
    name: "Medical Officer (OPD)",
    role: "Medical Officer",
    healthPost: "Budhanilkantha Health Post (Ward 3)",
    hours: "10:00 AM - 3:00 PM (Sun-Fri)",
    status: "on-duty",
    statusLabel: "On Duty (OPD)",
    phone: "01-4371234"
  },
  {
    name: "ANM Staff (Delivery & Vaccine)",
    role: "ANM Staff",
    healthPost: "Budhanilkantha Health Post (Ward 3)",
    hours: "10:00 AM - 4:00 PM + Birthing On-Call",
    status: "on-call",
    statusLabel: "On-Call (Birthing)",
    phone: "01-4371234"
  },
  {
    name: "Health Assistant (OPD)",
    role: "Health Assistant (HA)",
    healthPost: "Khadka Bhadrakali Health Post (Ward 4)",
    hours: "10:00 AM - 4:00 PM (Sun-Fri)",
    status: "on-duty",
    statusLabel: "On Duty (OPD)",
    phone: "102"
  }
];

const renderStaffLog = () => {
  const tbody = document.getElementById("staffLogBody");
  if (!tbody) return;

  const searchTerm = document.getElementById("staffSearch").value.toLowerCase();
  const statusFilter = document.getElementById("staffStatusFilter").value;

  const filtered = staffDutyData.filter(({ name, role, healthPost, status }) => {
    const matchesSearch =
      name.toLowerCase().includes(searchTerm) ||
      role.toLowerCase().includes(searchTerm) ||
      healthPost.toLowerCase().includes(searchTerm);
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  tbody.innerHTML = filtered.map(({ name, role, healthPost, hours, status, statusLabel, phone }) => `
    <tr>
      <td><strong>${name}</strong></td>
      <td>${role}</td>
      <td>${healthPost}</td>
      <td>${hours}</td>
      <td>
        <span class="status-pill ${status === "on-duty" ? "status-on-duty" : "status-on-call"}">
          ${statusLabel}
        </span>
      </td>
      <td><a href="tel:${phone}" class="call-btn">📞 ${phone}</a></td>
    </tr>
  `).join("");
};

document.getElementById("staffSearch")?.addEventListener("input", renderStaffLog);
document.getElementById("staffStatusFilter")?.addEventListener("change", renderStaffLog);

renderStaffLog();
