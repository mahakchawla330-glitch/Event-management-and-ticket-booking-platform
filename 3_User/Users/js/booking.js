javascript
var maxSeats = 8;
var currentUser = null;
var currentEvent = null;
var selectedSeats = [];

function loadBookingData() {
    var selection = getSelectedSeats();

    if (selection === null || selection.seats.length === 0) {
        return false;
    }

    currentEvent = getEventById(selection.eventId);

    if (currentEvent === null || isPublished(currentEvent) === false || isBookable(currentEvent) === false) {
        return false;
    }

    if (currentEvent.bookedSeats === undefined) {
        currentEvent.bookedSeats = [];
    }

    selectedSeats = selection.seats;
    return true;
}

function calculateTotal() {
    return selectedSeats.length * currentEvent.price;
}

function showReview() {
    document.getElementById("bkEvent").textContent = currentEvent.title;
    document.getElementById("bkDate").textContent = formatDate(currentEvent.date) + ", " + currentEvent.time;
    document.getElementById("bkVenue").textContent = currentEvent.venue + ", " + currentEvent.location;
    document.getElementById("bkSeatCount").textContent = selectedSeats.length;
    document.getElementById("bkPrice").textContent = "\u20B9" + currentEvent.price;
    document.getElementById("bkTotal").textContent = "\u20B9" + calculateTotal();

    document.getElementById("changeSeatsLink").setAttribute("href", appPath("Users/seat-selection.html") + "?id=" + currentEvent.id);

    var seatBox = document.getElementById("bkSeats");
    seatBox.innerHTML = "";

    for (var i = 0; i < selectedSeats.length; i++) {
        var chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = selectedSeats[i];
        seatBox.appendChild(chip);
    }
}

function areSeatsStillFree() {
    for (var i = 0; i < selectedSeats.length; i++) {
        if (currentEvent.bookedSeats.indexOf(selectedSeats[i]) !== -1) {
            return false;
        }
    }

    return true;
}

function generateBookingId() {
    return "SS" + Date.now();
}

function createBooking() {
    var booking = {
        bookingId: generateBookingId(),
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        eventId: currentEvent.id,
        eventTitle: currentEvent.title,
        eventDate: currentEvent.date,
        eventTime: currentEvent.time,
        venue: currentEvent.venue,
        seats: selectedSeats,
        pricePerSeat: currentEvent.price,
        totalAmount: calculateTotal(),
        paymentStatus: "Pending",
        bookingStatus: "Pending",
        bookedOn: new Date().toISOString()
    };

    var bookings = getBookings();
    bookings.push(booking);
    saveBookings(bookings);

    currentEvent.bookedSeats = currentEvent.bookedSeats.concat(selectedSeats);
    currentEvent.seats = currentEvent.totalSeats - currentEvent.bookedSeats.length;

    updateEvent(currentEvent);

    notifyEventOwner(
        booking.eventId,
        booking.userName + " booked " + booking.seats.length + " seat(s) for " + booking.eventTitle + " (" + booking.bookingId + ")."
    );

    clearSelectedSeats();

    return booking;
}

function showConfirmation(booking) {
    document.getElementById("reviewBox").classList.add("hidden");
    document.getElementById("confirmBox").classList.remove("hidden");

    document.getElementById("cfBookingId").textContent = booking.bookingId;
    document.getElementById("cfEvent").textContent = booking.eventTitle;
    document.getElementById("cfSeats").textContent = booking.seats.join(", ");
    document.getElementById("cfTotal").textContent = "\u20B9" + booking.totalAmount;
    document.getElementById("cfPayment").textContent = booking.paymentStatus;
    document.getElementById("cfStatus").textContent = booking.bookingStatus;

    document.getElementById("payNowLink").setAttribute("href", appPath("Users/payment.html") + "?id=" + booking.bookingId);
}

function handleConfirm() {
    var message = document.getElementById("bkMessage");
    message.textContent = "";

    if (selectedSeats.length > maxSeats) {
        message.textContent = "You can book a maximum of " + maxSeats + " seats at a time.";
        return;
    }

    if (areSeatsStillFree() === false) {
        message.textContent = "Some of these seats were just booked. Please change your seats.";
        return;
    }

    var booking = createBooking();
    showConfirmation(booking);
}

currentUser = checkLogin();

if (currentUser !== null) {
    if (loadBookingData() === true) {
        document.getElementById("reviewBox").classList.remove("hidden");
        showReview();

        document.getElementById("confirmButton").addEventListener("click", handleConfirm);
    } else {
        document.getElementById("emptyBox").classList.remove("hidden");
    }
}