var panelUser = null;
var editingEventId = null;


// Permissions
function canManageEvent(user, event) {
    if (user.role === "admin") {
        return true;
    }
    if (user.role === "manager" && event.createdBy === user.email) {
        return true;
    }
    return false;
}

function getManageableEvents(user) {
    var events = getEvents();
    var list = [];

    for (var i = 0; i < events.length; i++) {
        if (canManageEvent(user, events[i])) {
            list.push(events[i]);
        }
    }
    return list;
}


// Statistics
function calculateRevenue(bookings) {
    if (bookings === undefined) {
        bookings = getBookings();
    }
    var total = 0;

    for (var i = 0; i < bookings.length; i++) {
        if (bookings[i].paymentStatus === "Paid") {
            total = total + bookings[i].totalAmount;
        }
    }
    return total;
}

function showAdminStats() {
    document.getElementById("adminUsers").textContent = getUsers().length;
    document.getElementById("adminEvents").textContent = getEvents().length;
    document.getElementById("adminBookings").textContent = getBookings().length;
    document.getElementById("adminRevenue").textContent = "\u20B9" + calculateRevenue();
}


// Events Table
function createEventRow(event) {
    var row = "";
    row += "<tr>";
    row += "<td>" + event.id + "</td>";
    row += "<td>" + event.title + "</td>";
    row += "<td>" + event.category + "</td>";
    row += '<td class="nowrap">' + formatDate(event.date) + "</td>";
    row += "<td>" + event.venue + ", " + event.location + "</td>";
    row += "<td>" + getPriceText(event) + "</td>";
    row += "<td>" + event.seats + " / " + event.totalSeats + "</td>";
    row += "<td>" + event.createdBy + "</td>";
    row += "<td>" + createBadge(isPublished(event) ? "Published" : "Draft") + "</td>";
    row += '<td class="nowrap">';

    if (canManageEvent(panelUser, event)) {
        row += '<button type="button" class="edit-btn" data-id="' + event.id + '">Edit</button>';
        row += '<button type="button" class="publish-btn" data-id="' + event.id + '">' + (isPublished(event) ? "Unpublish" : "Publish") + '</button>';
    }

    if (panelUser.role === "admin" && canManageEvent(panelUser, event)) {
        row += '<button type="button" class="delete-btn" data-id="' + event.id + '">Delete</button>';
    }

    row += "</td>";
    row += "</tr>";
    return row;
}

function showEventsTable() {
    var events = getManageableEvents(panelUser);
    var rows = "";

    for (var i = 0; i < events.length; i++) {
        rows += createEventRow(events[i]);
    }

    if (events.length === 0) {
        rows = '<tr><td colspan="10" class="empty-cell">No events found.</td></tr>';
    }

    document.getElementById("eventsBody").innerHTML = rows;
    setupEventTableButtons();
}

function setupEventTableButtons() {
    var editButtons = document.querySelectorAll(".edit-btn");

    for (var i = 0; i < editButtons.length; i++) {
        editButtons[i].addEventListener("click", function () {
            fillFormForEdit(Number(this.getAttribute("data-id")));
        });
    }

    var publishButtons = document.querySelectorAll(".publish-btn");

    for (var k = 0; k < publishButtons.length; k++) {
        publishButtons[k].addEventListener("click", function () {
            togglePublish(Number(this.getAttribute("data-id")));
        });
    }

    var deleteButtons = document.querySelectorAll(".delete-btn");

    for (var j = 0; j < deleteButtons.length; j++) {
        deleteButtons[j].addEventListener("click", function () {
            deleteEvent(Number(this.getAttribute("data-id")));
        });
    }
}


// Event Form
function showAvailableTickets() {
    var total = Number(document.getElementById("eventTotalSeats").value);
    var booked = 0;

    if (editingEventId !== null) {
        booked = getEventById(editingEventId).bookedSeats.length;
    }

    var available = Math.max(0, total - booked);
    document.getElementById("eventAvailableSeats").value = isNaN(total) ? "" : available;
}

function showFormMessage(text, type) {
    var message = document.getElementById("eventFormMessage");
    message.className = "form-message " + type;
    message.textContent = text;
}

