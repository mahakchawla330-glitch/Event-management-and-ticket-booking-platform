// main.js : code used on every page


// Convert "2026-12-12" into "12 Dec 2026"
function formatDate(isoDate) {
    if (isoDate === "") {
        return "TBA";
    }
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var parts = isoDate.split("-");    // ["2026", "12", "12"]

    var year = parts[0];
    var monthNumber = Number(parts[1]);
    var day = parts[2];

    return day + " " + months[monthNumber - 1] + " " + year;
}


// Today's date as "YYYY-MM-DD" (same format as event dates)
function getTodayString() {
    var today = new Date();
    var year = today.getFullYear();
    var month = today.getMonth() + 1;     // months start from 0 in JavaScript
    var day = today.getDate();

    if (month < 10) {
        month = "0" + month;
    }
    if (day < 10) {
        day = "0" + day;
    }
    return year + "-" + month + "-" + day;
}


// Poster of an event: a colored box with its emoji. The poster image (if any) is placed over it,
// so if the image fails to load, the colored box with the emoji stays as the fallback.
function getPosterStyle(event) {
    return "background-color:" + event.color;
}

function getPosterEmoji(event) {
    return event.emoji;
}

// The poster image tag: lazy loaded, never stretched (object-fit: cover), removed if it fails
function getPosterImage(event) {
    if (!event.poster) {
        return "";
    }
    return '<img class="poster-img" src="' + event.poster + '" alt="' + event.title.replace(/"/g, "") + ' poster" loading="lazy" onerror="this.remove()">';
}

// "05 Dec 2026, 04:00 PM" / "TBA"  and  "Venue, City" / "TBA"
function getWhenText(event) {
    return event.date === "" || event.time === "TBA" ? (event.date === "" ? "TBA" : formatDate(event.date) + ", Time TBA") : formatDate(event.date) + ", " + getTimeText(event);
}

// "04:00 PM - 10:00 PM" (only the start time if there is no end time)
function getTimeText(event) {
    if (event.time === "TBA") {
        return "TBA";
    }
    return event.endTime ? event.time + " - " + event.endTime : event.time;
}

// Full address: the saved address, or "Venue, City" for events without one
function getAddressText(event) {
    return event.address ? event.address : getWhereText(event);
}

function getWhereText(event) {
    var parts = [];
    if (event.venue !== "TBA") { parts.push(event.venue); }
    if (event.location !== "TBA") { parts.push(event.location); }
    return parts.length === 0 ? "TBA" : parts.join(", ");
}

// Text helpers for events with TBA details
function getPriceText(event) {
    return Number(event.price) >= 1 ? "\u20B9" + event.price : "Price TBA";
}

function getEventStatusBadge(event) {
    var status = getEventStatus(event);
    return '<span class="event-status event-status-' + status.toLowerCase() + '">' + (status === "TBA" ? "Date TBA" : status) + '</span>';
}

// Category names used by the published events (for the filters)
function getCategories(events) {
    var list = [];
    for (var i = 0; i < events.length; i++) {
        if (list.indexOf(events[i].category) === -1) {
            list.push(events[i].category);
        }
    }
    return list;
}


// A small colored label. "Paid" becomes class "status-paid"
function createBadge(text) {
    return '<span class="status-badge status-' + text.toLowerCase() + '">' + text + '</span>';
}


// If a user is logged in, add a "Dashboard" link to the navbar
function addDashboardLink() {
    var user = getCurrentUser();

    if (user === null) {
        return;
    }

    var navLinks = document.querySelector(".nav-links");
    var link = document.createElement("a");
    link.setAttribute("href", getHomePage(user.role));
    link.textContent = "Dashboard";
    navLinks.appendChild(link);
}


// Highlight the navbar link of the page we are currently on
function highlightActiveLink() {
    // Example: "http://127.0.0.1:5500/events.html" -> appPath("Users/events.html")
    var currentPage = window.location.pathname.split("/").pop();

    // If the address has no file name, it is the home page
    if (currentPage === "") {
        currentPage = "index.html";
    }

    var links = document.querySelectorAll(".nav-links a");

    for (var i = 0; i < links.length; i++) {
        if (links[i].getAttribute("href") === currentPage) {
            links[i].classList.add("active");
        }
    }
}


// If a user is logged in, change "Login / Register" into "Logout"
function updateLoginButton() {
    var button = document.querySelector(".nav-login");
    var user = getCurrentUser();

    if (user === null) {
        return;    // nobody is logged in, keep "Login / Register"
    }

    // Show the role (User / Manager / Admin) and Logout
    var roleName = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    button.textContent = roleName + " / Logout";
    button.setAttribute("href", "#");

    button.addEventListener("click", function (event) {
        event.preventDefault();
        logoutUser();
    });
}


// ----- Run these on every page (order is important) -----
setupDemoData();
addDashboardLink();
highlightActiveLink();
updateLoginButton();
