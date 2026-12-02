function getMyEvents(user) {
    var events = getEvents();
    var myEvents = [];

    for (var i = 0; i < events.length; i++) {
        if (events[i].createdBy === user.email) {
            myEvents.push(events[i]);
        }
    }
    return myEvents;
}

function getMyBookings(myEvents) {
    var bookings = getBookings();
    var myBookings = [];

    for (var i = bookings.length - 1; i >= 0; i--) {
        for (var j = 0; j < myEvents.length; j++) {
            if (bookings[i].eventId === myEvents[j].id) {
                myBookings.push(bookings[i]);
            }
        }
    }
    return myBookings;
}

function countUpcoming(myEvents) {
    var count = 0;
    for (var i = 0; i < myEvents.length; i++) {
        if (getEventStatus(myEvents[i]) !== "Completed") {
            count = count + 1;
        }
    }
    return count;
}

function createBar(label, valueText, percent) {
    return '<div class="bar-row">' +
        '<span class="bar-label">' + label + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + percent + '%"></div></div>' +
        '<span class="bar-value">' + valueText + '</span>' +
        '</div>';
}

function showSeatsChart(myEvents) {
    var html = "";

    for (var i = 0; i < myEvents.length; i++) {
        var booked = myEvents[i].bookedSeats.length;
        var percent = Math.round(booked / myEvents[i].totalSeats * 100);
        html += createBar(myEvents[i].title, booked + "/" + myEvents[i].totalSeats, percent);
    }
    if (html === "") {
        html = '<p class="empty-text">No events yet.</p>';
    }
    document.getElementById("seatsChart").innerHTML = html;
}

function showStatusChart(myBookings) {
    var statuses = ["Confirmed", "Pending", "Cancelled"];
    var html = "";

    for (var i = 0; i < statuses.length; i++) {
        var count = 0;
        for (var j = 0; j < myBookings.length; j++) {
            if (myBookings[j].bookingStatus === statuses[i]) {
                count = count + 1;
            }
        }
        var percent = myBookings.length === 0 ? 0 : Math.round(count / myBookings.length * 100);
        html += createBar(statuses[i], count, percent);
    }
    document.getElementById("statusChart").innerHTML = html;
}

function showActivities(myBookings) {
    var html = "";

    for (var i = 0; i < myBookings.length && i < 5; i++) {
        var b = myBookings[i];
        html += "<li><strong>" + b.userName + "</strong> booked " + b.seats.length +
            " seat(s) for <strong>" + b.eventTitle + "</strong> " + createBadge(b.bookingStatus) + "</li>";
    }
    if (html === "") {
        html = '<li>No booking activity yet.</li>';
    }
    document.getElementById("activityList").innerHTML = html;
}

function showRevenueChart(myEvents, myBookings) {
    var revenues = [];
    var highest = 0;

    for (var i = 0; i < myEvents.length; i++) {
        var eventBookings = [];
        for (var j = 0; j < myBookings.length; j++) {
            if (myBookings[j].eventId === myEvents[i].id) {
                eventBookings.push(myBookings[j]);
            }
        }
        revenues.push(calculateRevenue(eventBookings));
        highest = Math.max(highest, revenues[i]);
    }

    var html = "";
    for (var k = 0; k < myEvents.length; k++) {
        var percent = highest === 0 ? 0 : Math.round(revenues[k] / highest * 100);
        html += createBar(myEvents[k].title, "&#8377;" + revenues[k], percent);
    }
    if (html === "") {
        html = '<p class="empty-text">No events yet.</p>';
    }
    document.getElementById("revenueChart").innerHTML = html;
}

function countUsedTickets(eventId) {
    var tickets = getTickets();
    var count = 0;

    for (var i = 0; i < tickets.length; i++) {
        if (tickets[i].eventId === eventId && tickets[i].status === "USED") {
            count = count + 1;
        }
    }
    return count;
}

function countTicketsSold(bookings) {
    var count = 0;

    for (var i = 0; i < bookings.length; i++) {
        if (bookings[i].paymentStatus === "Paid") {
            count = count + bookings[i].seats.length;
        }
    }
    return count;
}

function showCheckinChart(myEvents, myBookings) {
    var html = "";

    for (var i = 0; i < myEvents.length; i++) {
        var eventBookings = [];
        for (var j = 0; j < myBookings.length; j++) {
            if (myBookings[j].eventId === myEvents[i].id) {
                eventBookings.push(myBookings[j]);
            }
        }
        var sold = countTicketsSold(eventBookings);
        var used = countUsedTickets(myEvents[i].id);
        html += createBar(myEvents[i].title, used + "/" + sold, sold === 0 ? 0 : Math.round(used / sold * 100));
    }
    if (html === "") {
        html = '<p class="empty-text">No events yet.</p>';
    }
    document.getElementById("checkinChart").innerHTML = html;
}