function getYoutubeId(link) {
    var url;

    try {
        url = new URL(link);
    } catch (error) {
        return null;
    }

    var host = url.hostname.replace("www.", "");
    var parts = url.pathname.split("/");
    var id = null;

    if (host === "youtu.be") {
        id = parts[1];
    } else if (host === "youtube.com" || host === "m.youtube.com") {
        if (url.pathname === "/watch") {
            id = url.searchParams.get("v");
        } else if (parts[1] === "embed" || parts[1] === "shorts") {
            id = parts[2];
        }
    }

    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) {
        return id;
    }

    return null;
}

function getSeatPosition(seatId) {
    return "ABCDEFGH".indexOf(seatId.charAt(0)) * 10 + Number(seatId.slice(1));
}

function getHighestBookedPosition(event) {
    var highest = 0;

    for (var i = 0; i < event.bookedSeats.length; i++) {
        highest = Math.max(highest, getSeatPosition(event.bookedSeats[i]));
    }

    return highest;
}

function loadPoster(file, callback) {
    if (file.type.indexOf("image/") !== 0 || file.size > 5 * 1024 * 1024) {
        callback(null);
        return;
    }

    var reader = new FileReader();

    reader.onerror = function () {
        callback(null);
    };

    reader.onload = function () {
        var image = new Image();

        image.onerror = function () {
            callback(null);
        };

        image.onload = function () {
            var scale = Math.min(1, 600 / image.width);
            var canvas = document.createElement("canvas");

            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);

            canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
            callback(canvas.toDataURL("image/jpeg", 0.7));
        };

        image.src = reader.result;
    };

    reader.readAsDataURL(file);
}

function readEventForm() {
    return {
        title: document.getElementById("eventTitle").value.trim(),
        category: document.getElementById("eventCategory").value,
        description: document.getElementById("eventDescription").value.trim(),
        language: document.getElementById("eventLanguage").value.trim(),
        duration: document.getElementById("eventDuration").value.trim(),
        date: document.getElementById("eventDate").value,
        time: to12Hour(document.getElementById("eventTime").value),
        endTime: to12Hour(document.getElementById("eventEndTime").value),
        venue: document.getElementById("eventVenue").value.trim(),
        address: document.getElementById("eventAddress").value.trim(),
        location: document.getElementById("eventLocation").value.trim(),
        organizer: document.getElementById("eventOrganizer").value.trim(),
        price: document.getElementById("eventPrice").value,
        totalSeats: document.getElementById("eventTotalSeats").value,
        trailer: document.getElementById("eventTrailer").value.trim(),
        published: document.getElementById("eventPublished").checked,
        popular: document.getElementById("eventPopular").checked,
        poster: ""
    };
}

// Form Validation
function validateEventForm(values, isNewEvent) {
    var textFields = [
        { value: values.title, name: "Title" },
        { value: values.description, name: "Description" },
        { value: values.language, name: "Language" },
        { value: values.duration, name: "Duration" },
        { value: values.time, name: "Time" },
        { value: values.venue, name: "Venue" },
        { value: values.address, name: "Venue address" },
        { value: values.location, name: "City" },
        { value: values.organizer, name: "Organizer" }
    ];

    for (var i = 0; i < textFields.length; i++) {
        if (textFields[i].value === "") {
            return textFields[i].name + " is required.";
        }

        if (textFields[i].value.indexOf("<") !== -1 || textFields[i].value.indexOf(">") !== -1) {
            return textFields[i].name + " cannot contain the symbols < or >.";
        }
    }

    if (values.address.length < 5) {
        return "Please enter the complete venue address.";
    }

    if (values.title.length < 3) {
        return "Title must have at least 3 characters.";
    }

    if (values.description.length < 10) {
        return "Description must have at least 10 characters.";
    }

    if (values.date === "") {
        return "Date is required.";
    }

    if (isNewEvent === true && values.date < getTodayString()) {
        return "A new event cannot have a date in the past.";
    }

    if (values.time === "") {
        return "Start time is required.";
    }

    if (values.endTime === "") {
        return "End time is required.";
    }

    if (timeToMinutes(values.endTime) <= timeToMinutes(values.time)) {
        return "End time must be after the start time (on the same day).";
    }

    var price = Number(values.price);

    if (values.price === "" || isNaN(price) || price < 1 || price !== Math.floor(price)) {
        return "Price must be a whole number of 1 or more.";
    }

    var totalSeats = Number(values.totalSeats);

    if (values.totalSeats === "" || isNaN(totalSeats) || totalSeats < 1 || totalSeats > 80 || totalSeats !== Math.floor(totalSeats)) {
        return "Total tickets must be a whole number from 1 to 80.";
    }

    if (isNewEvent === false) {
        var highestBooked = getHighestBookedPosition(getEventById(editingEventId));

        if (totalSeats < highestBooked) {
            return "Total tickets cannot be less than " + highestBooked + " because those seats are already booked.";
        }
    }

    if (values.trailer !== "" && getYoutubeId(values.trailer) === null) {
        return "Please enter a valid YouTube link, or leave the trailer empty.";
    }

    return "";
}


