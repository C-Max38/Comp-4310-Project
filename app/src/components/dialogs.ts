// Cross-platform dialogs: React Native's Alert is a no-op on web, so the web
// preview falls back to the browser's confirm/prompt.
import { Alert, Platform } from 'react-native';
import type { ActionSheetOptions } from '@expo/react-native-action-sheet';
import { colors, family } from '../theme';

type ShowSheet = (options: ActionSheetOptions, callback: (i?: number) => void | Promise<void>) => void;
let showSheet: ShowSheet | null = null;
/** Called by <ActionSheetBridge/> inside the ActionSheetProvider. Returns an unregister function. */
export function registerActionSheet(fn: ShowSheet) {
  showSheet = fn;
  return () => {
    if (showSheet === fn) showSheet = null;
  };
}

export function confirm(title: string, message: string, confirmText: string, onConfirm: () => void, destructive = false) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}

export function choose(title: string, message: string, options: { text: string; onPress: () => void }[]) {
  if (showSheet) {
    showSheet(
      {
        title,
        message,
        options: [...options.map((o) => o.text), 'Cancel'],
        cancelButtonIndex: options.length,
        tintColor: colors.primary,
        useModal: true,
        textStyle: { fontFamily: family.bodySemi, color: colors.text },
        titleTextStyle: { fontFamily: family.bodyBold, color: colors.text },
        messageTextStyle: { fontFamily: family.body, color: colors.textMuted },
        containerStyle: { backgroundColor: colors.card, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
      },
      (i) => {
        if (i !== undefined && options[i]) options[i].onPress();
      },
    );
    return;
  }
  if (Platform.OS === 'web') {
    const answer = window.prompt(`${title}\n${message}\n\n${options.map((o, i) => `${i + 1} = ${o.text}`).join('\n')}`);
    const idx = Number(answer) - 1;
    if (options[idx]) options[idx].onPress();
    return;
  }
  Alert.alert(title, message, [...options, { text: 'Cancel', style: 'cancel' as const, onPress: () => {} }]);
}