function showMoneyStats(myEvents, myBookings) {
    var paid = 0;
    var checkedIn = 0;

    for (var i = 0; i < myBookings.length; i++) {
        if (myBookings[i].paymentStatus === "Paid") {
            paid = paid + 1;
        }
    }
    for (var j = 0; j < myEvents.length; j++) {
        checkedIn = checkedIn + countUsedTickets(myEvents[j].id);
    }

    document.getElementById("statRevenue").innerHTML = "&#8377;" + calculateRevenue(myBookings);
    document.getElementById("statPaid").textContent = paid;
    document.getElementById("statTicketsSold").textContent = countTicketsSold(myBookings);
    document.getElementById("statCheckedIn").textContent = checkedIn;
    showRevenueChart(myEvents, myBookings);
    showCheckinChart(myEvents, myBookings);
}

function showOverview(user) {
    var myEvents = getMyEvents(user);
    var myBookings = getMyBookings(myEvents);
    var upcoming = countUpcoming(myEvents);

    document.getElementById("statEvents").textContent = myEvents.length;
    document.getElementById("statBookings").textContent = myBookings.length;
    document.getElementById("statUpcoming").textContent = upcoming;
    document.getElementById("statCompleted").textContent = myEvents.length - upcoming;

    showSeatsChart(myEvents);
    showStatusChart(myBookings);
    showActivities(myBookings);
    showMoneyStats(myEvents, myBookings);
    showBookingsTable();
}

function fillEventFilter(myEvents) {
    var select = document.getElementById("bookingEventFilter");
    var chosen = select.value;
    var html = '<option value="">All events</option>';

    for (var i = 0; i < myEvents.length; i++) {
        html += '<option value="' + myEvents[i].id + '">' + myEvents[i].title + '</option>';
    }
    select.innerHTML = html;
    select.value = chosen;
}

function matchesBookingFilters(b) {
    var text = document.getElementById("bookingSearch").value.trim().toLowerCase();
    var eventId = document.getElementById("bookingEventFilter").value;
    var payment = document.getElementById("bookingPaymentFilter").value;
    var status = document.getElementById("bookingStatusFilter").value;

    var words = (b.bookingId + " " + b.userName + " " + b.userEmail + " " + b.eventTitle).toLowerCase();

    if (text !== "" && words.indexOf(text) === -1) {
        return false;
    }
    if (eventId !== "" && b.eventId !== Number(eventId)) {
        return false;
    }
    if (payment !== "" && b.paymentStatus !== payment) {
        return false;
    }
    if (status !== "" && b.bookingStatus !== status) {
        return false;
    }
    return true;
}

function showBookingsTable() {
    var myEvents = getMyEvents(managerUser);
    var myBookings = getMyBookings(myEvents);
    var rows = "";
    var count = 0;

    fillEventFilter(myEvents);

    for (var i = 0; i < myBookings.length; i++) {
        var b = myBookings[i];
        if (matchesBookingFilters(b) === false) {
            continue;
        }
        count = count + 1;
        rows += "<tr>";
        rows += "<td>" + b.bookingId + "</td>";
        rows += "<td>" + b.userName + "<br><small>" + b.userEmail + "</small></td>";
        rows += "<td>" + b.eventTitle + "</td>";
        rows += '<td class="nowrap">' + formatDate(b.eventDate) + "</td>";
        rows += "<td>" + b.seats.length + "</td>";
        rows += "<td>&#8377;" + b.totalAmount + "</td>";
        rows += "<td>" + createBadge(b.paymentStatus) + "</td>";
        rows += "<td>" + createBadge(b.bookingStatus) + "</td>";
        rows += '<td><button type="button" class="edit-btn" data-id="' + b.bookingId + '">View</button></td>';
        rows += "</tr>";
    }

    if (rows === "") {
        rows = '<tr><td colspan="9" class="empty-cell">No bookings found.</td></tr>';
    }
    document.getElementById("bookingsBody").innerHTML = rows;
    document.getElementById("bookingCount").textContent = "(" + count + ")";
}

function detailLine(label, value) {
    return "<p>" + label + ": <strong>" + value + "</strong></p>";
}

