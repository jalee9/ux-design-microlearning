/*
   Small JavaScript enhancements keep the demo interactive without requiring
   a server or database. This makes the project easy to host on GitHub Pages.
*/
const form = document.querySelector('#registration-form');
const calendarButton = document.querySelector('#calendar-button');
const calendarMessage = document.querySelector('#calendar-message');

// URLSearchParams reads values from the query string (the part of the URL after "?").
const params = new URLSearchParams(window.location.search);
const isUpdate = params.get('mode') === 'update';

if (form && isUpdate) {
  // UX TEACHING NOTE:
  // "Manage Registration" reuses the registration form, but a user who is already
  // registered is not registering again. Matching the heading and button label to
  // the user's actual goal avoids the worry of creating a duplicate registration.
  document.querySelector('.eyebrow').textContent = 'Update Registration';
  document.querySelector('h1').textContent = 'Update Your Registration Details';
  document.querySelector('.form-submit').textContent = 'Save Changes';
  document.title = 'Update Registration | Faculty Development';
}

if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    window.location.href = isUpdate ? 'confirmation.html?updated=1' : 'confirmation.html';
  });
}

if (calendarMessage && params.get('updated') === '1') {
  // Feedback confirms the change was saved, using the existing live region so
  // screen readers announce it too.
  calendarMessage.textContent = 'Your registration details have been updated.';
}

if (calendarButton && calendarMessage) {
  calendarButton.addEventListener('click', () => {
    // A real application might generate an .ics file or connect to a calendar API.
    // For this static teaching demo, feedback confirms what the action would do.
    calendarMessage.textContent = 'Workshop details are ready to add to your calendar.';
  });
}