// Event ID
function getNextEventId() {
    var events = getEvents();
    var highest = Number(localStorage.getItem("lastEventId")) || 0;

    for (var i = 0; i < events.length; i++) {
        if (events[i].id > highest) {
            highest = events[i].id;
        }
    }

    localStorage.setItem("lastEventId", highest + 1);
    return highest + 1;
}

function addNewEvent(values) {
    var style = categoryLook[values.category];

    var newEvent = {
        id: getNextEventId(),
        title: values.title,
        category: values.category,
        description: values.description,
        language: values.language,
        duration: values.duration,
        date: values.date,
        time: values.time,
        endTime: values.endTime,
        venue: values.venue,
        address: values.address,
        location: values.location,
        organizer: values.organizer,
        price: Number(values.price),
        rating: 4,
        seats: Number(values.totalSeats),
        totalSeats: Number(values.totalSeats),
        bookedSeats: [],
        poster: values.poster,
        trailerId: getYoutubeId(values.trailer) || "",
        published: values.published,
        emoji: style.emoji,
        color: style.color,
        popular: values.popular,
        createdBy: panelUser.email
    };

    var events = getEvents();
    events.push(newEvent);
    saveEvents(events);
    notifyEventOwner(newEvent.id, "New event added: " + newEvent.title + ".");
}

function updateExistingEvent(values) {
    var event = getEventById(editingEventId);

    if (event === null || canManageEvent(panelUser, event) === false) {
        return;
    }

    if (event.category !== values.category) {
        event.emoji = categoryLook[values.category].emoji;
        event.color = categoryLook[values.category].color;
    }

    event.title = values.title;
    event.category = values.category;
    event.description = values.description;
    event.language = values.language;
    event.duration = values.duration;
    event.date = values.date;
    event.time = values.time;
    event.endTime = values.endTime;
    event.venue = values.venue;
    event.address = values.address;
    event.location = values.location;
    event.organizer = values.organizer;
    event.price = Number(values.price);
    event.popular = values.popular;
    event.published = values.published;
    event.trailerId = getYoutubeId(values.trailer) || "";
    event.totalSeats = Number(values.totalSeats);
    event.seats = event.totalSeats - event.bookedSeats.length;

    if (values.poster !== "") {
        event.poster = values.poster;
    }

    updateEvent(event);
    notifyEventOwner(event.id, "Event updated: " + event.title + ".");
}


// Form Reset
function resetEventForm() {
    document.getElementById("eventTitle").value = "";
    document.getElementById("eventCategory").value = "Concerts";
    document.getElementById("eventDescription").value = "";
    document.getElementById("eventLanguage").value = "";
    document.getElementById("eventDuration").value = "";
    document.getElementById("eventDate").value = "";
    document.getElementById("eventTime").value = "";
    document.getElementById("eventEndTime").value = "";
    document.getElementById("eventVenue").value = "";
    document.getElementById("eventAddress").value = "";
    document.getElementById("eventLocation").value = "";
    document.getElementById("eventOrganizer").value = "";
    document.getElementById("eventPrice").value = "";
    document.getElementById("eventTotalSeats").value = 80;

    showAvailableTickets();

    document.getElementById("eventTrailer").value = "";
    document.getElementById("eventPoster").value = "";
    document.getElementById("eventPublished").checked = true;
    document.getElementById("eventPopular").checked = false;

    editingEventId = null;
    document.getElementById("eventFormTitle").textContent = "Add New Event";
    document.getElementById("eventSaveButton").textContent = "Add Event";
    document.getElementById("eventCancelEdit").classList.add("hidden");
}

