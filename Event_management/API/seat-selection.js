// seat-selection.js : code for the seat selection page (seat-selection.html)

var totalRows = 8;          // rows A to H
var seatsPerRow = 10;       // seats 1 to 10 in every row
var maxSeats = 8;           // a user can select at most 8 seats
var rowLetters = "ABCDEFGH";

var currentEvent = null;    // the event being booked
var selectedSeats = [];     // seat numbers chosen by the user, like ["A1", "A2"]


// Read the event id from the address. Example: seat-selection.html?id=3
function getEventIdFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return params.get("id");
}


// Is this seat already booked by someone else?
function isSeatBooked(seatId) {
    // indexOf gives -1 when the seat is NOT in the list
    if (currentEvent.bookedSeats.indexOf(seatId) !== -1) {
        return true;
    }
    return false;
}


// Is this seat selected by the current user?
function isSeatSelected(seatId) {
    if (selectedSeats.indexOf(seatId) !== -1) {
        return true;
    }
    return false;
}


// Show a message below the summary (empty text clears it)
function showSeatMessage(text) {
    document.getElementById("seatMessage").textContent = text;
}


// Update the summary box: seat numbers, count and total amount
function updateSummary() {
    var count = selectedSeats.length;
    var total = count * currentEvent.price;

    if (count === 0) {
        document.getElementById("selectedSeatsText").textContent = "None";
    } else {
        document.getElementById("selectedSeatsText").textContent = selectedSeats.join(", ");
    }

    document.getElementById("seatCount").textContent = count;
    document.getElementById("totalAmount").textContent = "\u20B9" + total;

    // The Continue button works only when at least one seat is selected
    var button = document.getElementById("continueButton");
    if (count === 0) {
        button.classList.add("disabled");
    } else {
        button.classList.remove("disabled");
    }
}


// Runs when a seat is clicked
function handleSeatClick(seatId, seatButton) {
    // Booked seats can never be selected
    if (isSeatBooked(seatId)) {
        return;
    }

    showSeatMessage("");

    if (isSeatSelected(seatId)) {
        // Already selected, so deselect it
        var position = selectedSeats.indexOf(seatId);
        selectedSeats.splice(position, 1);       // remove 1 item at that position
        seatButton.classList.remove("seat-selected");
    } else {
        // Not selected yet, so select it (if the limit is not reached)
        if (selectedSeats.length >= maxSeats) {
            showSeatMessage("You can select a maximum of " + maxSeats + " seats.");
            return;
        }
        selectedSeats.push(seatId);
        seatButton.classList.add("seat-selected");
    }

    updateSummary();
}


// Create ONE seat button
// (a separate function, so every button remembers its own seat number)
function createSeatButton(seatId, seatNumber) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "seat";
    button.textContent = seatNumber;
    button.setAttribute("title", "Seat " + seatId);

    // Empty space in the middle of the row
    if (seatNumber === 5) {
        button.classList.add("seat-gap");
    }

    // Seats after the number of tickets set by the manager are not for sale
    var seatPosition = rowLetters.indexOf(seatId.charAt(0)) * seatsPerRow + seatNumber;

    if (seatPosition > currentEvent.totalSeats) {
        button.classList.add("seat-booked");
        button.disabled = true;
        button.setAttribute("title", "Seat " + seatId + " (not available)");
    } else if (isSeatBooked(seatId)) {
        button.classList.add("seat-booked");
        button.disabled = true;
    } else if (isSeatSelected(seatId)) {
        button.classList.add("seat-selected");
    }

    button.addEventListener("click", function () {
        handleSeatClick(seatId, button);
    });

    return button;
}


// Build all rows and seats
function createSeatMap() {
    var seatMap = document.getElementById("seatMap");
    seatMap.innerHTML = "";

    for (var r = 0; r < totalRows; r++) {
        var rowLetter = rowLetters.charAt(r);

        var rowDiv = document.createElement("div");
        rowDiv.className = "seat-row";

        var label = document.createElement("span");
        label.className = "row-label";
        label.textContent = rowLetter;
        rowDiv.appendChild(label);

        for (var n = 1; n <= seatsPerRow; n++) {
            var seatId = rowLetter + n;          // example: "A" + 4 = "A4"
            rowDiv.appendChild(createSeatButton(seatId, n));
        }

        seatMap.appendChild(rowDiv);
    }
}


// Put the event name, date and price on the page
function showEventInfo() {
    document.getElementById("eventTitle").textContent = currentEvent.title;
    document.getElementById("eventInfo").textContent =
        formatDate(currentEvent.date) + ", " + currentEvent.time + " | " +
        currentEvent.venue + ", " + currentEvent.location;
    document.getElementById("pricePerSeat").textContent = "\u20B9" + currentEvent.price;
    document.getElementById("backLink").setAttribute("href", appPath("Users/event-details.html") + "?id=" + currentEvent.id);
}


// If the user came back from the booking page, keep the old selection
function loadOldSelection() {
    var saved = getSelectedSeats();

    if (saved === null || saved.eventId !== currentEvent.id) {
        return;
    }

    for (var i = 0; i < saved.seats.length; i++) {
        if (isSeatBooked(saved.seats[i]) === false) {
            selectedSeats.push(saved.seats[i]);
        }
    }
}


// Runs when "Continue to Booking" is clicked
function handleContinue() {
    if (selectedSeats.length === 0) {
        showSeatMessage("Please select at least one seat.");
        return;
    }

    var selection = {
        eventId: currentEvent.id,
        seats: selectedSeats
    };
    saveSelectedSeats(selection);

    window.location.href = appPath("Users/booking.html") + "?id=" + currentEvent.id;
}


// ----- Start the page -----
// Only logged-in users can select seats
var loggedInUser = checkLogin();

if (loggedInUser !== null) {
    currentEvent = getEventById(getEventIdFromUrl());

    if (currentEvent === null || isPublished(currentEvent) === false || isBookable(currentEvent) === false) {
        document.getElementById("notFoundBox").classList.remove("hidden");
    } else {
        // Old saved events may not have this list, so make sure it exists
        if (currentEvent.bookedSeats === undefined) {
            currentEvent.bookedSeats = [];
        }

        document.getElementById("seatBox").classList.remove("hidden");
        showEventInfo();
        loadOldSelection();
        createSeatMap();
        updateSummary();
        document.getElementById("continueButton").addEventListener("click", handleContinue);
    }
}