function getTicketIdsText(bookingId) {
    var tickets = getTicketsOfBooking(bookingId);
    var ids = [];

    for (var i = 0; i < tickets.length; i++) {
        ids.push(tickets[i].ticketId + " (" + tickets[i].status + ")");
    }
    return ids.length === 0 ? "Not created yet" : ids.join(", ");
}

function showBookingDetails(bookingId) {
    var myBookings = getMyBookings(getMyEvents(managerUser));
    var b = null;

    for (var i = 0; i < myBookings.length; i++) {
        if (myBookings[i].bookingId === bookingId) {
            b = myBookings[i];
        }
    }
    if (b === null) {
        return;
    }

    var html = "";
    html += detailLine("Booking ID", b.bookingId);
    html += detailLine("Booked on", formatDate(b.bookedOn.slice(0, 10)));
    html += detailLine("Customer name", b.userName);
    html += detailLine("Customer email", b.userEmail);
    html += detailLine("Event", b.eventTitle);
    html += detailLine("Event date", formatDate(b.eventDate) + ", " + b.eventTime);
    html += detailLine("Venue", b.venue);
    html += detailLine("Number of tickets", b.seats.length);
    html += detailLine("Seats", b.seats.join(", "));
    html += detailLine("Price per ticket", "&#8377;" + b.pricePerSeat);
    html += detailLine("Total amount", "&#8377;" + b.totalAmount);
    html += detailLine("Payment status", createBadge(b.paymentStatus));
    html += detailLine("Booking status", createBadge(b.bookingStatus));
    if (b.paidOn) {
        html += detailLine("Paid on", formatDate(b.paidOn.slice(0, 10)));
    }

    document.getElementById("bookingDetailsGrid").innerHTML = html;
    document.getElementById("bookingDetails").classList.remove("hidden");
}

function setupBookingManagement() {
    var filters = ["bookingSearch", "bookingEventFilter", "bookingPaymentFilter", "bookingStatusFilter"];

    for (var i = 0; i < filters.length; i++) {
        document.getElementById(filters[i]).addEventListener("input", showBookingsTable);
    }

    document.getElementById("bookingsBody").addEventListener("click", function (event) {
        if (event.target.classList.contains("edit-btn")) {
            showBookingDetails(event.target.getAttribute("data-id"));
        }
    });

    document.getElementById("bookingDetailsClose").addEventListener("click", function () {
        document.getElementById("bookingDetails").classList.add("hidden");
    });
}

function showVerifyResult(isValid, title, lines, extraBtn) {
    var box = document.getElementById("verifyResult");
    var html = "<h3>" + title + "</h3>";

    for (var i = 0; i < lines.length; i++) {
        html += "<p>" + lines[i] + "</p>";
    }
    if (extraBtn) {
        html += extraBtn;
    }
    box.innerHTML = html;
    box.className = "verify-result " + (isValid ? "valid" : "invalid");
    box.classList.remove("hidden");
}

function verifyBookingId(rawId) {
    var bookingId = rawId.trim().toUpperCase();

    if (bookingId === "") {
        showVerifyResult(false, "No Booking ID entered", ["Please type a Booking ID and click Verify."]);
        return;
    }

    var booking = getBookingById(bookingId);

    if (booking === null) {
        showVerifyResult(false, "&#10060; Booking Not Found", [
            "No booking exists with ID: <strong>" + bookingId + "</strong>",
            "Please check the Booking ID and try again."
        ]);
        return;
    }

    var myEvents = getMyEvents(managerUser);
    var isMyEvent = false;
    for (var i = 0; i < myEvents.length; i++) {
        if (myEvents[i].id === booking.eventId) {
            isMyEvent = true;
            break;
        }
    }

    if (!isMyEvent) {
        showVerifyResult(false, "&#10060; Not Your Event", [
            "This booking does not belong to any of your events."
        ]);
        return;
    }

    var event = getEventById(booking.eventId);
    var details = [
        "Event: <strong>" + booking.eventTitle + "</strong>",
        "Date: <strong>" + formatDate(booking.eventDate) + ", " + booking.eventTime + "</strong>",
        "Venue: <strong>" + (booking.venue || "TBA") + "</strong>",
        "Customer: <strong>" + booking.userName + "</strong> (" + booking.userEmail + ")",
        "Seats: <strong>" + booking.seats.join(", ") + "</strong>",
        "Amount: <strong>&#8377;" + booking.totalAmount + "</strong>",
        "Payment: " + createBadge(booking.paymentStatus),
        "Booking status: " + createBadge(booking.bookingStatus)
    ];

    if (booking.checkedIn === true) {
        details.push("Checked in on: <strong>" + new Date(booking.checkedInOn).toLocaleString() + "</strong>");
        showVerifyResult(false, "&#9888; Already Checked In", details);
        return;
    }

    if (booking.bookingStatus === "Cancelled") {
        showVerifyResult(false, "&#10060; Cancelled Booking", details);
        return;
    }

    if (booking.paymentStatus !== "Paid") {
        var cashBtn = '<button type="button" id="collectCashBtn" class="gold-btn" style="margin-top:14px;">&#128176; Collect Cash &amp; Check In</button>';
        details.push("<strong style='color:#ffe29a;'>&#9888; Payment is pending. Collect cash before allowing entry.</strong>");
        showVerifyResult(false, "&#9888; Payment Pending", details, cashBtn);

        document.getElementById("collectCashBtn").addEventListener("click", function () {
            collectCashAndCheckIn(bookingId);
        });
        return;
    }

    var checkInBtn = '<button type="button" id="confirmCheckinBtn" class="gold-btn" style="margin-top:14px;">&#10003; Confirm Entry &amp; Check In</button>';
    showVerifyResult(true, "&#10003; Valid Booking", details, checkInBtn);

    document.getElementById("confirmCheckinBtn").addEventListener("click", function () {
        markCheckedIn(bookingId);
    });
}

