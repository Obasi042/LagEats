import { AppNotification } from "../types";

// In a real app, this would integrate with firebase/messaging
// import { getMessaging, onMessage } from "firebase/messaging";

type NotificationListener = (notification: AppNotification) => void;

class NotificationService {
  private listeners: NotificationListener[] = [];
  private hasPermission: boolean = false;

  constructor() {
    this.checkPermission();
  }

  private async checkPermission() {
    if ('Notification' in window && Notification.permission === 'granted') {
      this.hasPermission = true;
    }
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.log('This browser does not support desktop notification');
      return false;
    }
    
    try {
      const permission = await Notification.requestPermission();
      this.hasPermission = permission === 'granted';
      return this.hasPermission;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  subscribe(callback: NotificationListener) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  public dispatch(title: string, body: string, type: AppNotification['type'] = 'info') {
    const notification: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      body,
      type,
      timestamp: Date.now(),
    };

    // 1. Trigger Native Notification if permitted
    if (this.hasPermission) {
      try {
        new Notification(title, { body, icon: 'https://cdn-icons-png.flaticon.com/512/3448/3448609.png' });
      } catch (e) {
        // Fallback or ignore if native notifications fail
      }
    }

    // 2. Trigger In-App Notification (Toast)
    this.listeners.forEach(cb => cb(notification));
  }

  // --- Simulation Methods (Mocking Backend Events) ---

  simulateOrderTracking() {
    this.dispatch('Order Confirmed', 'Your order has been placed successfully!', 'success');

    setTimeout(() => {
      this.dispatch('Order Preparing', 'Chef Tunde is preparing your Jollof Rice now. 👨‍🍳', 'info');
    }, 5000);

    setTimeout(() => {
      this.dispatch('Out for Delivery', 'Musa is on the way with your order! 🏍️', 'info');
    }, 12000);

    setTimeout(() => {
      this.dispatch('Arriving Soon', 'Your driver is 2 minutes away. Please get ready!', 'alert');
    }, 20000);

    setTimeout(() => {
      this.dispatch('Delivered', 'Enjoy your meal! Please rate the chef.', 'success');
    }, 28000);
  }

  simulateLivePromo() {
    // Randomly suggest a live stream
    this.dispatch(
      'Chef Nkechi is LIVE! 🔥', 
      'Tune in to "Secrets of Egusi Soup" and get 15% off ingredients!', 
      'promo'
    );
  }
}

export const notificationService = new NotificationService();