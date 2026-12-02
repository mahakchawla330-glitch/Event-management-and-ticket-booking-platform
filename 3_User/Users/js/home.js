// home.js : code for the home page (index.html)

// Events now come from LocalStorage (demo events are created in storage.js)
var homeEvents = getPublishedEvents();

// This variable remembers which category button is selected
var selectedCategory = "All";


// Create the HTML text of ONE event card
function createEventCard(event) {
    var card = "";
    card += '<div class="event-card">';
    card += '  <div class="event-poster" style="' + getPosterStyle(event) + '">';
    card += '    ' + getPosterEmoji(event) + getPosterImage(event);
    card += '    ' + getEventStatusBadge(event);
    card += '  </div>';
    card += '  <div class="event-info">';
    card += '    <h3>' + event.title + '</h3>';
    card += '    <p class="event-category">' + event.category + '</p>';
    card += '    <p>Date: ' + formatDate(event.date) + ', ' + getTimeText(event) + '</p>';
    card += '    <p>Venue: ' + event.venue + '</p>';
    card += '    <p>City: ' + event.location + '</p>';
    card += '    <p>' + 'Available seats: ' + event.seats + '</p>';
    card += '    <div class="event-bottom">';
    card += '      <span class="event-price">' + getPriceText(event) + '</span>';
    card += '    </div>';
    card += '    <div class="event-buttons">';
    card += '      <a class="details-link" href="' + appPath("Users/event-details.html") + "?id=" + event.id + '">View Details</a>';
    if (getBookingStatus(event) === "Booking Open") {
        card += '      <a class="book-button" href="' + getSelectionPage(event) + '">Book Now</a>';
    }
    card += '    </div>';
    card += '  </div>';
    card += '</div>';
    return card;
}


// Show a list of events inside the given box (container)
function showEvents(containerId, eventList) {
    var container = document.getElementById(containerId);
    var allCards = "";

    for (var i = 0; i < eventList.length; i++) {
        allCards += createEventCard(eventList[i]);
    }

    if (eventList.length === 0) {
        allCards = '<p class="no-events">No events found in this category.</p>';
    }

    container.innerHTML = allCards;
}


// Show popular and upcoming events (uses the selected category)
function loadHomeEvents() {
    var popularList = [];
    var upcomingList = [];

    for (var i = 0; i < homeEvents.length; i++) {
        var event = homeEvents[i];

        // Skip events that do not match the selected category
        if (selectedCategory !== "All" && event.category !== selectedCategory) {
            continue;
        }

        if (event.popular === true) {
            popularList.push(event);
        } else {
            upcomingList.push(event);
        }
    }

    showEvents("popularEvents", popularList);
    showEvents("upcomingEvents", upcomingList);
}


// When a category button is clicked
function handleCategoryClick(clickedButton) {
    var allButtons = document.querySelectorAll(".category-button");

    // Remove the gold highlight from every button
    for (var i = 0; i < allButtons.length; i++) {
        allButtons[i].classList.remove("active-category");
    }

    // Add highlight to the clicked button
    clickedButton.classList.add("active-category");

    selectedCategory = clickedButton.getAttribute("data-category");
    loadHomeEvents();
}


// Add click listener to every category button (buttons are made from the published events)
function setupCategoryButtons() {
    var list = document.querySelector(".category-list");
    var categories = getCategories(homeEvents);
    var html = '<button class="category-button active-category" data-category="All">All</button>';
    for (var c = 0; c < categories.length; c++) {
        html += '<button class="category-button" data-category="' + categories[c] + '">' + categories[c] + '</button>';
    }
    list.innerHTML = html;

    var buttons = document.querySelectorAll(".category-button");

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", function () {
            handleCategoryClick(this);
        });
    }
}


// Search panel: go to events page with the search values in the address
function handleSearch(event) {
    event.preventDefault();   // stop the page from reloading

    var searchText = document.getElementById("searchInput").value;
    var location = document.getElementById("locationInput").value;
    var date = document.getElementById("dateInput").value;

    var url = appPath("Users/events.html") + "?search=" + encodeURIComponent(searchText);
    url += "&location=" + encodeURIComponent(location);
    url += "&date=" + encodeURIComponent(date);

    window.location.href = url;
}


// ----- Start the page -----
loadHomeEvents();
setupCategoryButtons();
document.getElementById("searchForm").addEventListener("submit", handleSearch);
