import { create } from 'zustand';

export const useNotificationStore = create((set) => ({
  notifications: [
    { id: '1', title: 'Welcome to BioSafe Academy v2!', message: 'Explore the new ML-powered risk classifier and branching scenario simulator.', read: false, timestamp: new Date().toISOString() },
    { id: '2', title: 'New Module Unlocked', message: 'You have completed the prerequisite BSL-1 assessments and unlocked BSL-2 training.', read: true, timestamp: new Date(Date.now() - 3600000 * 24).toISOString() }
  ],
  unreadCount: 1,

  addNotification: (title, message) => {
    set((state) => {
      const newNotif = {
        id: Math.random().toString(),
        title,
        message,
        read: false,
        timestamp: new Date().toISOString()
      };
      return {
        notifications: [newNotif, ...state.notifications],
        unreadCount: state.unreadCount + 1
      };
    });
  },

  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map(n => ({ ...n, read: true })),
      unreadCount: 0
    }));
  },

  clearAll: () => {
    set({ notifications: [], unreadCount: 0 });
  }
}));

export default useNotificationStore;
