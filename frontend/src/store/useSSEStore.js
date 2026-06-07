import { create } from 'zustand';

export const useSSEStore = create((set, get) => {
  let eventSource = null;

  return {
    events: [],
    connected: false,
    
    connect: (token) => {
      if (eventSource) return;
      
      const protocol = window.location.protocol;
      const host = window.location.hostname;
      // In dev mode, Node API is on port 5000. 
      // If we are in production, it's served on the same host/port.
      const baseUrl = process.env.NODE_ENV === 'production' 
        ? '' 
        : `${protocol}//${host}:5000`;
        
      eventSource = new EventSource(`${baseUrl}/api/events/stream`);
      
      eventSource.onopen = () => {
        set({ connected: true });
      };

      eventSource.addEventListener('quiz_complete', (e) => {
        try {
          const data = JSON.parse(e.data);
          set((state) => ({
            events: [{ id: Math.random().toString(), type: 'quiz', ...data }, ...state.events].slice(0, 50)
          }));
        } catch (err) {
          console.error('Failed to parse SSE event data:', err);
        }
      });

      eventSource.addEventListener('scenario_complete', (e) => {
        try {
          const data = JSON.parse(e.data);
          set((state) => ({
            events: [{ id: Math.random().toString(), type: 'scenario', ...data }, ...state.events].slice(0, 50)
          }));
        } catch (err) {
          console.error('Failed to parse SSE event data:', err);
        }
      });

      eventSource.onerror = (err) => {
        console.error('SSE connection error:', err);
        set({ connected: false });
      };
    },

    disconnect: () => {
      if (eventSource) {
        eventSource.close();
        eventSource = null;
        set({ connected: false });
      }
    }
  };
});

export default useSSEStore;
