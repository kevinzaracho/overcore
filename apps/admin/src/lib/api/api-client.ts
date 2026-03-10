/**
 * API Client - Re-export from @overcore/shared with app-specific initialization
 */

import {
  initApiClient,
  ApiClientError,
  apiClient,
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  buildQueryString,
  type ApiClientOptions,
  type ApiClientConfig,
} from "@overcore/shared";

// Initialize with app's API URL
const API_BASE_URL = import.meta.env.VITE_API_URL;
initApiClient({ baseUrl: API_BASE_URL });

export {
  ApiClientError,
  apiClient,
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  buildQueryString,
  type ApiClientOptions,
  type ApiClientConfig,
};
