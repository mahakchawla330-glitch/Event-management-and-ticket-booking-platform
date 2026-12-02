// signup.js : code for the signup page (signup.html)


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


// ----- Validation functions (each one returns true or false) -----

function validateName() {
    var name = document.getElementById("nameInput").value.trim();

    // This pattern allows only English letters (A-Z, a-z) and spaces
    var namePattern = /^[A-Za-z ]+$/;

    if (name === "") {
        showError("nameInput", "nameError", "Name is required.");
        return false;
    }
    if (name.length < 2) {
        showError("nameInput", "nameError", "Name must have at least 2 characters.");
        return false;
    }
    if (namePattern.test(name) === false) {
        showError("nameInput", "nameError", "Only English letters and spaces are allowed.");
        return false;
    }

    clearError("nameInput", "nameError");
    return true;
}


function validateEmail() {
    var email = document.getElementById("emailInput").value.trim().toLowerCase();

    // This pattern checks: text + @ + domain name + dot + ending (like .com)
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (email === "") {
        showError("emailInput", "emailError", "Email is required.");
        return false;
    }
    if (emailPattern.test(email) === false) {
        showError("emailInput", "emailError", "Enter a valid email like name@example.com");
        return false;
    }

    // Check whether this email is already registered
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
        if (users[i].email === email) {
            showError("emailInput", "emailError", "This email is already registered.");
            return false;
        }
    }

    clearError("emailInput", "emailError");
    return true;
}


function validatePassword() {
    var password = document.getElementById("passwordInput").value;

    if (password === "") {
        showError("passwordInput", "passwordError", "Password is required.");
        return false;
    }
    if (password.length < 8) {
        showError("passwordInput", "passwordError", "Password must have at least 8 characters.");
        return false;
    }

    clearError("passwordInput", "passwordError");
    return true;
}


function validateConfirmPassword() {
    var password = document.getElementById("passwordInput").value;
    var confirmPassword = document.getElementById("confirmPasswordInput").value;

    if (confirmPassword === "") {
        showError("confirmPasswordInput", "confirmPasswordError", "Please confirm your password.");
        return false;
    }
    if (confirmPassword !== password) {
        showError("confirmPasswordInput", "confirmPasswordError", "Passwords do not match.");
        return false;
    }

    clearError("confirmPasswordInput", "confirmPasswordError");
    return true;
}


// Save the new user in LocalStorage
function registerUser() {
    var users = getUsers();

    var newUser = {
        id: Date.now(),    // current time in milliseconds works as a simple unique id
        name: document.getElementById("nameInput").value.trim(),
        email: document.getElementById("emailInput").value.trim().toLowerCase(),
        password: document.getElementById("passwordInput").value,
        role: "user"       // signup ALWAYS creates a normal user
    };

    users.push(newUser);
    saveUsers(users);
}


// Runs when the Signup button is clicked
function handleSignup(event) {
    event.preventDefault();   // stop the page from reloading

    // Run all checks (we store results so that every error message is shown)
    var nameOk = validateName();
    var emailOk = validateEmail();
    var passwordOk = validatePassword();
    var confirmOk = validateConfirmPassword();

    var message = document.getElementById("signupMessage");

    if (nameOk && emailOk && passwordOk && confirmOk) {
        registerUser();

        message.className = "form-message success";
        message.textContent = "Signup successful! Redirecting to login page...";

        // Wait 2 seconds so the user can read the message, then go to login
        setTimeout(function () {
            window.location.href = appPath("Users/login.html");
        }, 2000);
    } else {
        message.className = "form-message error";
        message.textContent = "Please fix the errors above.";
    }
}


document.getElementById("signupForm").addEventListener("submit", handleSignup);
