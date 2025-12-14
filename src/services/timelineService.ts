import { WEBHOOK_CONFIG } from '../config/webhook';
import type { 
  TimelineRequest, 
  TimelineResponse, 
  StatusResponse
} from '../config/webhook';

/**
 * Service for interacting with the timeline generation agent
 */
export class TimelineService {
  /**
   * Initiates a timeline generation request
   */
  static async generateTimeline(
    userInput: string,
    dateFrom: string,
    dateTo: string
  ): Promise<string> {
    const requestBody: TimelineRequest = {
      user_input: userInput,
      ui_from: dateFrom,
      ui_to: dateTo,
    };

    try {
      const response = await fetch(WEBHOOK_CONFIG.ASYNC_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Failed to initiate timeline generation: ${response.statusText}`);
      }

      const data: TimelineResponse = await response.json();
      return data.run_id;
    } catch (error) {
      console.error('Error generating timeline:', error);
      throw error;
    }
  }

  /**
   * Polls the status of a timeline generation request
   */
  static async checkStatus(runId: string): Promise<string | null> {
    try {
      const response = await fetch(
        `${WEBHOOK_CONFIG.STATUS_ENDPOINT}/${runId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 204) {
        // Still processing
        return null;
      }

      if (response.status === 200) {
        const data: StatusResponse = await response.json();
        return data.response;
      }

      throw new Error(`Unexpected status code: ${response.status}`);
    } catch (error) {
      console.error('Error checking status:', error);
      throw error;
    }
  }

  /**
   * Polls the status endpoint until the timeline is ready
   */
  static async pollUntilComplete(
    runId: string,
    onProgress?: () => void,
    maxAttempts: number = 60,
    intervalMs: number = 2000
  ): Promise<string> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const result = await this.checkStatus(runId);
      
      if (result !== null) {
        return result;
      }

      if (onProgress) {
        onProgress();
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error('Timeline generation timed out');
  }
}
