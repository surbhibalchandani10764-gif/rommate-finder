const usernameRef = document.getElementById("username");
const passwordRef = document.getElementById("password");
const loginForm = document.getElementById("loginForm");
const eyeL = document.querySelector(".eyeball-l");
const eyeR = document.querySelector(".eyeball-r");
const handL = document.querySelector(".hand-l");
const handR = document.querySelector(".hand-r");

function normalEyeStyle() {
  if (!eyeL || !eyeR) {
    return;
  }

  eyeL.style.cssText = `
    left: 0.6em;
    top: 0.6em;
  `;
  eyeR.style.cssText = `
    right: 0.6em;
    top: 0.6em;
  `;
}

function normalHandStyle() {
  if (!handL || !handR) {
    return;
  }

  handL.style.cssText = `
    height: 2.81em;
    top: 8.4em;
    left: 7.5em;
    transform: rotate(0deg);
  `;
  handR.style.cssText = `
    height: 2.81em;
    top: 8.4em;
    right: 7.5em;
    transform: rotate(0deg);
  `;
}

if (usernameRef) {
  usernameRef.addEventListener("focus", () => {
    if (eyeL && eyeR) {
      eyeL.style.cssText = `
        left: 0.75em;
        top: 1.12em;
      `;
      eyeR.style.cssText = `
        right: 0.75em;
        top: 1.12em;
      `;
    }

    normalHandStyle();
  });
}

if (passwordRef) {
  passwordRef.addEventListener("focus", () => {
    if (handL && handR) {
      handL.style.cssText = `
        height: 6.56em;
        top: 3.87em;
        left: 11.75em;
        transform: rotate(-155deg);
      `;
      handR.style.cssText = `
        height: 6.56em;
        top: 3.87em;
        right: 11.75em;
        transform: rotate(155deg);
      `;
    }

    normalEyeStyle();
  });
}

document.addEventListener("click", (event) => {
  const clickedElem = event.target;

  if (clickedElem !== usernameRef && clickedElem !== passwordRef) {
    normalEyeStyle();
    normalHandStyle();
  }
});

if (loginForm && usernameRef && passwordRef) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = usernameRef.value.trim();
    const password = passwordRef.value.trim();

    if (!username || !password) {
      alert("Username and password are required.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3019/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log("Response:", data);

      if (response.ok && data.success) {
        if (data.userId) {
          localStorage.setItem("roomieUserId", data.userId);
        }
        if (data.username) {
          localStorage.setItem("roomieUsername", data.username);
        }
        localStorage.setItem("roomieRole", data.role);
        alert(`Login successful as ${data.role}`);
        window.location.href = data.redirect;
        return;
      }

      alert(data.message || "Login failed. Please try again.");
    } catch (error) {
      console.error("Error:", error);
      alert("Server error. Please try again later.");
    }
  });
}
