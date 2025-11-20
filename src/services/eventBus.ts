/**
 * Lightweight Event Bus for cross-component communication
 * Used for triggering data refreshes across screens without tight coupling
 */

type EventCallback = () => void;

class EventBus {
  private listeners: Map<string, Set<EventCallback>> = new Map();

  /**
   * Subscribe to an event
   */
  on(event: string, callback: EventCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    
    this.listeners.get(event)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  /**
   * Emit an event to all subscribers
   */
  emit(event: string): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback());
    }
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event: string): void {
    this.listeners.delete(event);
  }
}

// Singleton instance
const eventBus = new EventBus();

// Helper functions for common events
export const emitProductsRefresh = () => eventBus.emit('products:refresh');
export const onProductsRefresh = (callback: EventCallback) => eventBus.on('products:refresh', callback);

export default eventBus;
