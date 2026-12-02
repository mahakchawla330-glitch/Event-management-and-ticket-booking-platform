// login.js : code for the login page (login.html)


// Show an error message below a field and make its border red
function showError(inputId, errorId, message) {
    document.getElementById(errorId).textContent = message;
    document.getElementById(inputId).classList.add("input-error");
}


// Remove the error message and the red border
function clearError(inputId, errorId) {
    document.getElementById(errorId).textContent = "";
    document.getElementById(inputId).classList.remove("input-error");
}


// Look for a user with this email. Returns the user, or null if not found.
function findUserByEmail(email) {
    var users = getUsers();

    for (var i = 0; i < users.length; i++) {
        if (users[i].email === email) {
            return users[i];
        }
    }
    return null;
}


// Runs when the Login button is clicked
function handleLogin(event) {
    event.preventDefault();   // stop the page from reloading

    var email = document.getElementById("emailInput").value.trim().toLowerCase();
    var password = document.getElementById("passwordInput").value;
    var message = document.getElementById("loginMessage");

    // Clear old messages first
    clearError("emailInput", "emailError");
    clearError("passwordInput", "passwordError");
    message.textContent = "";

    // Step 1: check that both fields are filled
    var fieldsOk = true;

    if (email === "") {
        showError("emailInput", "emailError", "Email is required.");
        fieldsOk = false;
    }
    if (password === "") {
        showError("passwordInput", "passwordError", "Password is required.");
        fieldsOk = false;
    }
    if (fieldsOk === false) {
        return;
    }

    // Step 2: is this email registered?
    var user = findUserByEmail(email);

    if (user === null) {
        message.className = "form-message error";
        message.textContent = "This email is not registered. Please signup first.";
        return;
    }

    // Step 3: does the password match?
    if (user.password !== password) {
        message.className = "form-message error";
        message.textContent = "Incorrect password. Please try again.";
        return;
    }

    // Step 3b: the chosen role must match the role of this account
    var chosenRole = document.getElementById("roleSelect").value;

    if (user.role !== chosenRole) {
        message.className = "form-message error";
        message.textContent = "This account is not a " + chosenRole + " account. Please choose the correct role.";
        return;
    }

    // Step 4: login is correct, save the session and go to the dashboard
    saveCurrentUser(user);

    message.className = "form-message success";
    message.textContent = "Login successful! Welcome " + user.name + " (" + user.role + ").";

    // Every role goes to its own dashboard page
    setTimeout(function () {
        window.location.href = getHomePage(user.role);
    }, 1000);
}


// If the user is already logged in, no need to show the login form
var alreadyLoggedIn = getCurrentUser();
if (alreadyLoggedIn !== null) {
    window.location.href = getHomePage(alreadyLoggedIn.role);
}

document.getElementById("loginForm").addEventListener("submit", handleLogin);