function collectCashAndCheckIn(bookingId) {
    var booking = getBookingById(bookingId);
    if (booking === null) { return; }

    booking.paymentStatus = "Paid";
    booking.bookingStatus = "Confirmed";
    booking.paidOn = new Date().toISOString();
    booking.paymentMode = "Cash";
    createTicketsForBooking(booking);
    updateBooking(booking);

    markCheckedIn(bookingId);
    addNotification(managerUser.email, "Cash collected from " + booking.userName + " for booking " + booking.bookingId + " (" + booking.eventTitle + ").");
    showOverview(managerUser);
}

function markCheckedIn(bookingId) {
    var booking = getBookingById(bookingId);
    if (booking === null) { return; }

    if (booking.checkedIn === true) {
        alert("This booking is already checked in.");
        return;
    }

    var tickets = getTicketsOfBooking(bookingId);
    for (var i = 0; i < tickets.length; i++) {
        if (tickets[i].status === "VALID") {
            tickets[i].status = "USED";
            tickets[i].usedOn = new Date().toISOString();
            tickets[i].usedBy = managerUser.email;
            updateTicket(tickets[i]);
        }
    }

    booking.checkedIn = true;
    booking.checkedInOn = new Date().toISOString();
    updateBooking(booking);

    var details = [
        "Event: <strong>" + booking.eventTitle + "</strong>",
        "Customer: <strong>" + booking.userName + "</strong>",
        "Seats: <strong>" + booking.seats.join(", ") + "</strong>",
        "Checked in at: <strong>" + new Date().toLocaleString() + "</strong>"
    ];
    showVerifyResult(true, "&#9989; Entry Allowed – Checked In!", details);

    addNotification(managerUser.email, booking.userName + " checked in for " + booking.eventTitle + " (Booking: " + booking.bookingId + ").");
    showOverview(managerUser);
}

function setupVerification() {
    var input = document.getElementById("bookingIdInput");
    var btn = document.getElementById("bookingVerifyBtn");

    btn.addEventListener("click", function () {
        verifyBookingId(input.value);
    });

    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            verifyBookingId(input.value);
        }
    });
}

function openSection(button) {
    var links = document.querySelectorAll(".side-link");
    for (var i = 0; i < links.length; i++) {
        links[i].classList.remove("active");
    }
    button.classList.add("active");

    var sections = document.querySelectorAll(".tab-section");
    for (var j = 0; j < sections.length; j++) {
        sections[j].classList.add("hidden");
    }

    document.getElementById(button.getAttribute("data-section") + "Section").classList.remove("hidden");
}

function setupSidebar() {
    var links = document.querySelectorAll(".side-link[data-section]");
    for (var i = 0; i < links.length; i++) {
        links[i].addEventListener("click", function () {
            openSection(this);
        });
    }
    document.getElementById("sideLogout").addEventListener("click", logoutUser);
}

var managerUser = requireRole(["manager"]);

if (managerUser !== null) {
    document.getElementById("welcomeText").textContent = "Welcome, " + managerUser.name + "!";
    showOverview(managerUser);
    setupEventManagement(managerUser);
    setupBookingManagement();
    setupVerification();
    setupSidebar();
}