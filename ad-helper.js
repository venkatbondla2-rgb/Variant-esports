import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const watchAdBtn = document.getElementById("watchAdBtn");
const messageEl = document.getElementById("message");

onAuthStateChanged(auth, (user) => {
  if (!user) {
    document.querySelector(".container").innerHTML = "<h2>Please login to earn coins.</h2>";
    return;
  }

  watchAdBtn.addEventListener("click", () => {
    messageEl.textContent = "Redirecting to watch and earn ad...";
    watchAdBtn.disabled = true;

    // Redirect user to your provided PropellerAds URL
    window.location.href = "https://otieu.com/4/9794565";
  });
});
