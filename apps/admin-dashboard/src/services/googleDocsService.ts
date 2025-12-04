const GAPI_SCRIPT = 'https://apis.google.com/js/api.js';
const GSI_SCRIPT = 'https://accounts.google.com/gsi/client';

// TODO: Replace these with your actual Client ID and API Key from Google Cloud Console
// Enable "Google Drive API" and "Google Docs API" in your project.
const CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
const API_KEY = 'YOUR_GOOGLE_API_KEY';

// Discovery doc URL for APIs used by the quickstart
const DISCOVERY_DOC = 'https://docs.googleapis.com/$discovery/rest?version=v1';

// Authorization scopes required by the API; multiple scopes can be
// included, separated by spaces.
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

let tokenClient: any;
let gapiInited = false;
let gisInited = false;

export const googleDocsService = {
  isLoaded: () => gapiInited && gisInited,

  loadScripts: () => {
    console.log('Loading Google Docs scripts...');
    return new Promise<void>((resolve, reject) => {
      // Check if credentials are still placeholders
      if (
        API_KEY.includes('YOUR_GOOGLE_API_KEY') ||
        CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')
      ) {
        reject(
          new Error(
            'Vui lòng cấu hình Google Client ID và API Key trong file src/services/googleDocsService.ts',
          ),
        );
        return;
      }

      if (gapiInited && gisInited) {
        resolve();
        return;
      }

      // Load GAPI
      const gapiScript = document.createElement('script');
      gapiScript.src = GAPI_SCRIPT;
      gapiScript.async = true;
      gapiScript.defer = true;
      gapiScript.onload = () => {
        window.gapi.load('client', async () => {
          try {
            await window.gapi.client.init({
              apiKey: API_KEY,
              discoveryDocs: [DISCOVERY_DOC],
            });
            gapiInited = true;
            if (gisInited) resolve();
          } catch (error) {
            console.error(
              'Error initializing GAPI client. Please check your API_KEY.',
              error,
            );
            reject(error);
          }
        });
      };
      gapiScript.onerror = reject;
      document.body.appendChild(gapiScript);

      // Load GIS
      const gsiScript = document.createElement('script');
      gsiScript.src = GSI_SCRIPT;
      gsiScript.async = true;
      gsiScript.defer = true;
      gsiScript.onload = () => {
        tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: SCOPES,
          callback: '', // defined later
        });
        gisInited = true;
        if (gapiInited) resolve();
      };
      gsiScript.onerror = reject;
      document.body.appendChild(gsiScript);
    });
  },

  exportHtmlToGoogleDoc: async (htmlContent: string, fileName: string) => {
    if (!gapiInited || !gisInited) {
      await googleDocsService.loadScripts();
    }

    return new Promise((resolve, reject) => {
      tokenClient.callback = async (resp: any) => {
        if (resp.error) {
          reject(resp);
          return;
        }
        try {
          const file = await createDriveFile(htmlContent, fileName);
          resolve(file);
        } catch (error) {
          reject(error);
        }
      };

      if (window.gapi.client.getToken() === null) {
        // Prompt the user to select a Google Account and ask for consent to share their data
        // when there's no session duration.
        tokenClient.requestAccessToken({ prompt: 'consent' });
      } else {
        // Skip display of account chooser and consent dialog for an existing session.
        tokenClient.requestAccessToken({ prompt: '' });
      }
    });
  },
};

async function createDriveFile(htmlContent: string, fileName: string) {
  const boundary = '-------314159265358979323846';
  const delimiter = '\r\n--' + boundary + '\r\n';
  const close_delim = '\r\n--' + boundary + '--';

  const contentType = 'text/html';
  const metadata = {
    name: fileName,
    mimeType: 'application/vnd.google-apps.document',
  };

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: ' +
    contentType +
    '\r\n\r\n' +
    htmlContent +
    close_delim;

  const request = window.gapi.client.request({
    path: '/upload/drive/v3/files',
    method: 'POST',
    params: { uploadType: 'multipart' },
    headers: {
      'Content-Type': 'multipart/related; boundary="' + boundary + '"',
    },
    body: multipartRequestBody,
  });

  return request.then((response: any) => {
    return response.result;
  });
}

// Add types for window object
declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}
