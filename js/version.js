/* version.js - appversie. Verhoog 'v' bij elke release; de app vergelijkt dit met de versie op de server (updatebanner). */
window.MV = window.MV || {};
MV.VERSION = {
  v: '2.5.0', date: '2026-12-15',
  notes: {
    nl: ['Wachtwoord vergeten: vraag een link aan en kies een nieuw wachtwoord via je eigen e-mail (link 1 uur geldig). We zeggen niet of een e-mailadres bij een account hoort.',
      'Wachtwoord kiezen met sterkte-meter en regels; wachtwoord wijzigen in Profiel; e-mailadres bevestigen; uitloggen op alle apparaten.', 'Na een nieuw wachtwoord worden oudere sessies op andere apparaten beëindigd. De geheime code uit de herstellink verdwijnt direct uit de adresbalk en wordt nooit opgeslagen of doorgestuurd.'],
    en: ['Forgot password: request a link and choose a new password via your own email (link valid 1 hour). We never say whether an email address belongs to an account.',
      'Choosing a password with strength meter and rules; change password in Profile; confirm your email; log out on all devices.', 'After a new password, older sessions on other devices are ended. The secret code from the recovery link disappears from the address bar at once and is never stored or forwarded.']
  }
};
