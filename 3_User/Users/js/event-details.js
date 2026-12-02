// event-details.js : code for the event details page (event-details.html)

// This variable will keep the event that is being shown
var currentEvent = null;


// Read the event id from the address.
// Example: event-details.html?id=3  ->  "3"
function getEventIdFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return params.get("id");
}


// Show the YouTube video: a thumbnail with a play button. On click the video is
// loaded INSIDE the page (no redirect to YouTube). Events without a video show the poster.
function showMedia(event) {
    var box = document.getElementById("mediaBox");

    if (event.trailerId) {
        var id = encodeURIComponent(event.trailerId);
        document.getElementById("mediaTitle").textContent = "Watch the Video";
        box.innerHTML = '<button type="button" class="video-play" id="playButton" aria-label="Play video" ' +
            'style="background-image:url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)"><span class="play-icon">&#9658;</span></button>';

        document.getElementById("playButton").addEventListener("click", function () {
            box.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0" title="' + event.title.replace(/"/g, "") + ' video" ' +
                'allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
        });
    } else if (event.poster) {
        document.getElementById("mediaTitle").textContent = "Event Poster";
        box.innerHTML = '<div class="poster-preview" style="' + getPosterStyle(event) + '">' + getPosterImage(event) + '</div>';
    } else {
        return;
    }
    document.getElementById("trailerBox").classList.remove("hidden");
}


// Put the event information into the page
function showEventDetails(event) {
    document.getElementById("detailsBox").classList.remove("hidden");

    var poster = document.getElementById("detailsPoster");
    poster.style.cssText = getPosterStyle(event);
    poster.innerHTML = getPosterEmoji(event) + getPosterImage(event);

    document.getElementById("detailsCategory").textContent = event.category;
    document.getElementById("detailsTitle").textContent = event.title;
    document.getElementById("detailsStatus").innerHTML = getEventStatusBadge(event);
    document.getElementById("detailsDescription").textContent = event.description;

    document.getElementById("detailsDate").textContent = formatDate(event.date);
    document.getElementById("detailsTime").textContent = event.time;
    document.getElementById("detailsEndTime").textContent = event.endTime || "Not announced";
    document.getElementById("detailsVenue").textContent = event.venue;
    document.getElementById("detailsAddress").textContent = getAddressText(event);
    document.getElementById("detailsCity").textContent = event.location;
    document.getElementById("detailsLanguage").textContent = event.language;
    document.getElementById("detailsDuration").textContent = event.duration;
    document.getElementById("detailsOrganizer").textContent = event.organizer;
    document.getElementById("detailsPrice").textContent = getPriceText(event);
    document.getElementById("detailsPriceBig").textContent = getPriceText(event);
    document.getElementById("detailsTotal").textContent = event.totalSeats;
    document.getElementById("detailsEventStatus").textContent = getEventStatus(event) === "TBA" ? "Date TBA" : getEventStatus(event);
    document.getElementById("detailsBookingStatus").textContent = getBookingStatus(event);

    if (event.artist) {
        document.getElementById("detailsArtist").textContent = event.artist;
        document.getElementById("artistRow").classList.remove("hidden");
    }
    if (event.ageLimit) {
        document.getElementById("detailsAge").textContent = event.ageLimit;
        document.getElementById("ageRow").classList.remove("hidden");
    }

    // Change the browser tab title
    document.title = event.title + " | Smart Seat";

    showMedia(event);

    // Events with TBA details (or that are over) can not be booked
    var button = document.getElementById("bookButton");
    document.getElementById("detailsSeats").textContent = event.seats + " of " + event.totalSeats;
    if (isBookable(event) === false) {
        button.textContent = getEventStatus(event) === "Completed" ? "Event Over" : "Details TBA";
        button.classList.add("disabled");
    } else if (event.seats <= 0) {
        button.textContent = "Sold Out";
        button.classList.add("disabled");
    }
}


// Show the "Event not found" box
function showNotFound() {
    document.getElementById("notFoundBox").classList.remove("hidden");
}


// Runs when the Book Now button is clicked
function handleBookNow() {
    var message = document.getElementById("bookMessage");

    // Booking is not open (details TBA or event over)
    if (isBookable(currentEvent) === false) {
        message.className = "book-message error";
        message.textContent = "Booking is not open for this event yet. Details are still to be announced.";
        return;
    }

    // No seats left
    if (currentEvent.seats <= 0) {
        message.className = "book-message error";
        message.textContent = "Sorry, this event is sold out.";
        return;
    }

    // Only logged-in users can book
    var user = getCurrentUser();

    if (user === null) {
        message.className = "book-message error";
        message.textContent = "Please login first to book tickets. Redirecting to login page...";

        setTimeout(function () {
            window.location.href = appPath("Users/login.html");
        }, 1500);
        return;
    }

    // Remember which event is being booked, then go to seat selection
    var selection = {
        eventId: currentEvent.id,
        seats: []
    };
    saveSelectedSeats(selection);

    window.location.href = getSelectionPage(currentEvent);
}


// ----- Start the page -----
var eventId = getEventIdFromUrl();
currentEvent = getEventById(eventId);

// Unpublished events are not shown to visitors
if (currentEvent === null || isPublished(currentEvent) === false) {
    showNotFound();
} else {
    showEventDetails(currentEvent);
    document.getElementById("bookButton").addEventListener("click", handleBookNow);
}
