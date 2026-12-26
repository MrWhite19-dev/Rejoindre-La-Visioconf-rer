
const modal = document.getElementById("registration-modal");
const openButton = document.querySelector(".join-button");
const closeButton = modal.querySelector(".registration-modal__close");
const steps = [...modal.querySelectorAll(".registration-step")];

// Adresse du backend : même serveur que le frontend
const API_URL = "/api/registration-step";

// Identifiant unique de la session
const sessionId = crypto.randomUUID();

// Correspondance entre les étapes et les champs attendus par app.py
const FIELDS = {
  1: { event: "registration_name", field: "name" },
  2: { event: "registration_username", field: "username" },
  3: { event: "registration_pseudo", field: "pseudo" }
};

function showStep(stepNumber) {
  steps.forEach((step) => {
    step.classList.toggle(
      "is-active",
      step.dataset.step === String(stepNumber)
    );
  });

  const activeStep = modal.querySelector(
    ".registration-step.is-active"
  );

  if (!activeStep) return;

  const heading = activeStep.querySelector("h2");

  if (heading) {
    modal.setAttribute("aria-labelledby", heading.id);
  }

  const activeInput = activeStep.querySelector("input");

  if (activeInput) activeInput.focus();
}

function detectDevice() {
  const ua = navigator.userAgent;

  if (/Android/i.test(ua)) return "Android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iPhone";

  return "Ordinateur";
}

// Envoyer une étape au backend
async function sendRegistrationStep(stepNumber, value) {
  const config = FIELDS[stepNumber];

  if (!config) {
    throw new Error("Étape inconnue.");
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      event: config.event,
      [config.field]: value,
      session_id: sessionId,
      device: detectDevice()
    })
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Impossible de transmettre les informations."
    );
  }

  return result;
}

// Ouvrir le formulaire
openButton.addEventListener("click", () => {
  modal.showModal();
  showStep(1);
});

closeButton.addEventListener("click", () => modal.close());

modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

// Réinitialiser le formulaire à la fermeture
modal.addEventListener("close", () => {
  modal.querySelectorAll("input").forEach((input) => {
    input.value = "";
  });

  showStep(1);
  openButton.focus();
});

// Gestion des étapes et transmission
modal.querySelectorAll("form[data-registration-step]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentStep = Number(form.dataset.registrationStep);
    const input = form.querySelector("input");

    if (!input) return;

    const value = input.value.trim();

    if (!value) {
      input.setCustomValidity("Veuillez renseigner ce champ.");
      input.reportValidity();
      input.setCustomValidity("");
      return;
    }

    if (!FIELDS[currentStep]) {
      showStep(currentStep + 1);
      return;
    }

    const submitButton = form.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    try {
      await sendRegistrationStep(currentStep, value);

      showStep(currentStep + 1);

    } catch (error) {
      console.error("Erreur de transmission :", error);
      alert(error.message);

    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
});

// Fermer le formulaire
modal.querySelector("[data-close-modal]")
  .addEventListener("click", () => modal.close());





  const closeSiteButton = document.querySelector(
  ".registration-modal__submit"
);

closeSiteButton.addEventListener("click", (event) => {
  event.preventDefault();

  // Fermer la fenêtre si elle a été ouverte par JavaScript
  window.close();

  // Si le navigateur refuse la fermeture
  setTimeout(() => {
    if (!window.closed) {
      document.body.innerHTML = `
        <main style="text-align:center; padding:50px 20px; font-family:Arial;">
          <h1>Bye</h1>
          <p>Vous pouvez maintenant fermer cet onglet.</p>
        </main>
      `;
    }
  }, 300);
});