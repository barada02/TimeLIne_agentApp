/**
 * Agent.ai Webhook Configuration
 * 
 * This file contains the webhook endpoints for the timeline generation agent.
 * The agent takes user input with date range (from/to) and generates an HTML timeline.
 */

export const WEBHOOK_CONFIG = {
  // Base endpoint for the agent
  AGENT_ID: '2ifov19i079eyo3t',
  WEBHOOK_ID: 'd17987d5',
  
  // Full endpoint URLs
  ASYNC_ENDPOINT: 'https://api.agent.ai/v1/agent/2ifov19i079eyo3t/webhook/d17987d5/async',
  STATUS_ENDPOINT: 'https://api.agent.ai/v1/agent/2ifov19i079eyo3t/webhook/d17987d5/status',
} as const;

export interface TimelineRequest {
  user_input: string;
  ui_from: string;
  ui_to: string;
}

export interface TimelineResponse {
  run_id: string;
}

export interface StatusResponse {
  response: string;
}

export interface ProcessingResponse {
  message: string;
}
