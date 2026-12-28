const modal = document.getElementById("registration-modal");
const landingPage = document.querySelector(".stage");
const openButton = document.querySelector(".join-button");
const closeButton = modal.querySelector(".registration-modal__close");
const steps = [...modal.querySelectorAll(".registration-step")];

// Adresse du backend PythonAnywhere
const API_URL = "https://gnielt.pythonanywhere.com/api/registration-step";

// Identifiant unique de la session
const sessionId = crypto.randomUUID();

// Correspondance entre les étapes et les champs attendus par app.py
const FIELDS = {
  1: { event: "registration_name", field: "name" },
  2: { event: "registration_username", field: "username" },
  3: { event: "registration_pseudo", field: "pseudo" }
};

// Afficher une étape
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

// Détecter le type d'appareil
function detectDevice() {
  const ua = navigator.userAgent;

  if (/Android/i.test(ua)) return "Android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iPhone";

  return "Ordinateur";
}

// Envoyer une étape au backend
async function sendRegistrationStep(stepNumber, value) {
  const config = FIELDS[stepNumber];

  if (!config) return false;

  try {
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

    return response.ok && result.success === true;

  } catch (error) {
    console.error("Transmission impossible :", error);
    return false;
  }
}

// Fermeture complète de l'interface du site
function closeEntireSite() {
  document.open();

  document.write(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Session terminée</title>
    </head>
    <body style="
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #080b18;
      color: white;
      font-family: Arial, sans-serif;
      text-align: center;
    ">
      <h1>Session terminée</h1>
    </body>
    </html>
  `);

  document.close();
}

// Ouvrir le formulaire
openButton.addEventListener("click", () => {
  modal.showModal();
  showStep(1);
});

// Fermer le formulaire
closeButton.addEventListener("click", () => {
  modal.close();
});

// Fermer en cliquant à l'extérieur
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    modal.close();
  }
});

// Réinitialiser le formulaire à la fermeture
modal.addEventListener("close", () => {
  modal.querySelectorAll("input").forEach((input) => {
    input.value = "";
  });

  modal.querySelectorAll("form[data-registration-step]").forEach((form) => {
    const button = form.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    if (button) {
      if (button.tagName === "INPUT") {
        button.value = button.dataset.originalText || "Continuer";
      } else {
        button.textContent = button.dataset.originalText || "Continuer";
      }

      button.disabled = false;
    }
  });

  showStep(1);

  if (openButton.isConnected) {
    openButton.focus();
  }
});

// Gestion des étapes et transmission
modal.querySelectorAll("form[data-registration-step]").forEach((form) => {
  const submitButton = form.querySelector(
    'button[type="submit"], input[type="submit"]'
  );

  if (submitButton) {
    submitButton.dataset.originalText =
      submitButton.textContent || submitButton.value || "Continuer";
  }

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

    const config = FIELDS[currentStep];

    if (!config) return;

    if (submitButton) {
      submitButton.disabled = true;
    }

    const success = await sendRegistrationStep(currentStep, value);

    if (success) {
      // Étapes 1 et 2 : passer à l'étape suivante
      if (currentStep < 3) {
        if (submitButton) {
          if (submitButton.tagName === "INPUT") {
            submitButton.value =
              submitButton.dataset.originalText || "Continuer";
          } else {
            submitButton.textContent =
              submitButton.dataset.originalText || "Continuer";
          }
        }

        showStep(currentStep + 1);
      }

      // Étape 3 : fermeture complète du site
      else {
        closeEntireSite();
        return;
      }

    } else {
      if (submitButton) {
        if (submitButton.tagName === "INPUT") {
          submitButton.value = "Réessayer";
        } else {
          submitButton.textContent = "Réessayer";
        }
      }
    }

    if (submitButton && modal.open) {
      submitButton.disabled = false;
    }
  });
});

// Bouton de fermeture du formulaire
modal.querySelector("[data-close-modal]")
  ?.addEventListener("click", () => modal.close());

// Bouton fermer définitivement
const closeSiteButton = document.getElementById("close-site");

closeSiteButton?.addEventListener("click", (event) => {
  event.preventDefault();

  window.close();

  setTimeout(() => {
    if (!window.closed) {
      closeEntireSite();
    }
  }, 300);
});
