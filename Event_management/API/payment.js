// payment.js : code for the payment page (payment.html)

var currentUser = null;
var bookingId = null;


// Read the booking id from the address. Example: payment.html?id=SS1767890123456
function getBookingIdFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return params.get("id");
}


// Show a message when the booking cannot be paid
function showError(text) {
    document.getElementById("paymentBox").classList.add("hidden");
    document.getElementById("errorBox").classList.remove("hidden");
    document.getElementById("errorText").textContent = text;
}


// Show a status as a small colored label
function showStatus(elementId, statusText) {
    var element = document.getElementById(elementId);
    element.textContent = statusText;
    element.className = "status-badge status-" + statusText.toLowerCase();
}


// Put the booking information on the page
function showBookingDetails(booking) {
    document.getElementById("paymentBox").classList.remove("hidden");

    document.getElementById("payBookingId").textContent = booking.bookingId;
    document.getElementById("payEvent").textContent = booking.eventTitle;
    document.getElementById("payPrice").textContent = "\u20B9" + booking.pricePerSeat;
    document.getElementById("payTotal").textContent = "\u20B9" + booking.totalAmount;

    // One small gold chip for every seat
    var seatBox = document.getElementById("paySeats");
    seatBox.innerHTML = "";

    for (var i = 0; i < booking.seats.length; i++) {
        var chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = booking.seats[i];
        seatBox.appendChild(chip);
    }

    showStatus("payPaymentStatus", booking.paymentStatus);
    showStatus("payBookingStatus", booking.bookingStatus);
}


// After a successful payment, hide the payment button and show the next links
function showPaidState() {
    document.getElementById("demoOptions").classList.add("hidden");
    document.getElementById("payButton").classList.add("hidden");
    document.getElementById("afterPayLinks").classList.remove("hidden");
}


// Runs when "Confirm Booking" is clicked
function handlePayment() {
    // Read the latest booking again from LocalStorage
    var booking = getBookingById(bookingId);
    var message = document.getElementById("payMessage");

    if (booking === null || booking.bookingStatus === "Cancelled" || booking.paymentStatus === "Paid" || booking.bookingStatus === "Confirmed") {
        return;
    }

    var isCash = document.getElementById("methodCash").checked;

    booking.bookingStatus = "Confirmed";
    booking.paymentMode = isCash ? "Cash" : "Online";

    if (isCash) {
        // Cash is collected at the venue, so payment stays Pending until then
        booking.paymentStatus = "Pending";
        message.textContent = "Booking confirmed! Please pay \u20B9" + booking.totalAmount + " in cash at the venue.";
    } else {
        booking.paymentStatus = "Paid";
        booking.paidOn = new Date().toISOString();
        notifyEventOwner(booking.eventId, "Payment received: \u20B9" + booking.totalAmount + " for booking " + booking.bookingId + " (" + booking.eventTitle + ").");
        message.textContent = "Payment successful! Your booking is confirmed.";
    }

    createTicketsForBooking(booking);       // one ticket for every seat
    message.className = "payment-message success";
    showPaidState();

    // Save the new status and show it on the page
    updateBooking(booking);
    showBookingDetails(booking);
}


// ----- Start the page -----
currentUser = checkLogin();

if (currentUser !== null) {
    bookingId = getBookingIdFromUrl();
    var booking = getBookingById(bookingId);

    if (booking === null) {
        showError("We could not find this booking.");
    } else if (booking.userId !== currentUser.id) {
        showError("This booking belongs to another user.");
    } else if (booking.bookingStatus === "Cancelled") {
        showError("This booking is cancelled, so payment is not possible.");
    } else {
        showBookingDetails(booking);
        document.getElementById("payButton").addEventListener("click", handlePayment);

        if (booking.paymentStatus === "Paid" || booking.bookingStatus === "Confirmed") {
            showPaidState();
            document.getElementById("payMessage").className = "payment-message success";
            document.getElementById("payMessage").textContent = booking.paymentStatus === "Paid"
                ? "Payment is already completed for this booking."
                : "Booking is confirmed. Please pay in cash at the venue.";
        }
    }
}
