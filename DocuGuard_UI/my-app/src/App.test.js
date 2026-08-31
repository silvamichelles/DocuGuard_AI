/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DocuGuard AI — Comprehensive Test Suite
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Coverage Map (every pipeline in App.js):
 *
 *   1. Initial Render & Branding
 *   2. Navigation Tab Switching  (Sign In ↔ Create Account)
 *   3. Login Flow                (form → dashboard)
 *   4. Register Flow             (form → redirects to login)
 *   5. Logout Flow               (dashboard → login, state reset)
 *   6. Dark Mode Toggle          (class on <html>)
 *   7. Sidebar Open / Close
 *   8. File Selection & Preview  (file input → preview image)
 *   9. File Reset                (clear selected file)
 *  10. Upload / Predict — Authentic result   (mocked fetch)
 *  11. Upload / Predict — Tampered result    (mocked fetch)
 *  12. Upload / Predict — Server Error       (mocked fetch rejection)
 *  13. "Scan Another" Reset after result
 *  14. formatFileSize Utility    (0, bytes, KB, MB)
 *  15. No-file guard on upload   (handleUpload early-return)
 *  16. Sidebar backdrop click close
 *  17. Logo click navigates home
 *  18. Upload Loading State
 *  19. Fetch Payload Integrity
 *  20. Full End-to-End Pipeline
 *
 * All network calls are mocked via jest global fetch.
 * All tests are deterministic and non-flaky.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import App from './App';

// ─── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Creates a mock File object that behaves like a real browser File.
 */
function createMockFile(name = 'test-doc.png', size = 2048, type = 'image/png') {
  const content = new Uint8Array(size);
  const file = new File([content], name, { type });
  return file;
}

/**
 * Finds the hamburger menu button by its SVG path.
 */
function findHamburgerButton() {
  const allButtons = screen.getAllByRole('button');
  return allButtons.find(btn => btn.querySelector('svg path[d*="M4 6h16"]'));
}

/**
 * Finds the dark mode toggle button (moon icon when light mode).
 */
function findDarkModeButton() {
  const allButtons = screen.getAllByRole('button');
  return allButtons.find(btn => btn.querySelector('svg path[d*="20.354"]'));
}

/**
 * Finds the sun icon button (when dark mode is ON).
 */
function findSunButton() {
  const allButtons = screen.getAllByRole('button');
  return allButtons.find(btn => btn.querySelector('svg path[d*="M12 3v1"]'));
}

/**
 * Finds the sidebar close (X) button — inside the sidebar panel.
 */
function findSidebarCloseButton() {
  // The sidebar close button is the one inside the sidebar panel (class contains "fixed top-0 left-0")
  const sidebarPanel = document.querySelector('div[class*="fixed"][class*="left-0"][class*="h-full"]');
  if (!sidebarPanel) return null;
  const buttons = sidebarPanel.querySelectorAll('button');
  return Array.from(buttons).find(btn => btn.querySelector('svg path[d*="M6 18L18 6"]'));
}

/**
 * Finds the file-remove (X) button — inside the main content area (not in sidebar).
 * This button uses the same X icon SVG, but it's within the <main> content.
 */
function findFileRemoveButton() {
  const mainContent = document.querySelector('main');
  if (!mainContent) return null;
  const buttons = mainContent.querySelectorAll('button');
  return Array.from(buttons).find(btn => btn.querySelector('svg path[d*="M6 18L18 6"]'));
}

/**
 * Logs in by filling the login form and clicking the submit button.
 * Uses within(form) to scope the submit button query and avoid
 * the duplicate "Sign In" text issue (nav bar vs form).
 */
async function loginHelper() {
  const emailInput = screen.getByPlaceholderText('admin@docuguard.com');
  const passwordInput = screen.getByPlaceholderText('••••••••');

  const form = emailInput.closest('form');
  const submitBtn = within(form).getByRole('button', { name: /sign in/i });

  await userEvent.type(emailInput, 'admin@docuguard.com');
  await userEvent.type(passwordInput, 'Password123!');
  fireEvent.click(submitBtn);
}

/**
 * After a prediction result, checks for the result text in the main content area.
 * The sidebar has "Authentic" and "Tampered" in its recent activity — so we
 * scope to the <main> element to get the actual analysis result.
 */
