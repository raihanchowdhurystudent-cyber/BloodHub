/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');

// Replace placeholders with your own web app configuration if enabling background push notifications.
const messagingConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.firebasestorage.app',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_WEB_APP_ID',
};

if (messagingConfig.apiKey && !messagingConfig.apiKey.startsWith('YOUR_')) {
  firebase.initializeApp(messagingConfig);

  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || 'BloodHub Emergency Alert';
    const options = {
      body: payload.notification?.body || 'Urgent blood requirement reported nearby.',
      tag: 'bloodhub-urgent',
    };
    self.registration.showNotification(title, options);
  });
}
