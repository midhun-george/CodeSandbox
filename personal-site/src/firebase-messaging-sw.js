importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB699gDr70lYEEtPdLpm6Y_2w_C49MM7f0",
  authDomain: "personalweb-cacff.firebaseapp.com",
  projectId: "personalweb-cacff",
  storageBucket: "personalweb-cacff.firebasestorage.app",
  messagingSenderId: "591803269111",
  appId: "1:591803269111:web:9347eccd5221e9b92b38f2",
  measurementId: "G-VXNQN32QF0"
});

const messaging = firebase.messaging();

// Handles notifications when the app is in the background
messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/assets/icons/icon-96x96.png'
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});