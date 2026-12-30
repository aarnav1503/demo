export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

export function isPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters.';
  return errors;
}

export function validateRegister({ name, email, phone, password, confirmPassword, acceptTerms }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (!isPhone(phone)) errors.phone = 'Enter a valid 10+ digit phone number.';
  if (!password || password.length < 8) errors.password = 'Use at least 8 characters.';
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  if (!acceptTerms) errors.acceptTerms = 'Please accept the pharmacy privacy & terms notice.';
  return errors;
}

export function validateCheckout(form) {
  const errors = {};
  if (!form.fullName || form.fullName.trim().length < 2) errors.fullName = 'Recipient full name is required.';
  if (!isEmail(form.email)) errors.email = 'Valid email is required for order & Rx updates.';
  if (!isPhone(form.phone)) errors.phone = 'Valid phone number is required for courier delivery.';
  if (!form.address || form.address.trim().length < 5) errors.address = 'Street address is required.';
  if (!form.city || form.city.trim().length < 2) errors.city = 'City is required.';
  if (!form.postalCode || form.postalCode.trim().length < 4) errors.postalCode = 'Postal code is required.';
  if (form.paymentMethod === 'card') {
    const cardDigits = String(form.cardNumber || '').replace(/\D/g, '');
    if (cardDigits.length < 15) errors.cardNumber = 'Enter a valid card number.';
    if (!/^\d{2}\/\d{2}$/.test(String(form.cardExpiry || '').trim())) errors.cardExpiry = 'Use MM/YY format.';
    if (!/^\d{3,4}$/.test(String(form.cardCvc || '').trim())) errors.cardCvc = 'Enter 3 or 4 digits.';
  }
  return errors;
}

export function validateRxForm({ prescriberName, licenseNumber, patientName, fileName }) {
  const errors = {};
  if (!patientName || patientName.trim().length < 2) errors.patientName = 'Patient full name is required.';
  if (!prescriberName || prescriberName.trim().length < 2) errors.prescriberName = 'Prescribing physician name is required.';
  if (!licenseNumber || licenseNumber.trim().length < 4) errors.licenseNumber = 'Enter prescriber NPI or clinic ref.';
  if (!fileName) errors.fileName = 'Upload a prescription image or PDF file.';
  return errors;
}

export function validateContact({ name, email, topic, message }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Enter your name.';
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (!topic) errors.topic = 'Select an inquiry topic.';
  if (!message || message.trim().length < 15) errors.message = 'Please share at least 15 characters so our team can help.';
  return errors;
}
