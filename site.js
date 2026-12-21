/* Preserve links to the contact section on the old one-page portfolio. */
function legacyContact() {
  if (location.hash === '#contact' && !document.body.classList.contains('contact-page')) {
    location.replace('contact.html');
    return true;
  }
  return false;
}

const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const smallScreen = window.matchMedia('(max-width: 48rem)');
const setMenu = open => {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
  navigation.classList.toggle('is-open', open);
};
toggle.hidden = false;
navigation.classList.add('collapsible');
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.masthead')) setMenu(false);
});
smallScreen.addEventListener('change', () => setMenu(false));
window.addEventListener('pageshow', () => setMenu(false));

function followAnchor() {
  if (legacyContact()) return;
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.tagName === 'DETAILS') {
    target.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  }
}
window.addEventListener('hashchange', followAnchor);
followAnchor();

const sections = Array.from(document.querySelectorAll('main > section[id]'));
if (sections.length) {
  const updateNavigation = () => {
    const current = sections.filter(section => section.getBoundingClientRect().top <= 135).pop() || sections[0];
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    const id = atBottom ? sections[sections.length - 1].id : current.id;
    for (const item of navigation.querySelectorAll('a[href^="#"]')) {
      if (item.hash === '#' + id) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    }
  };
  let queued = false;
  const requestUpdate = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { updateNavigation(); queued = false; });
  };
  window.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', requestUpdate);
  document.addEventListener('toggle', requestUpdate, true);
  updateNavigation();
}

const copy = document.querySelector('.copy');
if (copy && navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  const status = document.querySelector('#copy-result');
  let reset;
  copy.addEventListener('click', async () => {
    const address = document.querySelector('.email');
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copy.textContent = 'Copied';
      status.textContent = 'Email address copied.';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      status.textContent = 'Address selected. Use your device’s Copy command.';
      status.classList.remove('sr-only');
    }
    reset = setTimeout(() => {
      copy.textContent = 'Copy';
      status.textContent = '';
      status.classList.add('sr-only');
    }, 3000);
  });
}