function refreshAfterChange() {
    showEventsTable();

    if (panelUser.role === "admin") {
        showAdminStats();
        showAllBookingsTable();
    } else {
        showOverview(panelUser);
    }
}


// Event Form Submission
function handleEventSubmit(event) {
    event.preventDefault();

    if (panelUser === null || (panelUser.role !== "admin" && panelUser.role !== "manager")) {
        return;
    }

    var values = readEventForm();
    var isNewEvent = (editingEventId === null);

    var error = validateEventForm(values, isNewEvent);

    if (error !== "") {
        showFormMessage(error, "error");
        return;
    }

    var posterFile = document.getElementById("eventPoster").files[0];

    if (posterFile === undefined) {
        saveEventValues(values, isNewEvent);
        return;
    }

    loadPoster(posterFile, function (posterData) {
        if (posterData === null) {
            showFormMessage("The poster must be an image (JPG, PNG or WebP) smaller than 5 MB.", "error");
            return;
        }

        values.poster = posterData;
        saveEventValues(values, isNewEvent);
    });
}

function saveEventValues(values, isNewEvent) {
    if (isNewEvent === true) {
        addNewEvent(values);
        resetEventForm();
        showFormMessage("Event added successfully.", "success");
    } else {
        updateExistingEvent(values);
        resetEventForm();
        showFormMessage("Event updated successfully.", "success");
    }

    refreshAfterChange();
}


// Publish and Edit Events
function togglePublish(eventId) {
    var event = getEventById(eventId);

    if (event === null || canManageEvent(panelUser, event) === false) {
        return;
    }

    event.published = !isPublished(event);
    updateEvent(event);

    notifyEventOwner(event.id, event.title + (event.published ? " was published." : " was unpublished."));

    showFormMessage(event.published ? "Event published." : "Event unpublished. Visitors can no longer see it.", "success");
    refreshAfterChange();
}

function fillFormForEdit(eventId) {
    var event = getEventById(eventId);

    if (event === null || canManageEvent(panelUser, event) === false) {
        return;
    }

    editingEventId = event.id;

    document.getElementById("eventTitle").value = event.title;
    document.getElementById("eventCategory").value = event.category;
    document.getElementById("eventDescription").value = event.description;
    document.getElementById("eventLanguage").value = event.language === "TBA" ? "" : event.language;
    document.getElementById("eventDuration").value = event.duration === "TBA" ? "" : event.duration;
    document.getElementById("eventDate").value = event.date;
    document.getElementById("eventTime").value = to24Hour(event.time);
    document.getElementById("eventEndTime").value = to24Hour(event.endTime);
    document.getElementById("eventVenue").value = event.venue === "TBA" ? "" : event.venue;
    document.getElementById("eventAddress").value = event.address || "";
    document.getElementById("eventLocation").value = event.location === "TBA" ? "" : event.location;
    document.getElementById("eventOrganizer").value = event.organizer === "TBA" ? "" : event.organizer;
    document.getElementById("eventPrice").value = event.price > 0 ? event.price : "";
    document.getElementById("eventTotalSeats").value = event.totalSeats;

    showAvailableTickets();

    document.getElementById("eventTrailer").value = event.trailerId ? "https://www.youtube.com/watch?v=" + event.trailerId : "";
    document.getElementById("eventPoster").value = "";
    document.getElementById("eventPublished").checked = isPublished(event);
    document.getElementById("eventPopular").checked = event.popular;

    document.getElementById("eventFormTitle").textContent = "Edit Event: " + event.title;
    document.getElementById("eventSaveButton").textContent = "Update Event";
    document.getElementById("eventCancelEdit").classList.remove("hidden");

    showFormMessage("", "success");
    document.getElementById("eventForm").scrollIntoView();
}


