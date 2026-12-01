// App lock + privacy screen (NFR3). Health data lives only on this phone, so the
// phone's own lock is the main access control; this adds a second one for
// shared or handed-over devices (a caregiver's phone, a ward tablet).
//  - appLock: Face ID / fingerprint / device passcode on open and after 60 s away
//  - secureScreen: block screenshots/recording and hide the app-switcher preview
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as ScreenCapture from 'expo-screen-capture';
import { useApp } from '../state/AppState';
import { Button, P, Text } from './ui';
import { LockKeyIcon } from './icons';
import { colors, family, space } from '../theme';

const RELOCK_AFTER_MS = 60_000;
export const lockSupported = Platform.OS !== 'web';

/** Ask for biometrics or the device passcode. Resolves true on success. */
export async function authenticate(reason = 'Unlock PillPal'): Promise<boolean> {
  if (!lockSupported) return true;
  const r = await LocalAuthentication.authenticateAsync({ promptMessage: reason, disableDeviceFallback: false });
  return r.success;
}

/** True if the device has a passcode or biometrics set up (needed for the lock to mean anything). */
export async function canLock(): Promise<boolean> {
  if (!lockSupported) return false;
  return (await LocalAuthentication.getEnrolledLevelAsync()) > LocalAuthentication.SecurityLevel.NONE;
}

export function LockGate() {
  const { settings } = useApp();
  const [locked, setLocked] = useState(settings.appLock);
  const [covered, setCovered] = useState(false);
  const leftAt = useRef<number | null>(null);

  const unlock = useCallback(async () => {
    if (await authenticate()) setLocked(false);
  }, []);

  useEffect(() => {
    if (!lockSupported) return;
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') {
        setCovered(false);
        if (settings.appLock && leftAt.current !== null && Date.now() - leftAt.current > RELOCK_AFTER_MS) setLocked(true);
        leftAt.current = null;
      } else {
        // 'inactive' is when iOS takes the app-switcher snapshot.
        if (settings.appLock || settings.secureScreen) setCovered(true);
        if (st === 'background' && leftAt.current === null) leftAt.current = Date.now();
      }
    });
    return () => sub.remove();
  }, [settings.appLock, settings.secureScreen]);

  useEffect(() => {
    if (!lockSupported) return;
    (settings.secureScreen ? ScreenCapture.preventScreenCaptureAsync() : ScreenCapture.allowScreenCaptureAsync()).catch(() => {});
  }, [settings.secureScreen]);

  // Prompt straight away when the lock comes up while the app is visible.
  const isLocked = settings.appLock && locked;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async: state changes only after the system prompt resolves
    if (isLocked && AppState.currentState === 'active') unlock();
  }, [isLocked, unlock]);

  if (!lockSupported || (!isLocked && !covered)) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.cover]} accessibilityViewIsModal>
      <LockKeyIcon size={56} color={colors.primary} weight="duotone" />
      <Text style={styles.title}>PillPal is locked</Text>
      {isLocked ? (
        <>
          <P muted style={{ textAlign: 'center' }}>Your medication records are protected. Unlock with your face, fingerprint or device passcode.</P>
          <Button title="Unlock" onPress={unlock} style={{ alignSelf: 'stretch' }} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.md, zIndex: 100 },
  title: { fontFamily: family.display, fontSize: 26, color: colors.text },
});
