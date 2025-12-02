import { AppStatus } from '../types';

const API_URL = '/api/count';

class PerlService {
  /**
   * Sends the LaTeX code to the local backend server for processing.
   */
  async runTexCount(latexContent: string, useCharCount: boolean): Promise<string> {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latex: latexContent,
          useCharCount: useCharCount,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server Error: ${response.status}`);
      }

      const data = await response.json();
      return data.output;
    } catch (error) {
      console.error('API Call failed:', error);
      throw error;
    }
  }
}

export const perlService = new PerlService();
