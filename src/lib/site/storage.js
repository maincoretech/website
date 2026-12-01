export function readPreference(key) {
  try {
    return localStorage.getItem('maincore:' + key);
  } catch {
    return null;
  }
}

export function writePreference(key, value) {
  try {
    localStorage.setItem('maincore:' + key, value);
  } catch {
    // The site still works when storage is unavailable.
  }
}
