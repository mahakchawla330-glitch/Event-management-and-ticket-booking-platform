
// Get booking status
function getBookingType(booking) {
    if (booking.bookingStatus === "Cancelled") {
        return "Cancelled";
    }

    if (booking.eventDate >= getTodayString()) {
        return "Upcoming";
    }

    if (booking.bookingStatus === "Confirmed") {
        return "Completed";
    }

    return "Expired";
}


// Get user bookings
function getUserBookings(userId) {
    var bookings = getBookings();
    var userBookings = [];

    for (var i = bookings.length - 1; i >= 0; i--) {
        if (bookings[i].userId === userId) {
            userBookings.push(bookings[i]);
        }
    }

    return userBookings;
}


// Create booking table row
function createBookingRow(booking) {
    var row = "";
    row += "<tr>";
    row += "<td>" + booking.bookingId + "</td>";
    row += "<td>" + booking.eventTitle + "</td>";
    row += "<td>" + formatDate(booking.eventDate) + "</td>";
    row += "<td>" + booking.seats.join(", ") + "</td>";
    row += "<td>&#8377;" + booking.totalAmount + "</td>";
    row += "<td>" + createBadge(booking.paymentStatus) + "</td>";
    row += "<td>" + createBadge(getBookingType(booking)) + "</td>";
    row += "</tr>";

    return row;
}


// Fill booking table
function fillTable(tableBodyId, bookingList, emptyMessage) {
    var rows = "";

    for (var i = 0; i < bookingList.length; i++) {
        rows += createBookingRow(bookingList[i]);
    }

    if (bookingList.length === 0) {
        rows = '<tr><td colspan="7" class="empty-cell">' + emptyMessage + '</td></tr>';
    }

    document.getElementById(tableBodyId).innerHTML = rows;
}


// User Dashboard
function showUserDashboard(user) {
    var allBookings = getUserBookings(user.id);
    var upcomingList = [];
    var completedCount = 0;
    var cancelledCount = 0;

    for (var i = 0; i < allBookings.length; i++) {
        var type = getBookingType(allBookings[i]);

        if (type === "Upcoming") {
            upcomingList.push(allBookings[i]);
        } else if (type === "Completed") {
            completedCount = completedCount + 1;
        } else if (type === "Cancelled") {
            cancelledCount = cancelledCount + 1;
        }
    }

    // Statistics
    document.getElementById("userTotal").textContent = allBookings.length;
    document.getElementById("userUpcoming").textContent = upcomingList.length;
    document.getElementById("userCompleted").textContent = completedCount;
    document.getElementById("userCancelled").textContent = cancelledCount;

    // Profile details
    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileEmail").textContent = user.email;

    // Booking tables
    fillTable("upcomingBody", upcomingList, "No upcoming bookings.");
    fillTable("historyBody", allBookings, "You have not made any booking yet.");
}


// Show Dashboard Based on Role
function showDashboardForRole(user) {
    document.getElementById("adminDashboard").classList.add("hidden");
    document.getElementById("eventManagement").classList.add("hidden");
    document.getElementById("adminLists").classList.add("hidden");
    document.getElementById("userDashboard").classList.add("hidden");

    if (user.role === "admin") {
        document.getElementById("adminDashboard").classList.remove("hidden");
        document.getElementById("eventManagement").classList.remove("hidden");
        document.getElementById("adminLists").classList.remove("hidden");
        showAdminDashboard(user);

    } else if (user.role === "manager") {
        window.location.href = getHomePage("manager");

    } else {
        document.getElementById("userDashboard").classList.remove("hidden");
        showUserDashboard(user);
    }
}


// Page Initialization
var currentUser = checkLogin();

if (currentUser !== null) {
    document.getElementById("welcomeText").textContent = "Welcome, " + currentUser.name + "!";
    showDashboardForRole(currentUser);
}