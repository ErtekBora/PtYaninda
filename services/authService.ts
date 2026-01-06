/**
 * Authentication Service Template
 * 
 * Handle user authentication and session management
 */

export const authService = {
  /**
   * Save user session
   */
  saveSession(userId: string): void {
    localStorage.setItem('ptyaninda_active_session_id', userId);
  },

  /**
   * Get current session
   */
  getSession(): string | null {
    return localStorage.getItem('ptyaninda_active_session_id');
  },

  /**
   * Clear user session
   */
  clearSession(): void {
    localStorage.removeItem('ptyaninda_active_session_id');
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.getSession() !== null;
  },

  /**
   * Get current user ID
   */
  getCurrentUserId(): string | null {
    return this.getSession();
  },
};
