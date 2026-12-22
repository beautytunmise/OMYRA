const SESSION_KEY = 'omyra_demo_session'

export const authService = {
  mode: 'demo',
  getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) } catch { return null }
  },
  login({email, name = ''}) {
    const session = { email, name: name || email.split('@')[0], authenticated: true }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  },
  register({name, email}) {
    const session = { email, name, authenticated: true }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  },
  logout() {
    localStorage.removeItem(SESSION_KEY)
  },
}
