// Build a path that works from root, Users, Admin and Manager pages.
function appPath(path) {
    var inSubfolder = /\/(Users|Admin|Manager)\//i.test(window.location.pathname);
    return (inSubfolder ? '../' : '') + path;
}

// storage.js : all LocalStorage functions of the project
// Every page loads this file FIRST, so all pages can use these functions.


// ===================== USERS =====================

// Save the users array in LocalStorage
function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

// Get the users array from LocalStorage
function getUsers() {
    var data = localStorage.getItem("users");
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

// Replace one saved user with the updated version (matched by id)
function updateUser(updatedUser) {
    var users = getUsers();

    for (var i = 0; i < users.length; i++) {
        if (users[i].id === updatedUser.id) {
            users[i] = updatedUser;
        }
    }
    saveUsers(users);
}


// ===================== EVENTS =====================

function saveEvents(events) {
    localStorage.setItem("events", JSON.stringify(events));
}

function getEvents() {
    var data = localStorage.getItem("events");
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

// Find one event using its id. Returns null if not found.
function getEventById(eventId) {
    var events = getEvents();

    for (var i = 0; i < events.length; i++) {
        if (events[i].id === Number(eventId)) {
            return events[i];
        }
    }
    return null;
}


// An event is published unless the manager switched it off (old events have no flag)
function isPublished(event) {
    return event.published !== false;
}

// Only the events that visitors are allowed to see and book
function getPublishedEvents() {
    var events = getEvents();
    var list = [];

    for (var i = 0; i < events.length; i++) {
        if (isPublished(events[i])) {
            list.push(events[i]);
        }
    }
    return list;
}


// Replace one saved event with its updated version (matched by id)
function updateEvent(updatedEvent) {
    var events = getEvents();

    for (var i = 0; i < events.length; i++) {
        if (events[i].id === updatedEvent.id) {
            events[i] = updatedEvent;
        }
    }
    saveEvents(events);
}


// ===================== BOOKINGS =====================

function saveBookings(bookings) {
    localStorage.setItem("bookings", JSON.stringify(bookings));
}

function getBookings() {
    var data = localStorage.getItem("bookings");
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}


// Find one booking using its booking id. Returns null if not found.
function getBookingById(bookingId) {
    var bookings = getBookings();

    for (var i = 0; i < bookings.length; i++) {
        if (bookings[i].bookingId === bookingId) {
            return bookings[i];
        }
    }
    return null;
}

// Replace one saved booking with its updated version (matched by booking id)
function updateBooking(updatedBooking) {
    var bookings = getBookings();

    for (var i = 0; i < bookings.length; i++) {
        if (bookings[i].bookingId === updatedBooking.bookingId) {
            bookings[i] = updatedBooking;
        }
    }
    saveBookings(bookings);
}


// ===================== TICKETS =====================
// One ticket is created for every seat of a paid booking.
// Ticket status: VALID (can be used), USED (already entered), CANCELLED (booking cancelled)

function saveTickets(tickets) {
    localStorage.setItem("tickets", JSON.stringify(tickets));
}

function getTickets() {
    var data = localStorage.getItem("tickets");
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

// Find one ticket using its ticket id. Returns null if not found.
function getTicketById(ticketId) {
    var tickets = getTickets();

    for (var i = 0; i < tickets.length; i++) {
        if (tickets[i].ticketId === ticketId) {
            return tickets[i];
        }
    }
    return null;
}

// Replace one saved ticket with its updated version (matched by ticket id)
function updateTicket(updatedTicket) {
    var tickets = getTickets();

    for (var i = 0; i < tickets.length; i++) {
        if (tickets[i].ticketId === updatedTicket.ticketId) {
            tickets[i] = updatedTicket;
        }
    }
    saveTickets(tickets);
}

// All tickets of one booking
function getTicketsOfBooking(bookingId) {
    var tickets = getTickets();
    var list = [];

    for (var i = 0; i < tickets.length; i++) {
        if (tickets[i].bookingId === bookingId) {
            list.push(tickets[i]);
        }
    }
    return list;
}

// Create one ticket for every seat of a booking (does nothing if they already exist).
// Ticket id example: TK-1767890123456-A4. The booking id and the seat are both
// unique, so the ticket id is unique too. We still check it, to be safe.
function createTicketsForBooking(booking) {
    if (getTicketsOfBooking(booking.bookingId).length > 0) {
        return;
    }

    var tickets = getTickets();

    for (var i = 0; i < booking.seats.length; i++) {
        var ticketId = "TK-" + booking.bookingId.slice(2) + "-" + booking.seats[i];

        if (getTicketById(ticketId) === null) {
            tickets.push({
                ticketId: ticketId,
                bookingId: booking.bookingId,
                eventId: booking.eventId,
                userId: booking.userId,
                seat: booking.seats[i],
                status: "VALID",
                createdOn: new Date().toISOString()
            });
            saveTickets(tickets);    // save now, so the next id check sees this ticket
        }
    }
}

// When a booking is cancelled, its tickets can not be used any more
function cancelTicketsOfBooking(bookingId) {
    var tickets = getTickets();

    for (var i = 0; i < tickets.length; i++) {
        if (tickets[i].bookingId === bookingId) {
            tickets[i].status = "CANCELLED";
        }
    }
    saveTickets(tickets);
}


// ===================== NOTIFICATIONS =====================
// A notification is a short message for the owner (manager) of an event.
// Example: a new booking, an event update, a ticket check-in.

function saveNotifications(list) {
    localStorage.setItem("notifications", JSON.stringify(list));
}

function getNotifications() {
    var data = localStorage.getItem("notifications");
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

// Add a notification for the user with this email.
// "key" is optional: a notification with the same key is added only once.
function addNotification(ownerEmail, text, key) {
    var list = getNotifications();

    for (var i = 0; i < list.length; i++) {
        if (key && list[i].owner === ownerEmail && list[i].key === key) {
            return;
        }
    }

    list.push({
        id: list.length === 0 ? 1 : list[list.length - 1].id + 1,
        owner: ownerEmail,
        text: text,
        key: key || "",
        read: false,
        time: new Date().toISOString()
    });

    saveNotifications(list.slice(-200));     // keep only the latest 200
}

// Send a notification to the manager who owns the event
function notifyEventOwner(eventId, text) {
    var event = getEventById(eventId);

    if (event !== null) {
        addNotification(event.createdBy, text);
    }
}


// ===================== SELECTED SEATS =====================
// Temporary data: which event and which seats the user is choosing right now.

function saveSelectedSeats(selection) {
    localStorage.setItem("selectedSeats", JSON.stringify(selection));
}

function getSelectedSeats() {
    var data = localStorage.getItem("selectedSeats");
    if (data === null) {
        return null;
    }
    return JSON.parse(data);
}

function clearSelectedSeats() {
    localStorage.removeItem("selectedSeats");
}


// ===================== LOGIN SESSION =====================
// "currentUser" is the user who is logged in right now.

// Save the logged-in user (we never store the password in the session)
function saveCurrentUser(user) {
    var sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };
    localStorage.setItem("currentUser", JSON.stringify(sessionUser));
}

// Get the logged-in user. Returns null if nobody is logged in.
// The role is NOT trusted from the saved session. It is read again from the
// saved users list, so changing "role" inside the session does not give access.
function getCurrentUser() {
    var data = localStorage.getItem("currentUser");
    if (data === null) {
        return null;
    }
    var session = JSON.parse(data);
    var users = getUsers();

    for (var i = 0; i < users.length; i++) {
        if (users[i].id === session.id && users[i].email === session.email) {
            session.role = users[i].role;
            return session;
        }
    }
    // The account does not exist (any more), so the session is not valid
    localStorage.removeItem("currentUser");
    return null;
}

// The page where each role starts after login
function getHomePage(role) {
    if (role === "manager") {
        return appPath("Manager/manager.html");
    }
    return appPath("Admin/dashboard.html");
}

// Logout: remove the session and go to the login page
function logoutUser() {
    localStorage.removeItem("currentUser");
    window.location.href = appPath("Users/login.html");
}

// Use this at the top of a protected page.
// If nobody is logged in, send the visitor to the login page.
function checkLogin() {
    var user = getCurrentUser();

    if (user === null) {
        window.location.href = appPath("Users/login.html");
        return null;
    }
    return user;
}


// Use this at the top of a page that only some roles may open.
// Example: requireRole(["manager"]). Returns the user, or null (and redirects).
function requireRole(allowedRoles) {
    var user = checkLogin();

    if (user === null) {
        return null;
    }
    if (allowedRoles.indexOf(user.role) === -1) {
        window.location.href = getHomePage(user.role);
        return null;
    }
    return user;
}


// ===================== DEMO DATA =====================

// Demo accounts (only for testing, these are NOT secure)
function createDemoUsers() {
    return [
        { id: 1, name: "Admin User", email: "admin@smartseat.com", password: "Admin123", role: "admin" },
        { id: 2, name: "Event Manager", email: "manager@smartseat.com", password: "Manager123", role: "manager" },
        { id: 3, name: "Demo User", email: "user@smartseat.com", password: "User12345", role: "user" }
    ];
}

// ===================== EVENTS DATA (Smart Seat catalogue) =====================
// Real events. Details that could not be verified are "TBA" (date "" = date TBA, price 0 = price TBA).
// An event with TBA details is shown, but it can not be booked until a manager/admin fills them in.
// "poster" = image URL, "trailerId" = YouTube video id (only when a video was provided).
var BMS = "https://assets-in.bmscdn.com/nmcms/events/banner/desktop/";
var categoryLook = {
    "Concerts":       { emoji: "\uD83C\uDFB8", color: "#7a2f2f" },
    "Music Festival": { emoji: "\uD83C\uDFAA", color: "#7a2f5a" },
    "EDM":            { emoji: "\uD83C\uDFA7", color: "#2f4a7a" },
    "Comedy":         { emoji: "\uD83C\uDFA4", color: "#7a5a2f" },
    "New Year Party": { emoji: "\uD83C\uDF89", color: "#2f6b7a" },
    "Movies":         { emoji: "\uD83C\uDFAC", color: "#3b2f7a" },
    "Theatre":        { emoji: "\uD83C\uDFAD", color: "#2f6b7a" },
    "Sports":         { emoji: "\uD83C\uDFCF", color: "#2f7a4a" }
};

// Fill the common fields so every event below only lists what is different
function makeEvent(id, owner, f) {
    var look = categoryLook[f.category];
    return {
        id: id, title: f.title, category: f.category, description: f.description,
        artist: f.artist || "", ageLimit: f.ageLimit || "",
        language: f.language || "TBA", duration: f.duration || "TBA",
        date: f.date || "", time: f.time || "TBA", endTime: f.endTime || "", address: f.address || "", venue: f.venue || "TBA", location: f.location || "TBA",
        organizer: f.organizer || "TBA", price: f.price || 0, rating: 0,
        seats: 80, totalSeats: 80, bookedSeats: [],
        poster: BMS + f.poster, trailerId: f.video || "", published: true,
        emoji: look.emoji, color: look.color, popular: f.popular === true, createdBy: owner
    };
}

function createNewEvents() {
    var m = "manager@smartseat.com", a = "admin@smartseat.com";
    return [
        makeEvent(101, m, { title: "Diljit Dosanjh - RuPay Aura India Tour", category: "Concerts", artist: "Diljit Dosanjh", location: "Lucknow", venue: "19th National Jamboree Ground", date: "2026-12-05", time: "04:00 PM", duration: "6 Hours", price: 2499, ageLimit: "5+", language: "Hindi, Punjabi", popular: true, video: "hfY2ysD-KS0", poster: "media-desktop-diljit-dosanjh-rupay-aura-india-tour-lucknow-0-2026-11-11-t-17-12-56.jpg", description: "Experience the incredible energy of Diljit Dosanjh's AURA India Tour. Enjoy an unforgettable live music experience featuring Punjabi music, energetic performances, bhangra and some of his biggest hits. Get ready for an amazing evening of music and entertainment." }),
        makeEvent(102, a, { title: "Agra Biggest Music Festival 2026", category: "Music Festival", artist: "Multiple Artists", location: "Agra", poster: "media-desktop-agra-biggest-music-festival-2026-0-2026-11-18-t-19-38-46.jpg", description: "Get ready for one of Agra's exciting music festival experiences. Enjoy live performances, energetic music, entertainment, an amazing crowd and unforgettable festival moments." }),
        makeEvent(103, a, { title: "B.O.G Beats", category: "EDM", poster: "media-desktop-b-o-g-beats-0-2026-10-13-t-0-54-43.jpg", description: "Experience an exciting music event featuring powerful beats, energetic music and an electrifying atmosphere. Enjoy an entertaining evening with music lovers and live DJ entertainment." }),
        makeEvent(104, m, { title: "Kisko Batana Mat - Anubhav Singh Bassi", category: "Comedy", artist: "Anubhav Singh Bassi", poster: "media-desktop-kisko-batana-mat-ft-anubhav-singh-bassi-0-2026-11-3-t-17-41-23.jpg", description: "Get ready for an evening full of laughter with Anubhav Singh Bassi. Enjoy his signature storytelling, relatable experiences, unexpected humour and entertaining observations about everyday life." }),
        makeEvent(105, m, { title: "VAAT - A Musical Conversation", category: "Concerts", poster: "media-desktop-vaat-a-musical-conversation-0-2026-11-12-t-14-0-57.jpg", description: "VAAT is a beautiful musical conversation that combines acoustic sounds, musical storytelling and soulful performances. Experience an intimate musical journey where different musical styles come together." }),
        makeEvent(106, a, { title: "Sharon Verma Live", category: "Comedy", artist: "Sharon Verma", location: "Mumbai", venue: "Sophia Bhabha Auditorium", date: "2026-11-29", time: "07:00 PM", duration: "1 Hour 15 Minutes", price: 999, ageLimit: "16+", language: "Hindi, English", poster: "media-desktop-sharon-verma-live-0-2026-10-8-t-17-36-55.jpg", description: "Join Sharon Verma for her stand-up comedy special, featuring relatable stories, observations about everyday life, relationships, independence and the funny side of growing up." }),
        makeEvent(107, m, { title: "Bass Kar Bassi", category: "Comedy", artist: "Anubhav Singh Bassi", video: "Cp-UpJGsaBA", poster: "media-desktop-anubhav-singh-bassi-0-2026-11-16-t-14-50-5.jpg", description: "Enjoy a hilarious stand-up comedy experience with Anubhav Singh Bassi. His relatable stories, unique storytelling style and hilarious real-life experiences make this a memorable comedy show." }),
        makeEvent(108, a, { title: "New Year Affair 2027", category: "New Year Party", date: "2026-12-31", poster: "media-desktop-new-year-affair-2027-0-2026-11-24-t-23-16-22.jpg", description: "Welcome 2027 with an exciting New Year celebration. Enjoy music, entertainment, dancing, celebrations and an unforgettable night with friends and family." }),
        makeEvent(109, m, { title: "Pravit Arora Live", category: "Comedy", artist: "Pravit Arora", location: "Lucknow", venue: "Lucknow Events Club (LEC)", date: "2026-11-28", time: "05:00 PM", duration: "1 Hour 30 Minutes", price: 399, ageLimit: "16+", language: "Hindi, English", video: "78U2Y5TSCaA", poster: "media-desktop-pravit-arora-live-0-2026-11-4-t-17-6-44.jpg", description: "Get ready for an entertaining evening with Pravit Arora. Enjoy observational comedy, witty storytelling, funny everyday situations and plenty of laughter." }),
        makeEvent(110, a, { title: "Sunburn Arena ft. DJ Snake", category: "EDM", artist: "DJ Snake", location: "Bangalore", venue: "NICE Grounds", date: "2026-12-18", time: "04:00 PM", duration: "6 Hours", price: 1500, organizer: "Sunburn", popular: true, video: "BypgYJP3QgY", poster: "media-desktop-sunburn-arena-ft-dj-snake-0-2026-11-20-t-2-33-49.jpg", description: "Get ready for an electrifying electronic music experience with DJ Snake. Enjoy massive beats, high-energy performances, chart-topping music and an unforgettable Sunburn Arena atmosphere." })
    ];
}


// ===================== BOOKABLE / STATUS =====================

// Turn a time like "04:00 PM" into minutes after midnight (960). Returns -1 if it is not a valid time.
function timeToMinutes(text) {
    var match = /^(0?[1-9]|1[0-2]):([0-5][0-9]) (AM|PM)$/i.exec(text || "");
    if (match === null) {
        return -1;
    }
    var hours = Number(match[1]) % 12;
    if (match[3].toUpperCase() === "PM") {
        hours = hours + 12;
    }
    return hours * 60 + Number(match[2]);
}

// Form time input ("19:30") <-> the text we save ("07:30 PM")
function to12Hour(time24) {
    if (!time24) {
        return "";
    }
    var parts = time24.split(":");
    var hours = Number(parts[0]);
    var ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 === 0 ? 12 : hours % 12;
    return (hours < 10 ? "0" : "") + hours + ":" + parts[1] + " " + ampm;
}

function to24Hour(time12) {
    var minutes = timeToMinutes(time12);
    if (minutes < 0) {
        return "";
    }
    var h = Math.floor(minutes / 60), m = minutes % 60;
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
}

// "Upcoming", "Ongoing", "Completed" or "TBA" (date not announced)
function getEventStatus(event) {
    if (event.date === "") {
        return "TBA";
    }
    var today = getTodayString();
    if (event.date < today) {
        return "Completed";
    }
    if (event.date > today) {
        return "Upcoming";
    }
    // The event is today: compare the clock with the start and end time
    var now = new Date().getHours() * 60 + new Date().getMinutes();
    var start = timeToMinutes(event.time);
    var end = timeToMinutes(event.endTime);

    if (end >= 0 && now > end) {
        return "Completed";
    }
    if (start >= 0 && now >= start) {
        return "Ongoing";
    }
    return "Upcoming";
}

// An event can be booked only when its booking details are known and it is not over.
function isBookable(event) {
    if (event.date === "" || getEventStatus(event) === "Completed" || Number(event.price) < 1) {
        return false;
    }
    return event.time !== "TBA" && event.venue !== "TBA" && event.location !== "TBA";
}

// "Booking Open" or "Booking Closed" (closed = details missing, event over or sold out)
function getBookingStatus(event) {
    return isBookable(event) && event.seats > 0 ? "Booking Open" : "Booking Closed";
}


// ===================== SAMPLE DETAILS FOR DEMO EVENTS =====================
// Only used to fill details that are missing (TBA / empty). Existing values are never changed.
// These are sample (demo) details, not real announcements.
var sampleDetails = {
    101: { endTime: "10:00 PM", address: "Jamboree Ground Road, Lucknow, Uttar Pradesh 226001" },
    102: { date: "2026-12-12", time: "05:00 PM", endTime: "11:00 PM", venue: "Open Air Festival Ground", address: "Fatehabad Road, Agra, Uttar Pradesh 282001", location: "Agra", price: 799, language: "Hindi, English", duration: "6 Hours" },
    103: { date: "2026-12-20", time: "08:00 PM", endTime: "11:30 PM", venue: "Club Arena", address: "Connaught Place, New Delhi, Delhi 110001", location: "Delhi", price: 699, language: "English, Hindi", duration: "3 Hours 30 Minutes" },
    104: { date: "2026-12-08", time: "07:30 PM", endTime: "09:30 PM", venue: "City Auditorium", address: "Civil Lines, Jaipur, Rajasthan 302006", location: "Jaipur", price: 799, language: "Hindi", duration: "2 Hours" },
    105: { date: "2026-12-14", time: "06:30 PM", endTime: "08:30 PM", venue: "Music Hall", address: "Kala Bhawan Road, Pune, Maharashtra 411001", location: "Pune", price: 499, language: "Hindi, English", duration: "2 Hours" },
    106: { endTime: "08:15 PM", address: "Breach Candy, Mumbai, Maharashtra 400026" },
    107: { date: "2026-12-15", time: "07:00 PM", endTime: "09:00 PM", venue: "Grand Theatre", address: "Sector 18, Noida, Uttar Pradesh 201301", location: "Noida", price: 1199, language: "Hindi", duration: "2 Hours" },
    108: { time: "09:00 PM", endTime: "11:59 PM", venue: "Grand Banquet Hall", address: "Sector 29, Gurugram, Haryana 122001", location: "Gurugram", price: 1999, language: "Hindi, English", duration: "3 Hours" },
    109: { endTime: "07:00 PM", address: "Gomti Nagar, Lucknow, Uttar Pradesh 226010" },
    110: { endTime: "10:00 PM", address: "NICE Road, Bangalore, Karnataka 560100" }
};

// Is this saved value missing? (empty, "TBA" or price 0)
function isMissing(value) {
    return value === undefined || value === null || value === "" || value === "TBA" || value === 0;
}

// Fill the missing details of the demo events (runs once, see setupDemoData)
function fillMissingEventDetails() {
    var events = getEvents();

    for (var i = 0; i < events.length; i++) {
        var sample = sampleDetails[events[i].id];
        if (sample === undefined) {
            continue;
        }
        if (isMissing(events[i].organizer)) {
            events[i].organizer = "Smart Seat Events";
        }
        for (var field in sample) {
            if (isMissing(events[i][field])) {
                events[i][field] = sample[field];
            }
        }
    }
    saveEvents(events);
}


// ===================== OLD DEMO EVENTS =====================

var oldDemoTitles = ["Space Odyssey", "Rock Night Live", "The Royal Drama", "Laugh Out Loud",
    "Premier Cricket Final", "Midnight Mystery", "Sufi Evening", "Stand-up Special"];

// Only the original demo events (ids 1 to 8, original title, demo owner) count as old demo events
function isOldDemoEvent(event) {
    return event.id >= 1 && event.id <= 8 && oldDemoTitles.indexOf(event.title) !== -1 &&
        (event.createdBy === "manager@smartseat.com" || event.createdBy === "admin@smartseat.com");
}

// Bookings/tickets of removed events are NOT deleted: they move to "archivedBookings" / "archivedTickets"
function archiveRecordsOfEvents(eventIds, key, storeKey) {
    var all = JSON.parse(localStorage.getItem(storeKey) || "[]");
    var archived = JSON.parse(localStorage.getItem(key) || "[]");
    var keep = [];

    for (var i = 0; i < all.length; i++) {
        if (eventIds.indexOf(all[i].eventId) !== -1) {
            archived.push(all[i]);
        } else {
            keep.push(all[i]);
        }
    }
    if (keep.length !== all.length) {
        localStorage.setItem(key, JSON.stringify(archived));
        localStorage.setItem(storeKey, JSON.stringify(keep));
    }
}

// Remove the old demo events, keep every other event, add the 10 new events
function replaceDemoEvents() {
    var oldList = getEvents(), kept = [], removedIds = [];

    for (var i = 0; i < oldList.length; i++) {
        if (isOldDemoEvent(oldList[i])) {
            removedIds.push(oldList[i].id);
        } else {
            kept.push(oldList[i]);
        }
    }

    archiveRecordsOfEvents(removedIds, "archivedBookings", "bookings");
    archiveRecordsOfEvents(removedIds, "archivedTickets", "tickets");

    var newList = createNewEvents();
    for (var j = 0; j < newList.length; j++) {
        if (kept.some(function (e) { return e.id === newList[j].id; }) === false) {
            kept.push(newList[j]);
        }
    }
    saveEvents(kept);
    localStorage.setItem("lastEventId", Math.max(Number(localStorage.getItem("lastEventId")) || 0, 110));
}

// Runs on every page. Adds demo users (if missing) and replaces the old demo events once.
function setupDemoData() {
    // Demo users: add each one only if its email is not already saved
    var users = getUsers();
    var demoUsers = createDemoUsers();

    for (var i = 0; i < demoUsers.length; i++) {
        var alreadyThere = false;

        for (var j = 0; j < users.length; j++) {
            if (users[j].email === demoUsers[i].email) {
                alreadyThere = true;
            }
        }

        if (alreadyThere === false) {
            users.push(demoUsers[i]);
        }
    }
    saveUsers(users);

    // Events: replaced once when the data version changes (users and other data are untouched)
    if (localStorage.getItem("events") === null || localStorage.getItem("dataVersion") !== "3") {
        replaceDemoEvents();
        localStorage.setItem("dataVersion", "3");
    }

    // Fill the TBA details of the demo events once
    if (localStorage.getItem("detailsVersion") !== "1") {
        fillMissingEventDetails();
        localStorage.setItem("detailsVersion", "1");
    }
}


// ===================== SEAT-WISE BOOKING =====================
// Every event uses the individual numbered seat map.
function getSelectionPage(event) {
    return appPath("Users/seat-selection.html") + "?id=" + event.id;
}
