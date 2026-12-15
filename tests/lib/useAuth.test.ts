import { renderHook, act, cleanup, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockAuth = {
  _mock: true,
  type: 'auth',
  currentUser: null,
};

const mockSetCustomParameters = vi.fn();
const mockOnAuthStateChanged = vi.fn((_auth: any, cb: (user: any) => void) => {
  cb(null);
  return vi.fn();
});
const mockSignInWithPopup = vi.fn(() =>
  Promise.resolve({
    user: {
      uid: 'mock-uid',
      displayName: 'Test User',
      email: 'test@example.com',
      photoURL: 'https://example.com/photo.jpg',
    },
  })
);
const mockSignOut = vi.fn(() => Promise.resolve());

vi.mock('@/lib/firebase', () => ({
  getAuth: vi.fn(() => Promise.resolve(mockAuth)),
  getGoogleProvider: vi.fn(() =>
    Promise.resolve({
      setCustomParameters: mockSetCustomParameters,
    })
  ),
}));

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: mockOnAuthStateChanged,
  signInWithPopup: mockSignInWithPopup,
  signOut: mockSignOut,
  GoogleAuthProvider: class {
    setCustomParameters = mockSetCustomParameters;
  },
}));

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('resolves loading state via onAuthStateChanged', async () => {
    const { useAuth } = await import('@/lib/useAuth');
    const { result } = renderHook(() => useAuth());
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.user).toBeNull();
    expect(mockOnAuthStateChanged).toHaveBeenCalledWith(mockAuth, expect.any(Function));
  });

  it('calls signInWithPopup with select_account prompt without errors', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { useAuth } = await import('@/lib/useAuth');
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.signInWithGoogle();
    });

    expect(mockSetCustomParameters).toHaveBeenCalledWith({ prompt: 'select_account' });
    expect(mockSignInWithPopup).toHaveBeenCalledWith(mockAuth, expect.any(Object));
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('calls firebase signOut without errors', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { useAuth } = await import('@/lib/useAuth');
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.signOut();
    });

    expect(mockSignOut).toHaveBeenCalledWith(mockAuth);
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
