// my-bookings.js : code for the My Bookings page (my-bookings.html)

var currentUser = null;


// A booking can be cancelled if it is not already cancelled
// and the event date has not passed
function canCancel(booking) {
    if (booking.bookingStatus === "Cancelled") {
        return false;
    }
    if (booking.eventDate < getTodayString()) {
        return false;
    }
    return true;
}


// The "Pay Now" button is shown while the booking is waiting for payment
function canPay(booking) {
    if (booking.bookingStatus === "Pending" && booking.paymentStatus !== "Paid") {
        return true;
    }
    return false;
}


// A small colored label. "Paid" becomes class "status-paid"
function createStatusBadge(statusText) {
    return '<span class="status-badge status-' + statusText.toLowerCase() + '">' + statusText + '</span>';
}


// Create the HTML text of ONE booking card
function createBookingCard(booking) {
    var card = "";
    card += '<div class="booking-card">';
    card += '  <div class="booking-top">';
    card += '    <h3>' + booking.eventTitle + '</h3>';
    card += '    <span class="booking-id">Booking ID: <strong>' + booking.bookingId + '</strong></span>';
    card += '  </div>';
    card += '  <div class="booking-details">';
    card += '    <p>Event date: <strong>' + formatDate(booking.eventDate) + ', ' + booking.eventTime + '</strong></p>';
    card += '    <p>Venue: <strong>' + (booking.venue || "TBA") + '</strong></p>';
    card += '    <p>Seats: <strong>' + booking.seats.join(", ") + '</strong></p>';
    card += '    <p>Total amount: <strong>&#8377;' + booking.totalAmount + '</strong></p>';
    card += '    <p>Booked on: <strong>' + formatDate(booking.bookedOn.slice(0, 10)) + '</strong></p>';
    card += '    <p>Payment status: ' + createStatusBadge(booking.paymentStatus) + '</p>';
    card += '    <p>Booking status: ' + createStatusBadge(booking.bookingStatus) + '</p>';
    card += '  </div>';

    // Buttons
    card += '  <div class="booking-actions">';
    if (canPay(booking)) {
        card += '    <a class="pay-button" href="' + appPath("Users/payment.html") + "?id=" + booking.bookingId + '">Pay Now</a>';
    }
    if (booking.bookingStatus === "Confirmed") {
        card += '    <button type="button" class="ticket-button" data-id="' + booking.bookingId + '">View Ticket</button>';
    }
    // Copy Booking ID button (always shown)
    card += '    <button type="button" class="copy-id-button" data-id="' + booking.bookingId + '" title="Copy Booking ID">&#128203; Copy Booking ID</button>';
    if (canCancel(booking)) {
        card += '    <button type="button" class="cancel-button" data-id="' + booking.bookingId + '">Cancel Booking</button>';
    }
    card += '  </div>';
    card += '  <div class="ticket-list hidden" id="tickets-' + booking.bookingId + '"></div>';
    card += '</div>';
    return card;
}


// Show all bookings of the logged-in user (newest first)
function showMyBookings() {
    var bookings = getBookings();
    var allCards = "";
    var count = 0;

    // Loop from the last booking to the first, so the newest booking comes first
    for (var i = bookings.length - 1; i >= 0; i--) {
        if (bookings[i].userId === currentUser.id) {
            allCards += createBookingCard(bookings[i]);
            count = count + 1;
        }
    }

    if (count === 0) {
        allCards = '<div class="no-bookings"><p>You have no bookings yet.</p><a class="main-button" href="' + appPath("Users/events.html") + '">Browse Shows</a></div>';
    }

    document.getElementById("bookingsList").innerHTML = allCards;
    document.getElementById("bookingsCount").textContent = "Total bookings: " + count;

    setupCancelButtons();
    setupTicketButtons();
    setupCopyButtons();
}


// ----- Digital Ticket -----