// Delete Events
function cancelBookingsOfEvent(eventId) {
    var bookings = getBookings();
    var count = 0;

    for (var i = 0; i < bookings.length; i++) {
        if (bookings[i].eventId === eventId && bookings[i].bookingStatus !== "Cancelled") {
            bookings[i].bookingStatus = "Cancelled";

            if (bookings[i].paymentStatus === "Paid") {
                bookings[i].paymentStatus = "Refunded";
            }

            cancelTicketsOfBooking(bookings[i].bookingId);
            count = count + 1;
        }
    }

    saveBookings(bookings);
    return count;
}

function countActiveBookingsOf(eventId) {
    var bookings = getBookings();
    var count = 0;

    for (var i = 0; i < bookings.length; i++) {
        if (bookings[i].eventId === eventId && bookings[i].bookingStatus !== "Cancelled") {
            count = count + 1;
        }
    }

    return count;
}

function deleteEvent(eventId) {
    var event = getEventById(eventId);

    if (panelUser === null || panelUser.role !== "admin") {
        return;
    }

    if (event === null || canManageEvent(panelUser, event) === false) {
        return;
    }

    var activeCount = countActiveBookingsOf(eventId);
    var question = 'Delete the event "' + event.title + '"?';

    if (activeCount > 0) {
        question += "\n" + activeCount + " active booking(s) will be cancelled (and refunded in the demo).";
    }

    if (window.confirm(question) === false) {
        return;
    }

    cancelBookingsOfEvent(eventId);
    notifyEventOwner(eventId, "Event deleted: " + event.title + ". " + activeCount + " booking(s) were cancelled.");

    var events = getEvents();
    var remainingEvents = [];

    for (var i = 0; i < events.length; i++) {
        if (events[i].id !== eventId) {
            remainingEvents.push(events[i]);
        }
    }

    saveEvents(remainingEvents);

    if (editingEventId === eventId) {
        resetEventForm();
    }

    showFormMessage("Event deleted.", "success");
    refreshAfterChange();
}


// Admin Lists
function showUsersTable() {
    var users = getUsers();
    var rows = "";

    for (var i = 0; i < users.length; i++) {
        rows += "<tr>";
        rows += "<td>" + users[i].id + "</td>";
        rows += "<td>" + users[i].name + "</td>";
        rows += "<td>" + users[i].email + "</td>";
        rows += "<td>" + createBadge(users[i].role) + "</td>";
        rows += "</tr>";
    }

    document.getElementById("usersBody").innerHTML = rows;
}

function showAllBookingsTable() {
    var bookings = getBookings();
    var rows = "";

    for (var i = bookings.length - 1; i >= 0; i--) {
        var b = bookings[i];

        rows += "<tr>";
        rows += "<td>" + b.bookingId + "</td>";
        rows += "<td>" + b.userName + "</td>";
        rows += "<td>" + b.eventTitle + "</td>";
        rows += '<td class="nowrap">' + formatDate(b.eventDate) + "</td>";
        rows += "<td>" + b.seats.join(", ") + "</td>";
        rows += "<td>&#8377;" + b.totalAmount + "</td>";
        rows += "<td>" + createBadge(b.paymentStatus) + "</td>";
        rows += "<td>" + createBadge(b.bookingStatus) + "</td>";
        rows += "</tr>";
    }

    if (bookings.length === 0) {
        rows = '<tr><td colspan="8" class="empty-cell">No bookings yet.</td></tr>';
    }

    document.getElementById("allBookingsBody").innerHTML = rows;
}


// Dashboard Setup
function setupEventManagement(user) {
    panelUser = user;

    document.getElementById("eventForm").addEventListener("submit", handleEventSubmit);
    document.getElementById("eventTotalSeats").addEventListener("input", showAvailableTickets);

    document.getElementById("eventCancelEdit").addEventListener("click", function () {
        resetEventForm();
        showFormMessage("", "success");
    });

    showEventsTable();
}

function showAdminDashboard(user) {
    setupEventManagement(user);
    showAdminStats();
    showUsersTable();
    showAllBookingsTable();
}