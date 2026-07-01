document.addEventListener('DOMContentLoaded', () => {
  initMultiStepBooking();
});

function initMultiStepBooking() {
  const steps = document.querySelectorAll('.form-step');
  const stepNodes = document.querySelectorAll('.step-node');
  const nextButtons = document.querySelectorAll('.btn-next');
  const backButtons = document.querySelectorAll('.btn-back');
  const form = document.getElementById('booking-form');
  const successView = document.getElementById('booking-success-view');
  
  let currentStep = 0;
  
  if (steps.length === 0) return;

  // --- Step 1: Handle Service Selection (Option Boxes) ---
  const optionBoxes = document.querySelectorAll('.option-box');
  const hiddenServiceInput = document.getElementById('selected-service');

  optionBoxes.forEach(box => {
    box.addEventListener('click', () => {
      // Toggle selected class
      optionBoxes.forEach(b => b.classList.remove('selected'));
      box.classList.add('selected');
      
      // Update hidden input value
      const serviceVal = box.getAttribute('data-value');
      hiddenServiceInput.value = serviceVal;

      // Hide error if selected
      hideError(null, document.getElementById('service-error'));
    });
  });

  // --- Validation UI Helpers ---
  function showError(inputEl, errorEl, message) {
    if (inputEl) inputEl.classList.add('error');
    if (errorEl) {
      if (message) errorEl.textContent = message;
      errorEl.classList.add('active');
    }
  }

  function hideError(inputEl, errorEl) {
    if (inputEl) inputEl.classList.remove('error');
    if (errorEl) errorEl.classList.remove('active');
  }

  // --- Clear errors dynamically on input ---
  const nameInput = document.getElementById('client-name');
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      if (nameInput.value.trim()) {
        hideError(nameInput, document.getElementById('name-error'));
      }
    });
  }

  const phoneInput = document.getElementById('client-phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      const cleanPhone = phoneInput.value.trim().replace(/\D/g, '');
      if (cleanPhone.length >= 10) {
        hideError(phoneInput, document.getElementById('phone-error'));
      }
    });
  }

  const dateInput = document.getElementById('booking-date');
  if (dateInput) {
    dateInput.addEventListener('change', () => {
      if (dateInput.value) {
        const parts = dateInput.value.split('-');
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const selectedDate = new Date(year, month, day);
        if (selectedDate.getDay() !== 0) {
          hideError(dateInput, document.getElementById('date-error'));
        }
      }
    });
  }

  const timeSelect = document.getElementById('booking-time');
  if (timeSelect) {
    timeSelect.addEventListener('change', () => {
      if (timeSelect.value) {
        hideError(timeSelect, document.getElementById('time-error'));
      }
    });
  }

  // --- Navigation Controls ---
  nextButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (validateStep(currentStep)) {
        goToStep(currentStep + 1);
      }
    });
  });

  backButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      goToStep(currentStep - 1);
    });
  });

  function goToStep(stepIndex) {
    if (stepIndex < 0 || stepIndex >= steps.length) return;

    // Transition steps view
    steps[currentStep].classList.remove('active');
    steps[stepIndex].classList.add('active');
    
    // Update Stepper Nodes UI
    stepNodes.forEach((node, idx) => {
      if (idx === stepIndex) {
        node.className = 'step-node active';
      } else if (idx < stepIndex) {
        node.className = 'step-node completed';
      } else {
        node.className = 'step-node';
      }
    });

    currentStep = stepIndex;
  }

  // --- Validate Form Fields Per Step ---
  function validateStep(stepIndex) {
    let isValid = true;

    if (stepIndex === 0) {
      // Validate service selection
      const serviceError = document.getElementById('service-error');
      if (!hiddenServiceInput.value) {
        showError(null, serviceError);
        isValid = false;
      } else {
        hideError(null, serviceError);
      }
    } else if (stepIndex === 1) {
      // Validate client info
      const name = document.getElementById('client-name');
      const phone = document.getElementById('client-phone');
      const nameError = document.getElementById('name-error');
      const phoneError = document.getElementById('phone-error');
      
      if (!name.value.trim()) {
        showError(name, nameError);
        isValid = false;
      } else {
        hideError(name, nameError);
      }

      const cleanPhone = phone.value.trim().replace(/\D/g, '');
      if (!phone.value.trim() || cleanPhone.length < 10) {
        showError(phone, phoneError);
        isValid = false;
      } else {
        hideError(phone, phoneError);
      }
    } else if (stepIndex === 2) {
      // Validate date & time
      const date = document.getElementById('booking-date');
      const time = document.getElementById('booking-time');
      const dateError = document.getElementById('date-error');
      const timeError = document.getElementById('time-error');

      if (!date.value) {
        showError(date, dateError, "Please select an appointment date.");
        isValid = false;
      } else {
        // Date parsing: parts split to avoid time-zone conversion off-by-one errors
        const parts = date.value.split('-');
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const selectedDate = new Date(year, month, day);

        if (selectedDate.getDay() === 0) {
          showError(date, dateError, "The clinic is closed on Sundays. Please select a Monday to Saturday slot.");
          isValid = false;
        } else {
          hideError(date, dateError);
        }
      }

      if (!time.value) {
        showError(time, timeError);
        isValid = false;
      } else {
        hideError(time, timeError);
      }
    }

    return isValid;
  }

  // --- Final Form Submission ---
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      if (validateStep(currentStep)) {
        // Collect form data
        const service = hiddenServiceInput.value;
        const name = document.getElementById('client-name').value;
        const phone = document.getElementById('client-phone').value;
        const date = document.getElementById('booking-date').value;
        const time = document.getElementById('booking-time').value;

        // Hide form card contents, show success card view
        form.style.display = 'none';
        successView.style.display = 'block';

        // Set WhatsApp message details dynamically
        const whatsappBtn = document.getElementById('whatsapp-confirm-btn');
        if (whatsappBtn) {
          const messageText = `Hi CosmiQ Clinic, I would like to confirm my consultation.
- *Name:* ${name}
- *Service:* ${service}
- *Preferred Date:* ${date}
- *Preferred Time:* ${time}
- *Phone:* ${phone}`;

          const encodedMessage = encodeURIComponent(messageText);
          whatsappBtn.href = `https://wa.me/919045166924?text=${encodedMessage}`;
        }
      }
    });
  }
}