// HTML of ONE digital ticket
function createTicketCard(ticket, booking) {
    var checkinLabel = ticket.status === "USED"
        ? '<span class="status-badge status-used">&#10003; Checked In</span>'
        : '<span class="status-badge status-valid">&#10007; Not Checked In</span>';

    var card = "";
    card += '<div class="ticket-card">';
    card += '  <div class="ticket-info">';
    card += '    <h4>&#127916; ' + booking.eventTitle + '</h4>';
    card += '    <p><span>Customer</span> <strong>' + booking.userName + '</strong></p>';
    card += '    <p><span>Date &amp; Time</span> <strong>' + formatDate(booking.eventDate) + ', ' + booking.eventTime + '</strong></p>';
    card += '    <p><span>Venue</span> <strong>' + (booking.venue || "TBA") + '</strong></p>';
    card += '    <p><span>Seat</span> <strong>' + ticket.seat + '</strong></p>';
    card += '    <p><span>Ticket Category</span> <strong>' + (booking.category || "General") + '</strong></p>';
    card += '    <p><span>Amount</span> <strong>&#8377;' + booking.pricePerSeat + ' per seat</strong></p>';
    card += '    <p><span>Payment</span> ' + createStatusBadge(booking.paymentStatus) + '</p>';
    card += '    <p><span>Booking ID</span> <strong class="booking-id-text">' + booking.bookingId + '</strong></p>';
    card += '    <p><span>Check-in Status</span> ' + checkinLabel + '</p>';
    card += '  </div>';
    card += '</div>';
    return card;
}


// Show or hide the digital tickets of one booking
function toggleTickets(bookingId) {
    var box = document.getElementById("tickets-" + bookingId);
    var booking = getBookingById(bookingId);

    if (box.classList.contains("hidden") === false) {
        box.classList.add("hidden");
        return;
    }

    // Old paid bookings (made before tickets were added) get their tickets now
    createTicketsForBooking(booking);

    var tickets = getTicketsOfBooking(bookingId);
    var html = "";

    for (var i = 0; i < tickets.length; i++) {
        html += createTicketCard(tickets[i], booking);
    }
    box.innerHTML = html;
    box.classList.remove("hidden");
}


function setupTicketButtons() {
    var buttons = document.querySelectorAll(".ticket-button");

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", function () {
            toggleTickets(this.getAttribute("data-id"));
        });
    }
}


// Copy Booking ID to clipboard
function setupCopyButtons() {
    var buttons = document.querySelectorAll(".copy-id-button");

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", function () {
            var bookingId = this.getAttribute("data-id");
            var btn = this;

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(bookingId).then(function () {
                    btn.textContent = "&#10003; Copied!";
                    setTimeout(function () {
                        btn.innerHTML = "&#128203; Copy Booking ID";
                    }, 2000);
                });
            } else {
                // Fallback for older browsers
                var temp = document.createElement("textarea");
                temp.value = bookingId;
                document.body.appendChild(temp);
                temp.select();
                document.execCommand("copy");
                document.body.removeChild(temp);
                btn.textContent = "Copied!";
                setTimeout(function () {
                    btn.innerHTML = "&#128203; Copy Booking ID";
                }, 2000);
            }
        });
    }
}


// Add a click listener to every Cancel button
function setupCancelButtons() {
    var buttons = document.querySelectorAll(".cancel-button");

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", function () {
            cancelBooking(this.getAttribute("data-id"));
        });
    }
}


// Cancel a booking and make its seats free again
function cancelBooking(bookingId) {
    var booking = getBookingById(bookingId);

    if (booking === null || canCancel(booking) === false) {
        return;
    }

    // Ask the user to confirm
    var sure = window.confirm("Are you sure you want to cancel this booking?");
    if (sure === false) {
        return;
    }

    // 1. Give the seats back to the event
    var event = getEventById(booking.eventId);

    if (event !== null) {
        for (var i = 0; i < booking.seats.length; i++) {
            var position = event.bookedSeats.indexOf(booking.seats[i]);

            if (position !== -1) {
                event.bookedSeats.splice(position, 1);
            }
        }
        event.seats = event.totalSeats - event.bookedSeats.length;
        updateEvent(event);
    }

    // 2. Update the booking
    booking.bookingStatus = "Cancelled";
    if (booking.paymentStatus === "Paid") {
        booking.paymentStatus = "Refunded";     // demo refund, no real money
    }
    updateBooking(booking);
    cancelTicketsOfBooking(bookingId);
    notifyEventOwner(booking.eventId, booking.userName + " cancelled booking " + booking.bookingId + " (" + booking.eventTitle + ").");

    showMyBookings();
}


// ----- Start the page -----
currentUser = checkLogin();

if (currentUser !== null) {
    showMyBookings();
}
