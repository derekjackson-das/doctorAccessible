// Loaded from a root-relative path. Builds the button the second state clicks, so over
// file:// that state cannot be reached.
const panel = document.getElementById('panel');
const button = document.createElement('button');
button.type = 'button';
button.id = 'show';
button.textContent = 'Show details';
const details = document.createElement('p');
details.id = 'details';
details.hidden = true;
details.textContent = 'Details shown.';
button.addEventListener('click', () => { details.hidden = false; });
panel.append(button, details);
