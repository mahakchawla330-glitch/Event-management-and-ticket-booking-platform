// events.js : code for the events page (events.html)

// All events saved in LocalStorage
var allEvents = getPublishedEvents();


// Create the HTML text of ONE event card
function createEventCard(event) {
    var bookable = isBookable(event);
    var card = "";
    card += '<div class="show-card">';
    card += '  <div class="show-poster" style="' + getPosterStyle(event) + '">';
    card += '    ' + getPosterEmoji(event) + getPosterImage(event);
    card += '    ' + getEventStatusBadge(event);
    card += '  </div>';
    card += '  <div class="show-info">';
    card += '    <h3>' + event.title + '</h3>';
    card += '    <p class="show-category">' + event.category + (event.artist ? ' | ' + event.artist : '') + '</p>';
    card += '    <p class="show-description">' + event.description + '</p>';
    card += '    <div class="show-details">';
    card += '      <p>Date: ' + getWhenText(event) + '</p>';
    card += '      <p>Venue: ' + getWhereText(event) + '</p>';
    card += '      <p>Duration: ' + event.duration + '</p>';
    card += '    </div>';
    card += '    <div class="show-price-row">';
    card += '      <span class="show-price">' + (Number(event.price) >= 1 ? 'From ' : '') + getPriceText(event) + '</span>';
    card += '      <span class="show-seats">' + (bookable ? event.seats + ' seats left' : 'Booking not open') + '</span>';
    card += '    </div>';
    card += '    <div class="show-buttons">';
    card += '      <a class="details-button" href="' + appPath("Users/event-details.html") + "?id=" + event.id + '">View Details</a>';

    if (bookable === false) {
        card += '      <span class="sold-out">' + (getEventStatus(event) === "Completed" ? 'Event Over' : 'Details TBA') + '</span>';
    } else if (event.seats > 0) {
        card += '      <a class="book-button" href="' + getSelectionPage(event) + '">Book Now</a>';
    } else {
        card += '      <span class="sold-out">Sold Out</span>';
    }

    card += '    </div>';
    card += '  </div>';
    card += '</div>';
    return card;
}


// Return only the events that match the search box, category, location and date
function getFilteredEvents() {
    var searchText = document.getElementById("searchInput").value.trim().toLowerCase();
    var category = document.getElementById("categorySelect").value;
    var locationText = document.getElementById("locationInput").value.toLowerCase();
    var fromDate = document.getElementById("dateInput").value;

    var result = [];

    for (var i = 0; i < allEvents.length; i++) {
        var event = allEvents[i];

        // 1. Search: look in title, category and description
        var textToSearch = (event.title + " " + event.category + " " + event.artist + " " + event.location + " " + event.description).toLowerCase();
        if (searchText !== "" && textToSearch.indexOf(searchText) === -1) {
            continue;
        }

        // 2. Category
        if (category !== "All" && event.category !== category) {
            continue;
        }

        // 3. City
        if (locationText !== "" && event.location.toLowerCase() !== locationText) {
            continue;
        }

        // 4. Date: show events on or after the chosen date
        //    (dates look like "2026-12-12", so normal text comparison works)
        if (fromDate !== "" && event.date !== "" && event.date < fromDate) {
            continue;
        }

        // The event passed every filter
        result.push(event);
    }

    return result;
}


// Sort the list by price
function sortEvents(eventList) {
    var sortType = document.getElementById("sortSelect").value;

    if (sortType === "low") {
        eventList.sort(function (a, b) {
            return (a.price || 1e9) - (b.price || 1e9);     // small price first (price TBA last)
        });
    } else if (sortType === "high") {
        eventList.sort(function (a, b) {
            return b.price - a.price;     // big price first
        });
    }

    return eventList;
}


// Filter, sort and show the cards on the page
function showEvents() {
    var list = getFilteredEvents();
    list = sortEvents(list);

    var allCards = "";
    for (var i = 0; i < list.length; i++) {
        allCards += createEventCard(list[i]);
    }

    if (list.length === 0) {
        allCards = '<p class="no-events">No events found. Try changing your filters.</p>';
    }

    document.getElementById("eventsList").innerHTML = allCards;
    document.getElementById("resultCount").textContent = "Showing " + list.length + " of " + allEvents.length + " events";
}


// Fill the Category and City lists from the published events
function fillFilterLists() {
    var categories = getCategories(allEvents);
    var cities = [];
    for (var i = 0; i < allEvents.length; i++) {
        if (allEvents[i].location !== "TBA" && cities.indexOf(allEvents[i].location) === -1) {
            cities.push(allEvents[i].location);
        }
    }
    categories.sort();
    cities.sort();

    var categoryHtml = '<option value="All">All</option>';
    for (var j = 0; j < categories.length; j++) {
        categoryHtml += '<option value="' + categories[j] + '">' + categories[j] + '</option>';
    }
    var cityHtml = '<option value="">All cities</option>';
    for (var k = 0; k < cities.length; k++) {
        cityHtml += '<option value="' + cities[k] + '">' + cities[k] + '</option>';
    }
    document.getElementById("categorySelect").innerHTML = categoryHtml;
    document.getElementById("locationInput").innerHTML = cityHtml;
}


// Reset every filter to its starting value
function clearFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("categorySelect").value = "All";
    document.getElementById("locationInput").value = "";
    document.getElementById("dateInput").value = "";
    document.getElementById("sortSelect").value = "none";
    showEvents();
}


// If the user came from the home page search, fill the boxes from the address
// Example address: events.html?search=rock&location=delhi&date=
function readSearchFromUrl() {
    var params = new URLSearchParams(window.location.search);

    var search = params.get("search");
    var location = params.get("location");
    var date = params.get("date");

    if (search !== null) {
        document.getElementById("searchInput").value = search;
    }
    // A city from the home page search: pick the matching city, or use it as search text
    if (location !== null && location.trim() !== "") {
        var cityBox = document.getElementById("locationInput");
        var wanted = location.trim().toLowerCase();
        for (var i = 0; i < cityBox.options.length; i++) {
            if (cityBox.options[i].value !== "" && cityBox.options[i].value.toLowerCase().indexOf(wanted) !== -1) {
                cityBox.value = cityBox.options[i].value;
            }
        }
        if (cityBox.value === "" && document.getElementById("searchInput").value === "") {
            document.getElementById("searchInput").value = location.trim();
        }
    }
    if (date !== null) {
        document.getElementById("dateInput").value = date;
    }
}


// Run showEvents() again whenever the user types or changes a filter
function setupFilters() {
    document.getElementById("searchInput").addEventListener("input", showEvents);
    document.getElementById("locationInput").addEventListener("change", showEvents);
    document.getElementById("categorySelect").addEventListener("change", showEvents);
    document.getElementById("dateInput").addEventListener("change", showEvents);
    document.getElementById("sortSelect").addEventListener("change", showEvents);
    document.getElementById("clearButton").addEventListener("click", clearFilters);
}


// ----- Start the page -----
fillFilterLists();
readSearchFromUrl();
setupFilters();
showEvents();
