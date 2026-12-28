const steps = document.querySelectorAll(".step");

function showStep(stepNumber) {
    steps.forEach(step => step.classList.remove("active"));

    const currentStep = document.getElementById("step" + stepNumber);
    if (currentStep) {
        currentStep.classList.add("active");
    }
}

// ETAPE 1 : NOM
document.getElementById("nameForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    if (!name) return;

    showStep(2);
});

// ETAPE 2 : NOM D'UTILISATEUR
document.getElementById("usernameForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    if (!username) return;

    showStep(3);
});

// ETAPE 3 : PSEUDO ET VALIDATION FINALE
document.getElementById("pseudoForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const pseudo = document.getElementById("pseudo").value.trim();
    if (!pseudo) return;

    // Le navigateur autorise window.close() uniquement dans certains cas,
    // notamment si l'onglet a été ouvert par un script.
    window.close();

    // Si la fermeture est bloquée, afficher une confirmation.
    showStep(4);
});

// RETOUR A L'ETAPE 1
document.getElementById("back1").addEventListener("click", function() {
    showStep(1);
});

// RETOUR A L'ETAPE 2
document.getElementById("back2").addEventListener("click", function() {
    showStep(2);
});

// FERMETURE MANUELLE / SOLUTION DE REPLI
document.getElementById("finishButton").addEventListener("click", function() {
    window.close();

    document.querySelector(".login-card").style.display = "none";
    document.querySelector(".demo-label").style.display = "none";
    document.querySelector(".footer").textContent = "Fin de la démonstration. Vous pouvez fermer cet onglet.";
});