function getResultTextInMain(text) {
  const mainContent = document.querySelector('main');
  const resultEl = within(mainContent).getByText(text, { selector: 'p.text-xl' });
  return resultEl;
}

/**
 * Mocks URL.createObjectURL since jsdom doesn't support it.
 */
beforeAll(() => {
  global.URL.createObjectURL = jest.fn(() => 'blob:http://localhost/mock-preview');
  global.URL.revokeObjectURL = jest.fn();
});

afterAll(() => {
  delete global.URL.createObjectURL;
  delete global.URL.revokeObjectURL;
});

beforeEach(() => {
  global.fetch = jest.fn();
  document.documentElement.classList.remove('dark');
});

afterEach(() => {
  jest.restoreAllMocks();
});

// ═══════════════════════════════════════════════════════════════════════════════
// 1. INITIAL RENDER & BRANDING
// ═══════════════════════════════════════════════════════════════════════════════

describe('1 — Initial Render & Branding', () => {
  test('renders the DocuGuard AI brand name', () => {
    render(<App />);
    expect(screen.getByText('DocuGuard AI')).toBeInTheDocument();
  });

  test('shows login form by default (not dashboard)', () => {
    render(<App />);
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    expect(screen.queryByText('AI Document Verification')).not.toBeInTheDocument();
  });

  test('shows Sign In and Create Account nav buttons', () => {
    render(<App />);
    const signInButtons = screen.getAllByText(/sign in/i);
    expect(signInButtons.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Create Account')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. NAVIGATION TAB SWITCHING
// ═══════════════════════════════════════════════════════════════════════════════

describe('2 — Navigation Tab Switching', () => {
  test('clicking Create Account shows registration form', () => {
    render(<App />);
    const navButtons = screen.getAllByRole('button', { name: /create account/i });
    fireEvent.click(navButtons[0]);
    expect(screen.getByText('Create an Account')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('John Doe')).toBeInTheDocument();
  });

  test('clicking Sign In from register goes back to login', () => {
    render(<App />);
    const navButtons = screen.getAllByRole('button', { name: /create account/i });
    fireEvent.click(navButtons[0]);
    expect(screen.getByText('Create an Account')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Sign In'));
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. LOGIN FLOW
// ═══════════════════════════════════════════════════════════════════════════════

describe('3 — Login Flow', () => {
  test('submitting login form shows dashboard scanner view', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.getByText('AI Document Verification')).toBeInTheDocument();
    expect(screen.getByText(/upload a scanned document/i)).toBeInTheDocument();
    expect(screen.queryByText('Welcome Back')).not.toBeInTheDocument();
  });

  test('login hides the Sign In / Create Account nav buttons', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.queryByText('Create Account')).not.toBeInTheDocument();
  });

  test('hamburger menu button appears after login', async () => {
    render(<App />);
    await loginHelper();

    const hamburger = findHamburgerButton();
    expect(hamburger).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. REGISTER FLOW
// ═══════════════════════════════════════════════════════════════════════════════

describe('4 — Register Flow', () => {
  test('submitting register form redirects to login view', async () => {
    render(<App />);
    const navButtons = screen.getAllByRole('button', { name: /create account/i });
    fireEvent.click(navButtons[0]);
    expect(screen.getByText('Create an Account')).toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText('John Doe'), 'Test User');
    await userEvent.type(screen.getByPlaceholderText('you@company.com'), 'test@test.com');
    await userEvent.type(screen.getByPlaceholderText('Create a strong password'), 'Secure123!');

    const registerForm = screen.getByPlaceholderText('John Doe').closest('form');
    const formSubmitBtn = within(registerForm).getByRole('button', { name: /create account/i });
    fireEvent.click(formSubmitBtn);

    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. LOGOUT FLOW
// ═══════════════════════════════════════════════════════════════════════════════

describe('5 — Logout Flow', () => {
  test('sign out from sidebar returns to login and resets state', async () => {
    render(<App />);
    await loginHelper();

    const hamburger = findHamburgerButton();
    fireEvent.click(hamburger);

    fireEvent.click(screen.getByText('Sign Out'));

    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    expect(screen.queryByText('AI Document Verification')).not.toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. DARK MODE TOGGLE
// ═══════════════════════════════════════════════════════════════════════════════

describe('6 — Dark Mode Toggle', () => {
  test('toggling dark mode adds "dark" class to <html>', () => {
    render(<App />);

    const darkModeBtn = findDarkModeButton();
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(darkModeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  test('toggling dark mode twice removes "dark" class', () => {
    render(<App />);

    const darkModeBtn = findDarkModeButton();

    fireEvent.click(darkModeBtn); // ON
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const sunBtn = findSunButton();
    fireEvent.click(sunBtn); // OFF
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. SIDEBAR OPEN / CLOSE
// ═══════════════════════════════════════════════════════════════════════════════

describe('7 — Sidebar Open / Close', () => {
  test('sidebar is hidden by default (translated off-screen)', async () => {
    render(<App />);
    await loginHelper();

    const workspace = screen.getByText('Workspace');
    const sidebarPanel = workspace.closest('div[class*="fixed"]');
    expect(sidebarPanel.className).toContain('-translate-x-full');
  });

  test('clicking hamburger opens sidebar (removes -translate-x-full)', async () => {
    render(<App />);
    await loginHelper();

    const hamburger = findHamburgerButton();
    fireEvent.click(hamburger);

    const workspace = screen.getByText('Workspace');
    const sidebarPanel = workspace.closest('div[class*="fixed"]');
    expect(sidebarPanel.className).toContain('translate-x-0');
    expect(sidebarPanel.className).not.toContain('-translate-x-full');
  });

  test('clicking close button in sidebar hides it', async () => {
    render(<App />);
    await loginHelper();

    const hamburger = findHamburgerButton();
    fireEvent.click(hamburger);

    const closeBtn = findSidebarCloseButton();
    fireEvent.click(closeBtn);

    const workspace = screen.getByText('Workspace');
    const sidebarPanel = workspace.closest('div[class*="fixed"]');
    expect(sidebarPanel.className).toContain('-translate-x-full');
  });

  test('sidebar displays user profile section with "Admin User"', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.getByText('Pro Plan')).toBeInTheDocument();
  });

  test('sidebar displays analytics: Total Scans and Fakes Detected', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.getByText('1,248')).toBeInTheDocument();
    expect(screen.getByText('Total Scans')).toBeInTheDocument();
    expect(screen.getByText('84')).toBeInTheDocument();
    expect(screen.getByText('Fakes Detected')).toBeInTheDocument();
  });

  test('sidebar shows Recent Activity entries', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.getByText('invoice_55.pdf')).toBeInTheDocument();
    expect(screen.getByText('id_card_edit.png')).toBeInTheDocument();
  });

  test('sidebar shows developer settings with API key', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.getByText('Live API Key')).toBeInTheDocument();
    expect(screen.getByText('sk_live_••••••••')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. FILE SELECTION & PREVIEW
// ═══════════════════════════════════════════════════════════════════════════════

describe('8 — File Selection & Preview', () => {
  test('selecting a file shows file name and preview image', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('passport_scan.png', 4096, 'image/png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    expect(screen.getByText('passport_scan.png')).toBeInTheDocument();
    await waitFor(() => {
      const previewImg = screen.getByAltText('Document Preview');
      expect(previewImg).toBeInTheDocument();
    });
    // Verify URL.createObjectURL was called with the file
    expect(global.URL.createObjectURL).toHaveBeenCalledWith(mockFile);
  });

  test('selecting a file shows the file size', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('doc.png', 1024, 'image/png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    expect(screen.getByText('1 KB')).toBeInTheDocument();
  });

  test('selecting a file shows Analyze Document button', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile();

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    expect(screen.getByText('Analyze Document')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 9. FILE RESET (before analysis)
// ═══════════════════════════════════════════════════════════════════════════════

describe('9 — File Reset', () => {
  test('clicking X button removes selected file and returns to upload area', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('report.png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    expect(screen.getByText('report.png')).toBeInTheDocument();

    // Find the file-remove X button scoped to <main>
    const resetBtn = findFileRemoveButton();
    expect(resetBtn).toBeTruthy();
    fireEvent.click(resetBtn);

    expect(screen.queryByText('report.png')).not.toBeInTheDocument();
    expect(screen.getByText(/click to upload/i)).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 10. UPLOAD / PREDICT — AUTHENTIC RESULT
// ═══════════════════════════════════════════════════════════════════════════════

describe('10 — Upload & Predict: Authentic', () => {
  test('predicting an authentic document shows Authentic result in main area', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ result: 'Authentic' }),
      })
    );

    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('genuine_doc.png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    const analyzeBtn = screen.getByText('Analyze Document');
    await act(async () => {
      fireEvent.click(analyzeBtn);
    });

    // "Authentic" appears in both sidebar recent activity and result area
    // Use getAllByText and check at least 2 (sidebar + result)
    await waitFor(() => {
      const matches = screen.getAllByText('Authentic');
      // There should be at least 2: one in sidebar history, one in result
      expect(matches.length).toBeGreaterThanOrEqual(2);
    });

    expect(screen.getByText('Analysis Result')).toBeInTheDocument();
    expect(screen.getByText('Scan Another Document')).toBeInTheDocument();

    // Verify fetch was called correctly
    expect(global.fetch).toHaveBeenCalledWith(
      'http://127.0.0.1:5000/predict',
      expect.objectContaining({
        method: 'POST',
      })
    );
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 11. UPLOAD / PREDICT — TAMPERED RESULT
// ═══════════════════════════════════════════════════════════════════════════════

describe('11 — Upload & Predict: Tampered', () => {
  test('predicting a tampered document shows Tampered result in main area', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ result: 'Tampered' }),
      })
    );

    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('forged_id.png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Analyze Document'));
    });

    // "Tampered" appears in both sidebar recent activity and result area
    await waitFor(() => {
      const matches = screen.getAllByText('Tampered');
      expect(matches.length).toBeGreaterThanOrEqual(2);
    });

    expect(screen.getByText('Analysis Result')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 12. UPLOAD / PREDICT — SERVER ERROR
// ═══════════════════════════════════════════════════════════════════════════════

describe('12 — Upload & Predict: Server Error', () => {
  test('network failure shows "Error Connecting to Server"', async () => {
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('Network failure'))
    );

    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('test.png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Analyze Document'));
    });

    await waitFor(() => {
      expect(screen.getByText('Error Connecting to Server')).toBeInTheDocument();
    });

    consoleSpy.mockRestore();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 13. "SCAN ANOTHER" RESET AFTER RESULT
// ═══════════════════════════════════════════════════════════════════════════════

describe('13 — Scan Another Document (post-result reset)', () => {
  test('clicking "Scan Another Document" resets to the upload area', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ result: 'Authentic' }),
      })
    );

    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('receipt.png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Analyze Document'));
    });

    await waitFor(() => {
      const matches = screen.getAllByText('Authentic');
      expect(matches.length).toBeGreaterThanOrEqual(2);
    });

    // Click "Scan Another Document"
    fireEvent.click(screen.getByText('Scan Another Document'));

    // Should be back to the drag-and-drop upload area
    expect(screen.getByText(/click to upload/i)).toBeInTheDocument();
    // The result "Authentic" in <main> should be gone, only sidebar one remains
    const remaining = screen.getAllByText('Authentic');
    expect(remaining.length).toBe(1); // only sidebar entry
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 14. formatFileSize UTILITY
// ═══════════════════════════════════════════════════════════════════════════════

describe('14 — formatFileSize Utility (via rendered output)', () => {
  test('0-byte file shows "0 Bytes"', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const emptyFile = new File([], 'empty.png', { type: 'image/png' });

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [emptyFile] } });
    });

    expect(screen.getByText('0 Bytes')).toBeInTheDocument();
  });

  test('500-byte file shows "500 Bytes"', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const smallFile = createMockFile('tiny.png', 500);

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [smallFile] } });
    });

    expect(screen.getByText('500 Bytes')).toBeInTheDocument();
  });

  test('1 MB file shows "1 MB"', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const bigFile = createMockFile('large.png', 1048576);

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [bigFile] } });
    });

    expect(screen.getByText('1 MB')).toBeInTheDocument();
  });

  test('1536 bytes shows "1.5 KB"', async () => {
    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const file = createMockFile('mid.png', 1536);

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [file] } });
    });

    expect(screen.getByText('1.5 KB')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 15. NO-FILE GUARD ON UPLOAD
// ═══════════════════════════════════════════════════════════════════════════════

describe('15 — No-file guard on upload', () => {
  test('when no file is selected, the upload area is shown (no analyze button)', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.queryByText('Analyze Document')).not.toBeInTheDocument();
    expect(screen.getByText(/click to upload/i)).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 16. SIDEBAR BACKDROP CLICK CLOSE
// ═══════════════════════════════════════════════════════════════════════════════

describe('16 — Sidebar Backdrop Click', () => {
  test('clicking the backdrop overlay closes the sidebar', async () => {
    render(<App />);
    await loginHelper();

    const hamburger = findHamburgerButton();
    fireEvent.click(hamburger);

    const workspace = screen.getByText('Workspace');
    const sidebarPanel = workspace.closest('div[class*="fixed"]');
    expect(sidebarPanel.className).toContain('translate-x-0');

    const backdrop = document.querySelector('.backdrop-blur-sm');
    expect(backdrop).toBeTruthy();
    fireEvent.click(backdrop);

    expect(sidebarPanel.className).toContain('-translate-x-full');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 17. LOGO CLICK NAVIGATES HOME
// ═══════════════════════════════════════════════════════════════════════════════

describe('17 — Logo Click Navigation', () => {
  test('clicking the DocuGuard AI logo when logged in stays on dashboard', async () => {
    render(<App />);
    await loginHelper();

    expect(screen.getByText('AI Document Verification')).toBeInTheDocument();

    fireEvent.click(screen.getByText('DocuGuard AI'));

    expect(screen.getByText('AI Document Verification')).toBeInTheDocument();
  });

  test('clicking the DocuGuard AI logo when logged out shows login', () => {
    render(<App />);

    const navButtons = screen.getAllByRole('button', { name: /create account/i });
    fireEvent.click(navButtons[0]);
    expect(screen.getByText('Create an Account')).toBeInTheDocument();

    fireEvent.click(screen.getByText('DocuGuard AI'));
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 18. UPLOAD LOADING STATE
// ═══════════════════════════════════════════════════════════════════════════════

describe('18 — Upload Loading State', () => {
  test('shows "Analyzing Document..." text during upload', async () => {
    let resolveFetch;
    global.fetch = jest.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('scan.png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Analyze Document'));
    });

    expect(screen.getByText('Analyzing Document...')).toBeInTheDocument();

    // Clean up: resolve the pending fetch
    await act(async () => {
      resolveFetch({
        json: () => Promise.resolve({ result: 'Authentic' }),
      });
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 19. FETCH PAYLOAD INTEGRITY
// ═══════════════════════════════════════════════════════════════════════════════

describe('19 — Fetch Payload Integrity', () => {
  test('fetch sends FormData with the correct file under key "file"', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ result: 'Authentic' }),
      })
    );

    render(<App />);
    await loginHelper();

    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('invoice.png', 8192, 'image/png');

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Analyze Document'));
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe('http://127.0.0.1:5000/predict');
    expect(options.method).toBe('POST');
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.get('file')).toBeInstanceOf(File);
    expect(options.body.get('file').name).toBe('invoice.png');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 20. FULL END-TO-END PIPELINE
// ═══════════════════════════════════════════════════════════════════════════════

describe('20 — Full End-to-End Pipeline', () => {
  test('complete flow: login → upload → analyze → result → scan another → logout', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ result: 'Tampered' }),
      })
    );

    render(<App />);

    // Step 1: Login
    await loginHelper();
    expect(screen.getByText('AI Document Verification')).toBeInTheDocument();

    // Step 2: Upload a file
    const fileInput = document.querySelector('input[type="file"]');
    const mockFile = createMockFile('suspicious_doc.png', 2048);

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [mockFile] } });
    });
    expect(screen.getByText('suspicious_doc.png')).toBeInTheDocument();

    // Step 3: Analyze
    await act(async () => {
      fireEvent.click(screen.getByText('Analyze Document'));
    });

    // "Tampered" appears twice: sidebar + result
    await waitFor(() => {
      const matches = screen.getAllByText('Tampered');
      expect(matches.length).toBeGreaterThanOrEqual(2);
    });
    expect(screen.getByText('Analysis Result')).toBeInTheDocument();

    // Step 4: Scan Another
    fireEvent.click(screen.getByText('Scan Another Document'));
    expect(screen.getByText(/click to upload/i)).toBeInTheDocument();

    // Step 5: Logout
    const hamburger = findHamburgerButton();
    fireEvent.click(hamburger);

    fireEvent.click(screen.getByText('Sign Out'));
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
  });
});
